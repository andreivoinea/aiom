import { describe, expect, it } from 'vitest';
import {
  backupLocal,
  canRead,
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
/** A doc a newer version saved without `enabledTools`: this version cannot read it. */
const newerBroken = (schemaVersion: number) => ({
  schemaVersion,
  profile: null,
  updatedAt: doc.updatedAt,
});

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

  it("reads a newer version's doc with the fields it knows, keeping the rest", () => {
    const newer = { ...record, doc: { ...doc, schemaVersion: 2 } };
    const storage = memoryStorage({ [STORAGE_KEY]: JSON.stringify(newer) });
    expect(loadLocal(storage)).toEqual(newer);
    expect(storage.map.has(UNREADABLE_KEY)).toBe(false);
  });

  it('reads a bare doc saved before records existed as never synced', () => {
    const storage = memoryStorage({ [STORAGE_KEY]: JSON.stringify(doc) });
    expect(loadLocal(storage)).toEqual({ owner: null, synced: false, doc });
  });

  it.each([
    ['invalid JSON', '{"schemaVersion":1,'],
    ['a newer doc missing a field', JSON.stringify(newerBroken(2))],
    [
      'a record with a newer doc missing a field',
      JSON.stringify({ ...record, doc: newerBroken(2) }),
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
    const raw = JSON.stringify(newerBroken(2));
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

  it.each([
    ['doc', 2, 1],
    ['profile', 1, 2],
  ])(
    "keeps a newer version's %s as it came, unsorted by this version's rules",
    (_, docVersion, profileVersion) => {
      // This version would move a list out of `manual` into `quarantinedManual`.
      const profile = {
        schemaVersion: profileVersion,
        manual: { player_level: [1, 2] },
        updatedAt: doc.updatedAt,
      };
      const newer = {
        ...record,
        doc: { ...doc, schemaVersion: docVersion, profile },
      };
      const storage = memoryStorage();
      saveLocal(storage, newer);
      expect(JSON.parse(storage.map.get(STORAGE_KEY) ?? '')).toEqual(newer);
    },
  );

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
  const earlier = JSON.stringify(newerBroken(2));

  it('never writes over a different unreadable doc', () => {
    const raw = JSON.stringify(newerBroken(3));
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
    expect(canRead(JSON.stringify(newerBroken(2)))).toBe(false);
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
