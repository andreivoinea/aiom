import { flush } from 'solid-js';
import { describe, expect, it, vi } from 'vitest';
import {
  problemsIn,
  recoveryFile,
  RESET_FAILED,
  resetUnusable,
  SAVED_DATA_CHANGED,
  savedData,
} from './recovery';
import {
  readSaved,
  REPLACED_KEY,
  STORAGE_KEY,
  UNREADABLE_KEY,
} from './storage';
import { createUserStore } from './store';
import { emptyUserDoc, type UserDoc, withToolEnabled } from './userDoc';

const memoryStorage = (entries: Record<string, string> = {}) => {
  const map = new Map(Object.entries(entries));
  return {
    map,
    getItem: (key: string) => map.get(key) ?? null,
    setItem: (key: string, value: string) => {
      map.set(key, value);
    },
    removeItem: (key: string) => {
      map.delete(key);
    },
  };
};

const now = () => new Date('2026-11-02T10:00:00.000Z');

/** A profile saved by a newer AIOM: this version cannot read it. */
const newerProfile = { schemaVersion: 2, manual: { player_level: 9 } };
const doc: UserDoc = {
  schemaVersion: 1,
  enabledTools: ['sample'],
  profile: newerProfile,
  updatedAt: '2026-11-01T10:00:00.000Z',
};
const saved = JSON.stringify({ owner: 'uid-1', synced: true, doc });
const v2 = JSON.stringify({ ...doc, schemaVersion: 2 });
const v3 = JSON.stringify({ ...doc, schemaVersion: 3 });
const backups = JSON.stringify([]);

const stored = (storage: { map: Map<string, string> }, key: string): unknown =>
  JSON.parse(storage.map.get(key) ?? '');

describe('problemsIn', () => {
  const data = (entries: Record<string, string>, profile: unknown = null) => ({
    saved: readSaved(memoryStorage(entries)),
    doc: { ...emptyUserDoc(), profile },
  });

  it('finds nothing when this version reads everything', () => {
    expect(problemsIn(data({ [STORAGE_KEY]: saved }))).toEqual({
      profile: false,
      unreadable: false,
    });
  });

  it('finds a profile this version cannot read', () => {
    expect(problemsIn(data({}, newerProfile))).toEqual({
      profile: true,
      unreadable: false,
    });
  });

  it('finds an unreadable saved doc, and a copy set aside', () => {
    expect(problemsIn(data({ [STORAGE_KEY]: v3 })).unreadable).toBe(true);
    expect(
      problemsIn(data({ [STORAGE_KEY]: saved, [UNREADABLE_KEY]: v2 }))
        .unreadable,
    ).toBe(true);
  });
});

describe('recoveryFile', () => {
  it('holds every saved value exactly as saved, and the doc this tab uses', () => {
    const storage = memoryStorage({
      [STORAGE_KEY]: v3,
      [UNREADABLE_KEY]: v2,
      [REPLACED_KEY]: backups,
    });
    const user = createUserStore(storage, now);
    const file = recoveryFile(savedData(user, storage), now());
    expect(file.name).toBe('aiom-saved-data-2026-11-02.json');
    expect(JSON.parse(file.text)).toEqual({
      downloadedAt: '2026-11-02T10:00:00.000Z',
      doc: emptyUserDoc(),
      saved: {
        [STORAGE_KEY]: v3,
        [UNREADABLE_KEY]: v2,
        [REPLACED_KEY]: backups,
      },
    });
  });
});

describe('resetUnusable', () => {
  it('sets a profile this version cannot read to null, as an edit; the rest of the doc stays', () => {
    const storage = memoryStorage({ [STORAGE_KEY]: saved });
    const user = createUserStore(storage, now);
    const listener = vi.fn();
    user.onUpdate(listener);
    const basis = savedData(user, storage);

    expect(resetUnusable(user, storage, basis)).toBeUndefined();
    expect(stored(storage, STORAGE_KEY)).toEqual({
      owner: 'uid-1',
      synced: false,
      doc: { ...doc, profile: null, updatedAt: now().toISOString() },
    });
    // Sync hears it like any edit.
    expect(listener).toHaveBeenCalledOnce();
  });

  it('with a full recovery slot, saves this session over the unreadable doc and deletes the copy', () => {
    const storage = memoryStorage({
      [STORAGE_KEY]: v3,
      [UNREADABLE_KEY]: v2,
      [REPLACED_KEY]: backups,
    });
    const user = createUserStore(storage, now);
    user.update((current) => withToolEnabled(current, 'a', true));
    const listener = vi.fn();
    user.onUpdate(listener);
    const basis = savedData(user, storage);

    expect(resetUnusable(user, storage, basis)).toBeUndefined();
    flush();
    expect(user.saving()).toBe('saved');
    expect(stored(storage, STORAGE_KEY)).toMatchObject({
      owner: null,
      doc: { enabledTools: ['a'] },
    });
    expect(storage.map.has(UNREADABLE_KEY)).toBe(false);
    expect(storage.map.get(REPLACED_KEY)).toBe(backups);
    // Nothing for sync to send: the cloud never had what was deleted.
    expect(listener).not.toHaveBeenCalled();
  });

  it('deletes nothing when a copy set aside changed since the download', () => {
    const storage = memoryStorage({ [STORAGE_KEY]: v3, [UNREADABLE_KEY]: v2 });
    const user = createUserStore(storage, now);
    const basis = savedData(user, storage);
    const v4 = JSON.stringify({ ...doc, schemaVersion: 4 });
    storage.setItem(UNREADABLE_KEY, v4);

    expect(resetUnusable(user, storage, basis)).toBe(SAVED_DATA_CHANGED);
    expect(storage.map.get(STORAGE_KEY)).toBe(v3);
    expect(storage.map.get(UNREADABLE_KEY)).toBe(v4);
  });

  it('deletes nothing when another unreadable profile arrived since the download', () => {
    const storage = memoryStorage({ [STORAGE_KEY]: saved });
    const user = createUserStore(storage, now);
    const basis = savedData(user, storage);
    const newer = { ...doc, profile: { ...newerProfile, manual: {} } };
    user.replace(newer, 'uid-1', false); // E.g. pulled from another device.
    flush();

    expect(resetUnusable(user, storage, basis)).toBe(SAVED_DATA_CHANGED);
    expect(user.current()).toBe(newer);
  });

  it('leaves alone what became readable since the download', () => {
    // A fresh copy: the unreadable doc is still saved until the first write.
    const storage = memoryStorage({ [STORAGE_KEY]: v2, [UNREADABLE_KEY]: v2 });
    const user = createUserStore(storage, now);
    const basis = savedData(user, storage);
    user.update((current) => withToolEnabled(current, 'a', true));
    const edited = storage.map.get(STORAGE_KEY);

    expect(resetUnusable(user, storage, basis)).toBeUndefined();
    expect(storage.map.get(STORAGE_KEY)).toBe(edited);
    expect(storage.map.has(UNREADABLE_KEY)).toBe(false);
  });

  it('deletes nothing more when this browser refuses the write', () => {
    const storage = memoryStorage({ [STORAGE_KEY]: v3, [UNREADABLE_KEY]: v2 });
    const refusing = {
      ...storage,
      setItem: () => {
        throw new DOMException('full', 'QuotaExceededError');
      },
    };
    const user = createUserStore(refusing, now);
    const basis = savedData(user, refusing);

    expect(resetUnusable(user, refusing, basis)).toBe(RESET_FAILED);
    expect(storage.map.get(STORAGE_KEY)).toBe(v3);
    expect(storage.map.get(UNREADABLE_KEY)).toBe(v2);
  });
});
