import { describe, expect, it } from 'vitest';
import {
  backupLocal,
  canRead,
  discardUnreadable,
  emptyRecord,
  type KeyValueStore,
  loadLocal,
  loadSignedIn,
  type LocalRecord,
  openStorage,
  probeStorage,
  readSaved,
  REPLACED_KEY,
  saveLocal,
  saveOverUnreadable,
  saveSignedIn,
  SIGNED_IN_KEY,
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
const record: LocalRecord = { owner: 'uid-1', synced: true, doc };
const empty = { owner: null, synced: false, doc: emptyUserDoc() };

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

describe('loadLocal', () => {
  it('starts empty when nothing is saved', () => {
    expect(loadLocal(memoryStorage())).toEqual(empty);
  });

  it('starts empty without storage', () => {
    expect(loadLocal(undefined)).toEqual(empty);
  });

  it('starts empty when storage throws', () => {
    expect(loadLocal(blockedStorage)).toEqual(empty);
  });

  it('reads back what saveLocal wrote, unknown fields included', () => {
    const storage = memoryStorage();
    saveLocal(storage, record);
    expect(loadLocal(storage)).toEqual(record);
  });

  it('reads a bare doc saved before records existed as never synced', () => {
    const storage = memoryStorage({ [STORAGE_KEY]: JSON.stringify(doc) });
    expect(loadLocal(storage)).toEqual({ owner: null, synced: false, doc });
  });

  it.each([
    ['invalid JSON', '{"schemaVersion":1,'],
    ['a newer schema version', JSON.stringify({ ...doc, schemaVersion: 2 })],
    [
      'a record with a newer doc',
      JSON.stringify({ ...record, doc: { ...doc, schemaVersion: 2 } }),
    ],
    ['a record without an owner', JSON.stringify({ synced: false, doc })],
  ])('keeps a copy of %s before starting empty', (_, raw) => {
    const storage = memoryStorage({ [STORAGE_KEY]: raw });
    expect(loadLocal(storage)).toEqual(empty);
    expect(storage.map.get(UNREADABLE_KEY)).toBe(raw);
    expect(storage.map.get(STORAGE_KEY)).toBe(raw);
  });
});

describe('loadLocal when the copy fails', () => {
  it('leaves unreadable data in place and says so', () => {
    const raw = JSON.stringify({ ...doc, schemaVersion: 2 });
    const storage = memoryStorage({ [STORAGE_KEY]: raw });
    const full = {
      getItem: storage.getItem,
      setItem: () => {
        throw new DOMException('full', 'QuotaExceededError');
      },
    };
    expect(loadLocal(full)).toBeUndefined();
    expect([...storage.map]).toEqual([[STORAGE_KEY, raw]]);
  });
});

describe('saveLocal', () => {
  it('writes the doc and its owner as one JSON value under the storage key', () => {
    const storage = memoryStorage();
    saveLocal(storage, record);
    expect([...storage.map.keys()]).toEqual([STORAGE_KEY]);
    expect(JSON.parse(storage.map.get(STORAGE_KEY) ?? '')).toEqual(record);
  });

  it('does not throw when storage throws or is missing', () => {
    expect(() => {
      saveLocal(blockedStorage, record);
      saveLocal(undefined, record);
    }).not.toThrow();
  });
});

describe('saveLocal result', () => {
  it('is true only when the record was written', () => {
    expect(saveLocal(memoryStorage(), record)).toBe(true);
    expect(saveLocal(blockedStorage, record)).toBe(false);
    expect(saveLocal(undefined, record)).toBe(false);
  });
});

describe('backupLocal', () => {
  const at = (day: number) => new Date(Date.UTC(2026, 10, day, 8));

  it('adds the doc, its owner, the reason and when, newest first', () => {
    const storage = memoryStorage();
    expect(backupLocal(storage, record, 'newer-remote', at(1))).toBe(true);
    expect(backupLocal(storage, empty, 'first-sign-in', at(2))).toBe(true);
    expect(JSON.parse(storage.map.get(REPLACED_KEY) ?? '')).toEqual([
      {
        owner: null,
        replacedAt: '2026-11-02T08:00:00.000Z',
        reason: 'first-sign-in',
        doc: emptyUserDoc(),
      },
      {
        owner: 'uid-1',
        replacedAt: '2026-11-01T08:00:00.000Z',
        reason: 'newer-remote',
        doc,
      },
    ]);
  });

  it('keeps the newest 5', () => {
    const storage = memoryStorage();
    for (const day of [1, 2, 3, 4, 5, 6])
      backupLocal(storage, record, 'newer-remote', at(day));
    expect(JSON.parse(storage.map.get(REPLACED_KEY) ?? '')).toMatchObject(
      [6, 5, 4, 3, 2].map((day) => ({ replacedAt: at(day).toISOString() })),
    );
  });

  it('is false, and writes nothing, over a saved value it cannot read', () => {
    const storage = memoryStorage({ [REPLACED_KEY]: '{"owner":' });
    expect(backupLocal(storage, record, 'newer-remote', at(1))).toBe(false);
    expect(storage.map.get(REPLACED_KEY)).toBe('{"owner":');
  });

  it('is false when the write fails', () => {
    expect(
      backupLocal(blockedStorage, emptyRecord(), 'first-sign-in', new Date()),
    ).toBe(false);
  });
});

describe('signed in', () => {
  it('is false until saved, and false again once cleared', () => {
    const storage = memoryStorage();
    expect(loadSignedIn(storage)).toBe(false);
    saveSignedIn(storage, true);
    expect(loadSignedIn(storage)).toBe(true);
    saveSignedIn(storage, false);
    expect(loadSignedIn(storage)).toBe(false);
  });

  it('is false without storage or when storage throws', () => {
    expect(loadSignedIn(undefined)).toBe(false);
    expect(loadSignedIn(blockedStorage)).toBe(false);
  });

  it('is kept apart from the saved doc', () => {
    const storage = memoryStorage();
    saveLocal(storage, record);
    saveSignedIn(storage, false);
    expect(loadLocal(storage)).toEqual(record);
  });
});

describe('loadLocal when an earlier copy is kept', () => {
  const earlier = JSON.stringify({ ...doc, schemaVersion: 2 });

  it('never writes over a different unreadable doc', () => {
    const raw = JSON.stringify({ ...doc, schemaVersion: 3 });
    const storage = memoryStorage({
      [STORAGE_KEY]: raw,
      [UNREADABLE_KEY]: earlier,
    });
    expect(loadLocal(storage)).toBeUndefined();
    expect(storage.map.get(UNREADABLE_KEY)).toBe(earlier);
    expect(storage.map.get(STORAGE_KEY)).toBe(raw);
  });

  it('starts empty when the copy already holds the same doc', () => {
    const storage = memoryStorage({
      [STORAGE_KEY]: earlier,
      [UNREADABLE_KEY]: earlier,
    });
    expect(loadLocal(storage)).toEqual(empty);
  });
});

describe('canRead', () => {
  it('is true for a record or a bare doc, false for anything this version cannot read', () => {
    expect(canRead(JSON.stringify(record))).toBe(true);
    expect(canRead(JSON.stringify(doc))).toBe(true);
    expect(canRead('{"schemaVersion":1,')).toBe(false);
    expect(canRead(JSON.stringify({ ...doc, schemaVersion: 2 }))).toBe(false);
  });
});

describe('readSaved', () => {
  it("gives each of the user's keys as saved, null where nothing is", () => {
    const storage = memoryStorage({
      [STORAGE_KEY]: '{"schemaVersion":1,',
      [REPLACED_KEY]: '[]',
      [SIGNED_IN_KEY]: '1',
    });
    expect(readSaved(storage)).toEqual({
      [STORAGE_KEY]: '{"schemaVersion":1,',
      [UNREADABLE_KEY]: null,
      [REPLACED_KEY]: '[]',
    });
  });

  it('is all null without storage or when storage throws', () => {
    const none = {
      [STORAGE_KEY]: null,
      [UNREADABLE_KEY]: null,
      [REPLACED_KEY]: null,
    };
    expect(readSaved(undefined)).toEqual(none);
    expect(readSaved(blockedStorage)).toEqual(none);
  });
});

describe('saveOverUnreadable', () => {
  const v2 = JSON.stringify({ ...doc, schemaVersion: 2 });

  it('saves the record over the unreadable value it expects', () => {
    const storage = memoryStorage({ [STORAGE_KEY]: v2 });
    expect(saveOverUnreadable(storage, v2, record)).toBe(true);
    expect(loadLocal(storage)).toEqual(record);
  });

  it('is false, and writes nothing, when the value changed or can be read', () => {
    const v3 = JSON.stringify({ ...doc, schemaVersion: 3 });
    const changed = memoryStorage({ [STORAGE_KEY]: v3 });
    expect(saveOverUnreadable(changed, v2, record)).toBe(false);
    expect(changed.map.get(STORAGE_KEY)).toBe(v3);

    const readable = JSON.stringify(record);
    const saved = memoryStorage({ [STORAGE_KEY]: readable });
    expect(saveOverUnreadable(saved, readable, emptyRecord())).toBe(false);
    expect(saved.map.get(STORAGE_KEY)).toBe(readable);
  });

  it('is false when the write fails', () => {
    const storage = memoryStorage({ [STORAGE_KEY]: v2 });
    const full = {
      getItem: storage.getItem,
      setItem: () => {
        throw new DOMException('full', 'QuotaExceededError');
      },
    };
    expect(saveOverUnreadable(full, v2, record)).toBe(false);
    expect(storage.map.get(STORAGE_KEY)).toBe(v2);
  });
});

describe('discardUnreadable', () => {
  const copy = JSON.stringify({ ...doc, schemaVersion: 2 });
  const removable = (entries: Record<string, string>) => {
    const storage = memoryStorage(entries);
    return {
      ...storage,
      removeItem: (key: string) => {
        storage.map.delete(key);
      },
    };
  };

  it('removes the copy it expects, and nothing else', () => {
    const storage = removable({
      [STORAGE_KEY]: JSON.stringify(record),
      [UNREADABLE_KEY]: copy,
    });
    expect(discardUnreadable(storage, copy)).toBe(true);
    expect([...storage.map.keys()]).toEqual([STORAGE_KEY]);
  });

  it('is false, and removes nothing, when the copy changed', () => {
    const other = JSON.stringify({ ...doc, schemaVersion: 3 });
    const storage = removable({ [UNREADABLE_KEY]: other });
    expect(discardUnreadable(storage, copy)).toBe(false);
    expect(storage.map.get(UNREADABLE_KEY)).toBe(other);
  });

  it('is false when the removal throws', () => {
    const storage = memoryStorage({ [UNREADABLE_KEY]: copy });
    const blocked = {
      getItem: storage.getItem,
      removeItem: () => {
        throw new DOMException('blocked', 'SecurityError');
      },
    };
    expect(discardUnreadable(blocked, copy)).toBe(false);
    expect(storage.map.get(UNREADABLE_KEY)).toBe(copy);
  });
});
