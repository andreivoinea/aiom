import { flush } from 'solid-js';
import { describe, expect, it, vi } from 'vitest';
import { REPLACED_KEY, STORAGE_KEY, UNREADABLE_KEY } from './storage';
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
    expect(JSON.parse(storage.map.get(STORAGE_KEY) ?? '')).toEqual({
      owner: null,
      synced: false,
      doc: expected,
    });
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
      doc: { enabledTools: ['a', 'b'] },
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

/** Records the key of every write after creation. */
const recordingStorage = (entries: Record<string, string> = {}) => {
  const storage = memoryStorage(entries);
  const keys: string[] = [];
  return {
    ...storage,
    keys,
    setItem: (key: string, value: string) => {
      keys.push(key);
      storage.setItem(key, value);
    },
  };
};
const stored = (storage: { map: Map<string, string> }, key: string): unknown =>
  JSON.parse(storage.map.get(key) ?? '');

describe('replace and claim', () => {
  const cloud: UserDoc = {
    ...saved,
    enabledTools: ['cloud'],
    updatedAt: '2026-11-03T10:00:00.000Z',
  };
  const savedEntries = { [STORAGE_KEY]: JSON.stringify(saved) };

  it('replace saves the doc and its owner in one write, as synced, without reporting it', () => {
    const storage = recordingStorage(savedEntries);
    const user = createUserStore(storage, now);
    const listener = vi.fn();
    user.onUpdate(listener);
    storage.keys.length = 0;
    user.replace(cloud, 'uid-1', false);
    expect(storage.keys).toEqual([STORAGE_KEY]);
    expect(stored(storage, STORAGE_KEY)).toEqual({
      owner: 'uid-1',
      synced: true,
      doc: cloud,
    });
    expect(listener).not.toHaveBeenCalled();
    expect([user.owner(), user.synced()]).toEqual(['uid-1', true]);
  });

  it('an edit keeps the owner and is no longer synced', () => {
    const storage = memoryStorage(savedEntries);
    const user = createUserStore(storage, now);
    user.replace(cloud, 'uid-1', false);
    user.update((doc) => withToolEnabled(doc, 'a', true));
    expect(stored(storage, STORAGE_KEY)).toMatchObject({
      owner: 'uid-1',
      synced: false,
    });
  });

  it('replace with backup copies the replaced doc, its owner and why aside first', () => {
    const storage = recordingStorage(savedEntries);
    const user = createUserStore(storage, now);
    storage.keys.length = 0;
    expect(user.replace(cloud, 'uid-1', true)).toBe(true);
    expect(storage.keys).toEqual([REPLACED_KEY, STORAGE_KEY]);
    expect(stored(storage, REPLACED_KEY)).toEqual([
      {
        owner: null,
        replacedAt: now().toISOString(),
        reason: 'first-sign-in',
        doc: saved,
      },
    ]);
  });

  it('when the backup fails, nothing is replaced and edits are still saved', () => {
    const storage = memoryStorage(savedEntries);
    const user = createUserStore(
      {
        getItem: storage.getItem,
        setItem: (key, value) => {
          if (key === REPLACED_KEY)
            throw new DOMException('full', 'QuotaExceededError');
          storage.setItem(key, value);
        },
      },
      now,
    );
    expect(user.replace(cloud, 'uid-1', true)).toBe(false);
    expect([user.current(), user.owner()]).toEqual([saved, null]);
    expect(storage.map.get(STORAGE_KEY)).toBe(JSON.stringify(saved));

    user.update((doc) => withToolEnabled(doc, 'a', true));
    expect(stored(storage, STORAGE_KEY)).toMatchObject({
      owner: null,
      doc: { enabledTools: ['sample', 'a'] },
    });
    expect(user.saving()).toBe('saved');
  });

  it('marks an owned doc behind while its backup fails, and a replace that works clears it', () => {
    const owned = { owner: 'uid-1', synced: false, doc: saved };
    const storage = memoryStorage({ [STORAGE_KEY]: JSON.stringify(owned) });
    const state = { full: true };
    const user = createUserStore(
      {
        getItem: storage.getItem,
        setItem: (key, value) => {
          if (key === REPLACED_KEY && state.full)
            throw new DOMException('full', 'QuotaExceededError');
          storage.setItem(key, value);
        },
      },
      now,
    );
    expect(user.replace(cloud, 'uid-1', true)).toBe(false);
    user.update((doc) => withToolEnabled(doc, 'a', true));
    expect(user.behind()).toBe(true);
    expect(stored(storage, STORAGE_KEY)).toMatchObject({ behind: true });

    state.full = false;
    expect(user.replace(cloud, 'uid-1', true)).toBe(true);
    expect(user.behind()).toBe(false);
    expect(stored(storage, STORAGE_KEY)).toEqual({
      owner: 'uid-1',
      synced: true,
      doc: cloud,
    });
    expect(createUserStore(storage, now).behind()).toBe(false);
  });

  it('turns the single backup of a version before the list into a list at startup', () => {
    const single = {
      owner: 'uid-1',
      doc: saved,
      replacedAt: '2026-11-01T12:00:00.000Z',
    };
    const storage = memoryStorage({ [REPLACED_KEY]: JSON.stringify(single) });
    createUserStore(storage, now);
    expect(stored(storage, REPLACED_KEY)).toEqual([
      { ...single, reason: 'unknown' },
    ]);
  });

  it("claim makes the doc an account's without changing it", () => {
    const storage = memoryStorage(savedEntries);
    const user = createUserStore(storage, now);
    user.claim('uid-1');
    expect(stored(storage, STORAGE_KEY)).toEqual({
      owner: 'uid-1',
      synced: false,
      doc: saved,
    });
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

describe('saveOverUnreadable', () => {
  const v2 = JSON.stringify({ ...saved, schemaVersion: 2 });
  const v3 = JSON.stringify({ ...saved, schemaVersion: 3 });

  it('with a full recovery slot, saves this session over the unreadable doc and leaves kept', () => {
    const storage = memoryStorage({ [STORAGE_KEY]: v3, [UNREADABLE_KEY]: v2 });
    const user = createUserStore(storage, now);
    expect(user.saving()).toBe('kept');
    user.update((doc) => withToolEnabled(doc, 'a', true));

    expect(user.saveOverUnreadable(v3)).toBe(true);
    flush();
    expect(user.saving()).toBe('saved');
    expect(stored(storage, STORAGE_KEY)).toEqual({
      owner: null,
      synced: false,
      doc: {
        ...emptyUserDoc(),
        enabledTools: ['a'],
        updatedAt: now().toISOString(),
      },
    });
    // The store never deletes the copy set aside.
    expect(storage.map.get(UNREADABLE_KEY)).toBe(v2);

    user.update((doc) => withToolEnabled(doc, 'b', true));
    expect(stored(storage, STORAGE_KEY)).toMatchObject({
      doc: { enabledTools: ['a', 'b'] },
    });
  });

  it('is false, and stays kept, when the saved doc changed since', () => {
    const storage = memoryStorage({ [STORAGE_KEY]: v3, [UNREADABLE_KEY]: v2 });
    const user = createUserStore(storage, now);
    const v4 = JSON.stringify({ ...saved, schemaVersion: 4 });
    storage.setItem(STORAGE_KEY, v4); // Another tab, running a newer version.

    expect(user.saveOverUnreadable(v3)).toBe(false);
    flush();
    expect(user.saving()).toBe('kept');
    user.update((doc) => withToolEnabled(doc, 'a', true));
    expect(storage.map.get(STORAGE_KEY)).toBe(v4);
  });

  it('turns the single backup of a version before the list into a list when it leaves kept', () => {
    const single = {
      owner: 'uid-1',
      doc: saved,
      replacedAt: '2026-11-01T12:00:00.000Z',
    };
    const storage = memoryStorage({
      [STORAGE_KEY]: v3,
      [UNREADABLE_KEY]: v2,
      [REPLACED_KEY]: JSON.stringify(single),
    });
    const user = createUserStore(storage, now);
    expect(user.saveOverUnreadable(v3)).toBe(true);
    expect(stored(storage, REPLACED_KEY)).toEqual([
      { ...single, reason: 'unknown' },
    ]);
  });

  it('saves over an unreadable doc that was copied aside but not yet written over', () => {
    const storage = memoryStorage({ [STORAGE_KEY]: v2, [UNREADABLE_KEY]: v2 });
    const user = createUserStore(storage, now);
    expect(user.saving()).toBe('saved');
    expect(user.saveOverUnreadable(v2)).toBe(true);
    expect(stored(storage, STORAGE_KEY)).toEqual({
      owner: null,
      synced: false,
      doc: emptyUserDoc(),
    });
  });
});
