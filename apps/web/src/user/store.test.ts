import { flush } from 'solid-js';
import { describe, expect, it } from 'vitest';
import { STORAGE_KEY, UNREADABLE_KEY } from './storage';
import { createUserStore } from './store';
import { type UserDoc, withToolEnabled } from './userDoc';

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

/** Throws like a full quota while `full` is set. */
const quotaStorage = (entries: Record<string, string> = {}) => {
  const storage = memoryStorage(entries);
  const state = { full: false };
  return {
    ...storage,
    state,
    setItem: (key: string, value: string) => {
      if (state.full) throw new DOMException('full', 'QuotaExceededError');
      storage.setItem(key, value);
    },
  };
};

const saved: UserDoc = {
  schemaVersion: 1,
  enabledTools: ['sample'],
  profile: null,
  updatedAt: '2026-11-01T10:00:00.000Z',
};
const now = () => new Date('2026-11-02T10:00:00.000Z');

describe('createUserStore', () => {
  it('starts from the saved doc', () => {
    const storage = memoryStorage({ [STORAGE_KEY]: JSON.stringify(saved) });
    expect(createUserStore(storage, now).doc.enabledTools).toEqual(['sample']);
  });

  it('applies a change, stamps updatedAt and saves it', () => {
    const storage = memoryStorage({ [STORAGE_KEY]: JSON.stringify(saved) });
    const user = createUserStore(storage, now);
    user.update((doc) => withToolEnabled(doc, 'other', true));
    flush();
    const expected = {
      ...saved,
      enabledTools: ['sample', 'other'],
      updatedAt: '2026-11-02T10:00:00.000Z',
    };
    expect(user.doc).toEqual(expected);
    expect(JSON.parse(storage.map.get(STORAGE_KEY) ?? '')).toEqual(expected);
  });

  it('builds each change on the previous one within a tick', () => {
    const user = createUserStore(memoryStorage(), now);
    user.update((doc) => withToolEnabled(doc, 'a', true));
    user.update((doc) => withToolEnabled(doc, 'b', true));
    flush();
    expect(user.doc.enabledTools).toEqual(['a', 'b']);
    expect(user.doc.updatedAt).toBe('2026-11-02T10:00:00.001Z');
  });

  it('neither stamps nor saves a change that returns the same doc', () => {
    const storage = memoryStorage({ [STORAGE_KEY]: JSON.stringify(saved) });
    const user = createUserStore(storage, now);
    user.update((doc) => withToolEnabled(doc, 'sample', true));
    flush();
    expect(user.doc.updatedAt).toBe(saved.updatedAt);
    expect(storage.map.get(STORAGE_KEY)).toBe(JSON.stringify(saved));
  });

  it('works without storage', () => {
    const user = createUserStore(undefined, now);
    expect(user.saving()).toBe('blocked');
    user.update((doc) => withToolEnabled(doc, 'sample', true));
    flush();
    expect(user.doc.enabledTools).toEqual(['sample']);
  });
});

describe('saving', () => {
  it('reports storage that takes no writes at startup, and still loads the saved doc', () => {
    const storage = quotaStorage({ [STORAGE_KEY]: JSON.stringify(saved) });
    storage.state.full = true;
    const user = createUserStore(storage, now);
    expect(user.saving()).toBe('failed');
    expect(user.doc.enabledTools).toEqual(['sample']);
  });

  it('reflects the latest write: a failed save, then one that works', () => {
    const storage = quotaStorage();
    const user = createUserStore(storage, now);
    expect(user.saving()).toBe('saved');

    storage.state.full = true;
    user.update((doc) => withToolEnabled(doc, 'a', true));
    flush();
    expect(user.saving()).toBe('failed');
    expect(storage.map.get(STORAGE_KEY)).toBeUndefined();

    storage.state.full = false;
    user.update((doc) => withToolEnabled(doc, 'b', true));
    flush();
    expect(user.saving()).toBe('saved');
    expect(JSON.parse(storage.map.get(STORAGE_KEY) ?? '')).toMatchObject({
      enabledTools: ['a', 'b'],
    });
  });
});

describe('unreadable saved data', () => {
  it('is never written over when copying it aside fails', () => {
    // A large doc from a newer version: its copy hits the quota, a small doc would still fit.
    const raw = JSON.stringify({
      ...saved,
      schemaVersion: 2,
      big: 'x'.repeat(99),
    });
    const storage = memoryStorage({ [STORAGE_KEY]: raw });
    const user = createUserStore(
      {
        getItem: storage.getItem,
        setItem: (key, value) => {
          if (key === UNREADABLE_KEY)
            throw new DOMException('full', 'QuotaExceededError');
          storage.setItem(key, value);
        },
      },
      now,
    );
    expect(user.saving()).toBe('kept');

    user.update((doc) => withToolEnabled(doc, 'a', true));
    flush();
    expect(user.doc.enabledTools).toEqual(['a']);
    expect(storage.map.get(STORAGE_KEY)).toBe(raw);
    expect(user.saving()).toBe('kept');
  });
});

describe('a second unreadable doc', () => {
  it("keeps the first one's copy and runs in memory", () => {
    const v2 = JSON.stringify({ ...saved, schemaVersion: 2 });
    const storage = memoryStorage({ [STORAGE_KEY]: v2 });
    createUserStore(storage, now).update((doc) =>
      withToolEnabled(doc, 'a', true),
    );
    // A newer version in another tab writes over the v1 edit.
    const v3 = JSON.stringify({ ...saved, schemaVersion: 3 });
    storage.setItem(STORAGE_KEY, v3);

    const user = createUserStore(storage, now);
    expect(user.saving()).toBe('kept');
    user.update((doc) => withToolEnabled(doc, 'b', true));
    flush();
    expect(user.doc.enabledTools).toEqual(['b']);
    expect(storage.map.get(UNREADABLE_KEY)).toBe(v2);
    expect(storage.map.get(STORAGE_KEY)).toBe(v3);
  });
});
