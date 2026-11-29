import { flush } from 'solid-js';
import { describe, expect, it } from 'vitest';
import { STORAGE_KEY } from './storage';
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
    expect(user.persistent).toBe(false);
    user.update((doc) => withToolEnabled(doc, 'sample', true));
    flush();
    expect(user.doc.enabledTools).toEqual(['sample']);
  });
});
