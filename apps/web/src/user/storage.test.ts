import { describe, expect, it } from 'vitest';
import {
  type KeyValueStore,
  loadUserDoc,
  openStorage,
  probeStorage,
  saveUserDoc,
  STORAGE_KEY,
  UNREADABLE_KEY,
} from './storage';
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

const blockedStorage: KeyValueStore = {
  getItem: () => {
    throw new DOMException('blocked', 'SecurityError');
  },
  setItem: () => {
    throw new DOMException('full', 'QuotaExceededError');
  },
};

const doc: UserDoc = {
  schemaVersion: 1,
  enabledTools: ['sample'],
  profile: null,
  updatedAt: '2026-11-01T10:00:00.000Z',
  addedByNewerVersion: [1, 2],
};

describe('openStorage', () => {
  it('gives the storage it opened', () => {
    const storage = memoryStorage();
    expect(openStorage(() => storage)).toBe(storage);
  });

  it('is undefined when the browser gives null instead of storage', () => {
    expect(openStorage(() => null)).toBeUndefined();
  });

  it('is undefined when opening storage throws', () => {
    expect(
      openStorage(() => {
        throw new DOMException('denied', 'SecurityError');
      }),
    ).toBeUndefined();
  });
});

describe('probeStorage', () => {
  it('is true when a write works and false when it throws', () => {
    expect(probeStorage(memoryStorage())).toBe(true);
    expect(probeStorage(blockedStorage)).toBe(false);
  });
});

describe('loadUserDoc', () => {
  it('starts empty when nothing is saved', () => {
    expect(loadUserDoc(memoryStorage())).toEqual(emptyUserDoc());
  });

  it('starts empty without storage', () => {
    expect(loadUserDoc(undefined)).toEqual(emptyUserDoc());
  });

  it('starts empty when storage throws', () => {
    expect(loadUserDoc(blockedStorage)).toEqual(emptyUserDoc());
  });

  it('reads back what saveUserDoc wrote, unknown fields included', () => {
    const storage = memoryStorage();
    saveUserDoc(storage, doc);
    expect(loadUserDoc(storage)).toEqual(doc);
  });

  it.each([
    ['invalid JSON', '{"schemaVersion":1,'],
    ['a newer schema version', JSON.stringify({ ...doc, schemaVersion: 2 })],
  ])('keeps a copy of %s before starting empty', (_, raw) => {
    const storage = memoryStorage({ [STORAGE_KEY]: raw });
    expect(loadUserDoc(storage)).toEqual(emptyUserDoc());
    expect(storage.map.get(UNREADABLE_KEY)).toBe(raw);
    expect(storage.map.get(STORAGE_KEY)).toBe(raw);
  });
});

describe('loadUserDoc when the copy fails', () => {
  it('leaves unreadable data in place and says so', () => {
    const raw = JSON.stringify({ ...doc, schemaVersion: 2 });
    const storage = memoryStorage({ [STORAGE_KEY]: raw });
    const full = {
      getItem: storage.getItem,
      setItem: () => {
        throw new DOMException('full', 'QuotaExceededError');
      },
    };
    expect(loadUserDoc(full)).toBeUndefined();
    expect([...storage.map]).toEqual([[STORAGE_KEY, raw]]);
  });
});

describe('saveUserDoc', () => {
  it('writes JSON under the storage key', () => {
    const storage = memoryStorage();
    saveUserDoc(storage, doc);
    expect(JSON.parse(storage.map.get(STORAGE_KEY) ?? '')).toEqual(doc);
  });

  it('does not throw when storage throws or is missing', () => {
    expect(() => {
      saveUserDoc(blockedStorage, doc);
      saveUserDoc(undefined, doc);
    }).not.toThrow();
  });
});

describe('saveUserDoc result', () => {
  it('is true only when the doc was written', () => {
    expect(saveUserDoc(memoryStorage(), doc)).toBe(true);
    expect(saveUserDoc(blockedStorage, doc)).toBe(false);
    expect(saveUserDoc(undefined, doc)).toBe(false);
  });
});

describe('loadUserDoc when an earlier copy is kept', () => {
  const earlier = JSON.stringify({ ...doc, schemaVersion: 2 });

  it('never writes over a different unreadable doc', () => {
    const raw = JSON.stringify({ ...doc, schemaVersion: 3 });
    const storage = memoryStorage({
      [STORAGE_KEY]: raw,
      [UNREADABLE_KEY]: earlier,
    });
    expect(loadUserDoc(storage)).toBeUndefined();
    expect(storage.map.get(UNREADABLE_KEY)).toBe(earlier);
    expect(storage.map.get(STORAGE_KEY)).toBe(raw);
  });

  it('starts empty when the copy already holds the same doc', () => {
    const storage = memoryStorage({
      [STORAGE_KEY]: earlier,
      [UNREADABLE_KEY]: earlier,
    });
    expect(loadUserDoc(storage)).toEqual(emptyUserDoc());
  });
});
