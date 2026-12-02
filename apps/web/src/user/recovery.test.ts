import { describe, expect, it } from 'vitest';
import { fromLossless } from './lossless';
import { problemsIn, recoveryCase, recoveryFile, savedData } from './recovery';
import {
  readSaved,
  REPLACED_KEY,
  STORAGE_KEY,
  UNREADABLE_KEY,
} from './storage';
import { createUserStore } from './store';
import { emptyUserDoc, type UserDoc } from './userDoc';

const memoryStorage = (entries: Record<string, string> = {}) => {
  const map = new Map(Object.entries(entries));
  return {
    map,
    getItem: (key: string) => map.get(key) ?? null,
    setItem: (key: string, value: string) => {
      map.set(key, value);
    },
  };
};

const now = () => new Date('2026-11-02T10:00:00.000Z');

/** A profile saved by a newer AIOM without `updatedAt`: this version cannot read it. */
const newerProfile = { schemaVersion: 2, manual: { player_level: 9 } };
const doc: UserDoc = {
  schemaVersion: 1,
  enabledTools: ['sample'],
  profile: newerProfile,
  updatedAt: '2026-11-01T10:00:00.000Z',
};
const saved = JSON.stringify({ owner: 'uid-1', synced: true, doc });
const v1 = JSON.stringify({ ...doc, profile: null });
/** Docs saved by newer AIOMs without `enabledTools`: this version cannot read them. */
const newerDoc = (schemaVersion: number) =>
  JSON.stringify({ schemaVersion, profile: null, updatedAt: doc.updatedAt });
const v2 = newerDoc(2);
const v3 = newerDoc(3);
const backups = JSON.stringify([]);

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

describe('recoveryCase', () => {
  const caseIn = (storage: ReturnType<typeof memoryStorage>) => {
    const user = createUserStore(storage, now);
    return {
      user,
      advice: () => recoveryCase(savedData(user, storage), user.saving()),
    };
  };

  it('advises a reload while the unreadable doc is still saved, next to its copy', () => {
    // An empty slot: the doc is copied aside and stays saved, and this tab starts empty.
    const emptySlot = memoryStorage({ [STORAGE_KEY]: v3 });
    const first = caseIn(emptySlot);
    expect(emptySlot.map.get(UNREADABLE_KEY)).toBe(v3);
    expect(first.user.saving()).toBe('saved');
    expect(first.advice()).toBe('locked');
    // The usual copy-only case: a later tab finds the copy already set aside.
    const setAside = caseIn(
      memoryStorage({ [STORAGE_KEY]: v3, [UNREADABLE_KEY]: v3 }),
    );
    expect(setAside.user.saving()).toBe('saved');
    expect(setAside.advice()).toBe('locked');
  });

  it('advises nothing to reload once this version saved over the unreadable doc', () => {
    const storage = memoryStorage({ [STORAGE_KEY]: v3 });
    const { user, advice } = caseIn(storage);
    user.update((current) => ({ ...current, enabledTools: ['sample'] }));
    expect(user.saving()).toBe('saved');
    expect(advice()).toBe('copy');
  });

  it('offers the download in a tab that cannot save, even when nothing is unreadable', () => {
    const full = {
      getItem: () => null,
      setItem: () => {
        throw new DOMException('full', 'QuotaExceededError');
      },
    };
    const failed = createUserStore(full, now);
    expect(failed.saving()).toBe('failed');
    expect(recoveryCase(savedData(failed, full), failed.saving())).toBe(
      'unsaved',
    );
    const blocked = createUserStore(undefined, now);
    expect(recoveryCase(savedData(blocked, undefined), blocked.saving())).toBe(
      'unsaved',
    );
    expect(caseIn(memoryStorage({ [STORAGE_KEY]: v1 })).advice()).toBe('none');
  });

  it('locks a kept tab, and stats this version cannot read', () => {
    expect(
      caseIn(
        memoryStorage({ [STORAGE_KEY]: v3, [UNREADABLE_KEY]: v2 }),
      ).advice(),
    ).toBe('locked');
    expect(caseIn(memoryStorage({ [STORAGE_KEY]: saved })).advice()).toBe(
      'locked',
    );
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

  it('keeps NaN and infinities from Firestore, which JSON writes as null', () => {
    const storage = memoryStorage();
    const user = createUserStore(storage, now);
    const pulled: UserDoc = {
      ...doc,
      profile: { schemaVersion: 2, manual: { a: NaN, b: Infinity } },
      fromNewerApp: [-Infinity, -0],
    };
    user.replace(pulled, 'uid-1', false);

    const file = recoveryFile(savedData(user, storage), now());
    const read = fromLossless(JSON.parse(file.text), (json) => json);
    expect(read).toMatchObject({ doc: pulled });
    expect(read).toHaveProperty('doc.fromNewerApp', [-Infinity, -0]);
  });

  it('still holds the saved values when the doc is nested too deep to write', () => {
    const values = readSaved(memoryStorage({ [STORAGE_KEY]: v3 }));
    let deep: unknown = [];
    for (let level = 0; level < 100_000; level++) deep = [deep];
    const file = recoveryFile(
      { saved: values, doc: { ...doc, profile: deep } },
      now(),
    );
    expect(file.complete).toBe(false);
    expect(JSON.parse(file.text)).toEqual({
      downloadedAt: '2026-11-02T10:00:00.000Z',
      saved: values,
    });
    expect(recoveryFile({ saved: values, doc }, now()).complete).toBe(true);
  });
});
