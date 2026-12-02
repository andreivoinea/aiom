import { flush } from 'solid-js';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { REPLACED_KEY, STORAGE_KEY } from '../user/storage';
import { createUserStore, type UpdateListener } from '../user/store';
import { type UserDoc, withToolEnabled } from '../user/userDoc';
import { fakeCloud } from './fakeCloud';
import { type SyncedStore, startSync, type SyncStatus } from './sync';

const DEBOUNCE = 500;

let clock = new Date('2026-11-05T10:00:00.000Z');
const tick = () => {
  clock = new Date(clock.getTime() + 60_000);
  return clock;
};

const ME = 'uid-1';

const memoryStorage = () => {
  const map = new Map<string, string>();
  return {
    map,
    getItem: (key: string) => map.get(key) ?? null,
    setItem: (key: string, value: string) => {
      map.set(key, value);
    },
  };
};
const stored = (storage: { map: Map<string, string> }, key: string): unknown =>
  JSON.parse(storage.map.get(key) ?? 'null');

/** A browser whose saved doc belongs to `owner` (`null`: never synced). */
const localWith = (
  doc?: UserDoc,
  owner: string | null = ME,
  storage: Pick<Storage, 'getItem' | 'setItem'> = memoryStorage(),
) => {
  if (doc)
    storage.setItem(STORAGE_KEY, JSON.stringify({ owner, synced: false, doc }));
  return createUserStore(storage, tick);
};

const doc = (updatedAt: string, enabledTools: string[]): UserDoc => ({
  schemaVersion: 1,
  enabledTools,
  profile: null,
  updatedAt,
});
const monday = doc('2026-11-02T10:00:00.000Z', ['monday']);
const tuesday = doc('2026-11-03T10:00:00.000Z', ['tuesday']);
/** A newer version's doc this version cannot read: it lacks `enabledTools`. */
const unreadable = ({ updatedAt }: UserDoc) => ({
  schemaVersion: 2,
  profile: null,
  updatedAt,
});

const start = (
  cloud: ReturnType<typeof fakeCloud>,
  local: ReturnType<typeof localWith>,
) => {
  const statuses: SyncStatus[] = [];
  const sync = startSync(cloud.adapter, ME, local, {
    onStatus: (status) => statuses.push(status),
    debounceMs: DEBOUNCE,
  });
  return { statuses, ...sync };
};

beforeEach(() => {
  vi.useFakeTimers();
});
afterEach(() => {
  vi.useRealTimers();
});

describe('startSync', () => {
  it('first sign-in with no remote doc uploads the local one', async () => {
    const cloud = fakeCloud();
    const local = localWith(monday, null);
    const { statuses } = start(cloud, local);
    cloud.serverSends();
    await vi.runAllTimersAsync();
    expect(cloud.stored()).toEqual(monday);
    expect(local.owner()).toBe(ME);
    expect(statuses.at(-1)).toBe('synced');
  });

  it('first sign-in takes the account data even over newer local data', () => {
    const cloud = fakeCloud(monday);
    const storage = memoryStorage();
    const local = localWith(tuesday, null, storage);
    start(cloud, local);
    cloud.serverSends();
    expect(local.current()).toEqual(monday);
    expect(cloud.writes).toEqual([]);
    expect(stored(storage, REPLACED_KEY)).toMatchObject([
      { owner: null, doc: tuesday },
    ]);
  });

  it('pulls a newer remote doc without writing', () => {
    const cloud = fakeCloud(tuesday);
    const local = localWith(monday);
    start(cloud, local);
    cloud.serverSends();
    flush();
    expect(local.doc).toEqual(tuesday);
    expect(cloud.writes).toEqual([]);
  });

  it('pushes a newer local doc', () => {
    const cloud = fakeCloud(monday);
    const local = localWith(tuesday);
    start(cloud, local);
    cloud.serverSends();
    expect(cloud.stored()).toEqual(tuesday);
  });

  it('keeps the remote doc on a tie, and backs up the different local one', () => {
    const remote = { ...tuesday, enabledTools: ['remote'] };
    const cloud = fakeCloud(remote);
    const storage = memoryStorage();
    const local = localWith(tuesday, ME, storage);
    start(cloud, local);
    cloud.serverSends();
    expect(local.current()).toEqual(remote);
    expect(cloud.writes).toEqual([]);
    expect(stored(storage, REPLACED_KEY)).toMatchObject([
      { owner: ME, reason: 'newer-remote', doc: tuesday },
    ]);
  });

  it('uploads edits made offline once the server answers', async () => {
    const cloud = fakeCloud(monday);
    const local = localWith(monday);
    start(cloud, local);
    cloud.cacheSendsNothing();
    local.update((d) => withToolEnabled(d, 'offline-edit', true));
    await vi.runAllTimersAsync();
    expect(cloud.writes).toEqual([]);

    cloud.serverSends();
    await vi.runAllTimersAsync();
    expect(cloud.stored()).toEqual(local.current());
    expect(local.current().enabledTools).toEqual(['monday', 'offline-edit']);
  });

  it('seeds an empty account once the server confirms the cached "missing"', async () => {
    const cloud = fakeCloud();
    const local = localWith(monday, null);
    start(cloud, local);
    cloud.cacheSendsNothing();
    await vi.runAllTimersAsync();
    expect(cloud.writes).toEqual([]);

    cloud.serverSends();
    await vi.runAllTimersAsync();
    expect(cloud.stored()).toEqual(monday);
  });

  it('never uploads an empty doc because the offline cache has nothing', async () => {
    const cloud = fakeCloud(monday);
    start(cloud, localWith());
    cloud.cacheSendsNothing();
    await vi.runAllTimersAsync();
    expect(cloud.writes).toEqual([]);
  });

  it('writes a burst of edits once, after the debounce', async () => {
    const cloud = fakeCloud(monday);
    const local = localWith(monday);
    start(cloud, local);
    cloud.serverSends();
    local.update((d) => withToolEnabled(d, 'a', true));
    local.update((d) => withToolEnabled(d, 'b', true));
    await vi.advanceTimersByTimeAsync(DEBOUNCE - 1);
    expect(cloud.writes).toEqual([]);
    await vi.advanceTimersByTimeAsync(1);
    expect(cloud.writes).toHaveLength(1);
    expect(cloud.stored()).toEqual(local.current());
  });

  it('takes a newer doc another device writes while running', () => {
    const cloud = fakeCloud(monday);
    const local = localWith(monday);
    start(cloud, local);
    cloud.serverSends();
    cloud.anotherDeviceWrites(tuesday);
    expect(local.current()).toEqual(tuesday);
  });

  it('keeps fields a newer app version added, both ways', async () => {
    const remote = { ...tuesday, theme: 'dark' };
    const cloud = fakeCloud(remote);
    const local = localWith(monday);
    start(cloud, local);
    cloud.serverSends();
    expect(local.current()).toEqual(remote);

    local.update((d) => withToolEnabled(d, 'sample', true));
    await vi.runAllTimersAsync();
    expect(cloud.stored()).toMatchObject({
      theme: 'dark',
      enabledTools: ['tuesday', 'sample'],
    });
  });

  it('never writes over a doc it cannot read', async () => {
    const remote = unreadable(tuesday);
    const cloud = fakeCloud(remote);
    const local = localWith(monday);
    const { statuses } = start(cloud, local);
    cloud.serverSends();
    local.update((d) => withToolEnabled(d, 'sample', true));
    await vi.runAllTimersAsync();
    expect(cloud.writes).toEqual([]);
    expect(cloud.stored()).toEqual(remote);
    expect(statuses.at(-1)).toBe('unreadable');
  });

  describe("a newer version's doc", () => {
    const v2 = (d: UserDoc): UserDoc => ({ ...d, schemaVersion: 2 });
    /** `d` with a profile a newer version saved, which this version reads. */
    const newerProfile = (d: UserDoc, level: number): UserDoc => ({
      ...d,
      profile: {
        schemaVersion: 2,
        manual: { player_level: level },
        updatedAt: d.updatedAt,
      },
    });

    it('with a newer profile takes no edit offline, so none is written over a later one', async () => {
      const cloud = fakeCloud(newerProfile(monday, 120));
      const local = localWith(monday);
      const { statuses } = start(cloud, local);
      cloud.serverSends();
      await vi.runAllTimersAsync();
      expect(local.current()).toEqual(newerProfile(monday, 120));
      cloud.goOffline();
      local.update((d) => withToolEnabled(d, 'offline', true));
      await vi.runAllTimersAsync();
      // Dated before an edit made now: only the profile's version could refuse that edit's write.
      const later = newerProfile(doc('2026-11-02T10:00:30.000Z', []), 121);
      cloud.anotherDeviceWrites(later);
      cloud.goOnline();
      await vi.runAllTimersAsync();
      expect(cloud.stored()).toEqual(later);
      expect(cloud.writes).toEqual([]);
      expect(local.current()).toEqual(later);
      expect(statuses.at(-1)).toBe('synced');
    });

    it('is never uploaded, whatever edit hands it to sync', async () => {
      const cloud = fakeCloud(monday);
      const local = localWith(monday);
      // A store that lets an edit through to newer data: only sync's own check is left.
      let current = monday;
      const listeners = new Set<UpdateListener>();
      const store: SyncedStore = {
        ...local,
        current: () => current,
        onUpdate: (listener) => {
          listeners.add(listener);
          return () => listeners.delete(listener);
        },
      };
      const statuses: SyncStatus[] = [];
      startSync(cloud.adapter, ME, store, {
        onStatus: (status) => statuses.push(status),
        debounceMs: DEBOUNCE,
      });
      cloud.serverSends();
      current = newerProfile(tuesday, 121);
      for (const listener of listeners) listener(current, monday);
      await vi.runAllTimersAsync();
      expect(cloud.writes).toEqual([]);
      expect(cloud.stored()).toEqual(monday);
      expect(statuses.at(-1)).toBe('newer');
    });

    it("synced from this account is not backed up when the account's later one replaces it", () => {
      const storage = memoryStorage();
      storage.setItem(
        STORAGE_KEY,
        JSON.stringify({ owner: ME, synced: true, doc: v2(monday) }),
      );
      const local = createUserStore(storage, tick);
      const cloud = fakeCloud(v2(tuesday));
      start(cloud, local);
      cloud.serverSends();
      expect(local.current()).toEqual(v2(tuesday));
      expect(stored(storage, REPLACED_KEY)).toBeNull();
    });

    it('is read and shown, then neither changed nor written over', async () => {
      const cloud = fakeCloud(v2(tuesday));
      const local = localWith(monday);
      const { statuses } = start(cloud, local);
      cloud.serverSends();
      await vi.runAllTimersAsync();
      expect(local.current()).toEqual(v2(tuesday));
      expect(statuses.at(-1)).toBe('synced');
      local.update((d) => withToolEnabled(d, 'sample', true));
      await vi.runAllTimersAsync();
      expect(local.current()).toEqual(v2(tuesday));
      expect(cloud.writes).toEqual([]);
    });

    it('missing a field never replaces the one read before, nor is written over', async () => {
      const cloud = fakeCloud(v2(tuesday));
      const local = localWith(monday);
      const { statuses } = start(cloud, local);
      cloud.serverSends();
      await vi.runAllTimersAsync();
      const broken = unreadable(doc('2026-12-01T10:00:00.000Z', []));
      cloud.anotherDeviceWrites(broken);
      await vi.runAllTimersAsync();
      expect(local.current()).toEqual(v2(tuesday));
      expect(cloud.stored()).toEqual(broken);
      expect(cloud.writes).toEqual([]);
      expect(statuses.at(-1)).toBe('unreadable');
    });

    it('with a profile it cannot read never replaces the synced profile read before', async () => {
      const withStats: UserDoc = {
        ...monday,
        profile: {
          schemaVersion: 1,
          manual: { player_level: 120 },
          updatedAt: monday.updatedAt,
        },
      };
      const cloud = fakeCloud(withStats);
      const storage = memoryStorage();
      const local = localWith(withStats, ME, storage);
      const { statuses } = start(cloud, local);
      cloud.serverSends();
      await vi.runAllTimersAsync();
      const later = v2(doc('2026-12-01T10:00:00.000Z', ['later']));
      // A newer profile without `manual`, which this version needs.
      const broken = {
        ...later,
        profile: { schemaVersion: 2, updatedAt: later.updatedAt },
      };
      cloud.anotherDeviceWrites(broken);
      await vi.runAllTimersAsync();
      expect(local.current()).toEqual(withStats);
      expect(stored(storage, STORAGE_KEY)).toMatchObject({ doc: withStats });
      expect(cloud.stored()).toEqual(broken);
      expect(statuses.at(-1)).toBe('unreadable');
    });

    it('synced from another account is backed up before an empty account replaces it', () => {
      const storage = memoryStorage();
      storage.setItem(
        STORAGE_KEY,
        JSON.stringify({ owner: 'uid-2', synced: true, doc: v2(tuesday) }),
      );
      const local = createUserStore(storage, tick);
      const cloud = fakeCloud();
      start(cloud, local);
      cloud.serverSends();
      expect(local.current().enabledTools).toEqual([]);
      expect(stored(storage, REPLACED_KEY)).toMatchObject([
        { owner: 'uid-2', doc: v2(tuesday) },
      ]);
    });

    it('older than the local doc keeps local edits here and is never written over', async () => {
      const cloud = fakeCloud(v2(monday));
      const local = localWith(tuesday);
      const { statuses } = start(cloud, local);
      cloud.serverSends();
      local.update((d) => withToolEnabled(d, 'sample', true));
      await vi.runAllTimersAsync();
      expect(local.current().enabledTools).toEqual(['tuesday', 'sample']);
      expect(cloud.stored()).toEqual(v2(monday));
      expect(cloud.writes).toEqual([]);
      expect(statuses.at(-1)).toBe('newer');
    });
  });

  it('flush writes an edit waiting for the debounce at once, and only once', async () => {
    const cloud = fakeCloud(monday);
    const local = localWith(monday);
    const { flush } = start(cloud, local);
    cloud.serverSends();
    local.update((d) => withToolEnabled(d, 'before-hiding', true));
    flush();
    expect(cloud.stored()).toEqual(local.current());
    await vi.runAllTimersAsync();
    expect(cloud.writes).toHaveLength(1);
  });

  it('stopping writes pending edits and stops listening', async () => {
    const cloud = fakeCloud(monday);
    const local = localWith(monday);
    const { stop } = start(cloud, local);
    cloud.serverSends();
    local.update((d) => withToolEnabled(d, 'last', true));
    stop();
    expect(cloud.stored()).toEqual(local.current());

    cloud.anotherDeviceWrites(doc('2026-12-01T00:00:00.000Z', ['later']));
    local.update((d) => withToolEnabled(d, 'after-stop', true));
    await vi.runAllTimersAsync();
    expect(local.current().enabledTools).toEqual([
      'monday',
      'last',
      'after-stop',
    ]);
    expect(cloud.writes).toHaveLength(1);
  });
});

describe('startSync and the owner of the local doc', () => {
  // After every local edit: the test clock starts on 2026-11-05.
  const later = doc('2026-12-01T10:00:00.000Z', ['later']);
  const quotaOn = (...keys: string[]) => {
    const storage = memoryStorage();
    const state = { full: false };
    return {
      storage,
      state,
      adapter: {
        getItem: storage.getItem,
        setItem: (k: string, value: string) => {
          if (state.full && keys.includes(k))
            throw new DOMException('full', 'QuotaExceededError');
          storage.setItem(k, value);
        },
      },
    };
  };

  it('first sign-in replaces nothing and pauses when it cannot back up the local doc', () => {
    const cloud = fakeCloud(monday);
    const { storage, state, adapter } = quotaOn(REPLACED_KEY);
    const local = localWith(tuesday, null, adapter);
    state.full = true;
    const { statuses } = start(cloud, local);
    cloud.serverSends();
    flush();
    expect(local.current()).toEqual(tuesday);
    expect(statuses.at(-1)).toBe('paused');
    expect(stored(storage, STORAGE_KEY)).toEqual({
      owner: null,
      synced: false,
      doc: tuesday,
    });
    expect(cloud.writes).toEqual([]);
  });

  it('a failed save never leaves the new owner on the old doc', () => {
    const cloud = fakeCloud(monday);
    const { storage, state, adapter } = quotaOn(STORAGE_KEY);
    const local = localWith(tuesday, null, adapter);
    state.full = true;
    start(cloud, local);
    cloud.serverSends();
    flush();
    expect(local.saving()).toBe('failed');
    // After a reload this is still a never-synced doc: the account keeps winning.
    expect(stored(storage, STORAGE_KEY)).toEqual({
      owner: null,
      synced: false,
      doc: tuesday,
    });
  });

  it("an empty second account never receives the first account's doc", async () => {
    const cloud = fakeCloud();
    const storage = memoryStorage();
    const local = localWith(tuesday, 'uid-2', storage);
    start(cloud, local);
    cloud.serverSends();
    local.update((d) => withToolEnabled(d, 'new', true));
    await vi.runAllTimersAsync();
    expect(cloud.writes.map((w) => w.enabledTools)).toEqual([['new']]);
    expect(local.owner()).toBe(ME);
    expect(stored(storage, REPLACED_KEY)).toMatchObject([
      { owner: 'uid-2', doc: tuesday },
    ]);
  });

  it("a second account with data replaces the first account's doc, which is backed up", () => {
    const cloud = fakeCloud(monday);
    const storage = memoryStorage();
    const local = localWith(tuesday, 'uid-2', storage);
    start(cloud, local);
    cloud.serverSends();
    expect(local.current()).toEqual(monday);
    expect(cloud.writes).toEqual([]);
    expect(stored(storage, REPLACED_KEY)).toMatchObject([
      { owner: 'uid-2', doc: tuesday },
    ]);
  });

  it('signing back in to the same account keeps edits made while signed out', async () => {
    const cloud = fakeCloud(monday);
    const local = localWith(monday, ME);
    local.update((d) => withToolEnabled(d, 'while-out', true));
    start(cloud, local);
    cloud.serverSends();
    await vi.runAllTimersAsync();
    expect(cloud.stored()).toEqual(local.current());
    expect(local.current().enabledTools).toEqual(['monday', 'while-out']);
  });

  it("takes another device's first profile over a later edit without one, backing the edit up", async () => {
    const cloud = fakeCloud(monday);
    const storage = memoryStorage();
    const local = localWith(monday, ME, storage);
    const { statuses } = start(cloud, local);
    cloud.serverSends();
    await vi.runAllTimersAsync();
    cloud.goOffline();
    // Another device imports an export; this one has not heard of it when it edits.
    const imported: UserDoc = {
      ...tuesday,
      profile: {
        schemaVersion: 1,
        manual: { player_level: 120 },
        updatedAt: tuesday.updatedAt,
      },
    };
    cloud.anotherDeviceWrites(imported);
    local.update((d) => withToolEnabled(d, 'later', true));
    await vi.runAllTimersAsync();
    cloud.goOnline();
    await vi.runAllTimersAsync();
    expect(cloud.stored()).toEqual(imported);
    expect(local.current()).toEqual(imported);
    expect(stored(storage, REPLACED_KEY)).toMatchObject([
      { doc: { enabledTools: ['monday', 'later'], profile: null } },
    ]);
    expect(statuses.at(-1)).toBe('synced');
    local.update((d) => withToolEnabled(d, 'next', true));
    await vi.runAllTimersAsync();
    expect(cloud.stored()).toEqual(local.current());
    expect(statuses.at(-1)).toBe('synced');
  });

  it('keeps the first backup while later docs the server already has replace each other', async () => {
    const cloud = fakeCloud(monday);
    const storage = memoryStorage();
    const local = localWith(tuesday, null, storage);
    start(cloud, local);
    cloud.serverSends();
    local.update((d) => withToolEnabled(d, 'mine', true));
    await vi.runAllTimersAsync();
    cloud.anotherDeviceWrites(later);
    expect(local.current()).toEqual(later);
    expect(stored(storage, REPLACED_KEY)).toMatchObject([{ doc: tuesday }]);
  });

  it('a failed save and a failed backup at first sign-in keep the unsaved edit, then retry', async () => {
    const cloud = fakeCloud(monday);
    const { storage, state, adapter } = quotaOn(STORAGE_KEY, REPLACED_KEY);
    const local = localWith(tuesday, null, adapter);
    state.full = true;
    local.update((d) => withToolEnabled(d, 'unsaved', true));
    const edited = local.current();
    const { statuses } = start(cloud, local);
    cloud.serverSends();
    expect(local.current()).toEqual(edited);
    expect(statuses.at(-1)).toBe('paused');
    expect(stored(storage, STORAGE_KEY)).toMatchObject({ doc: tuesday });
    expect(cloud.writes).toEqual([]);

    state.full = false;
    local.update((d) => withToolEnabled(d, 'retry', true));
    await vi.runAllTimersAsync();
    expect(local.current()).toEqual(monday);
    expect(stored(storage, REPLACED_KEY)).toMatchObject([
      { doc: { enabledTools: ['tuesday', 'unsaved', 'retry'] } },
    ]);
    expect(cloud.writes).toEqual([]);
    expect(statuses.at(-1)).toBe('synced');
  });

  describe('when a newer doc of the same account cannot be pulled for want of a backup', () => {
    // Another device's doc, newer than the local one but older than any edit made here now.
    const wednesday = doc('2026-11-04T10:00:00.000Z', ['wednesday']);
    const pausedPull = () => {
      const cloud = fakeCloud(wednesday);
      const quota = quotaOn(REPLACED_KEY);
      const local = localWith(tuesday, ME, quota.adapter);
      quota.state.full = true;
      const sync = start(cloud, local);
      cloud.serverSends();
      return { cloud, local, sync, ...quota };
    };

    it('an edit never uploads over that doc; once the backup works, the edit is backed up and the doc pulled', async () => {
      const { cloud, local, sync, storage, state } = pausedPull();
      expect(sync.statuses.at(-1)).toBe('paused');
      local.update((d) => withToolEnabled(d, 'while-paused', true));
      await vi.runAllTimersAsync();
      expect(cloud.writes).toEqual([]);
      expect(sync.statuses.at(-1)).toBe('paused');

      state.full = false;
      local.update((d) => withToolEnabled(d, 'retry', true));
      await vi.runAllTimersAsync();
      expect(local.current()).toEqual(wednesday);
      expect(cloud.writes).toEqual([]);
      expect(stored(storage, REPLACED_KEY)).toMatchObject([
        {
          owner: ME,
          reason: 'newer-remote',
          doc: { enabledTools: ['tuesday', 'while-paused', 'retry'] },
        },
      ]);
      expect(sync.statuses.at(-1)).toBe('synced');
    });

    it('a reload after an edit still never uploads over that doc', async () => {
      const { cloud, local, sync, adapter } = pausedPull();
      local.update((d) => withToolEnabled(d, 'while-paused', true));
      sync.stop();
      const reloaded = createUserStore(adapter, tick);
      const { statuses } = start(cloud, reloaded);
      cloud.serverSends();
      await vi.runAllTimersAsync();
      expect(cloud.writes).toEqual([]);
      expect(reloaded.current().enabledTools).toEqual([
        'tuesday',
        'while-paused',
      ]);
      expect(statuses.at(-1)).toBe('paused');
    });
  });

  it("never uploads a never-synced doc before it is saved as the account's, then retries", async () => {
    const cloud = fakeCloud();
    const { storage, state, adapter } = quotaOn(STORAGE_KEY);
    const local = localWith(monday, null, adapter);
    state.full = true;
    const { statuses } = start(cloud, local);
    cloud.serverSends();
    await vi.runAllTimersAsync();
    expect(cloud.writes).toEqual([]);
    expect(local.owner()).toBeNull();
    expect(local.saving()).toBe('failed');
    expect(statuses.at(-1)).toBe('paused');

    state.full = false;
    local.update((d) => withToolEnabled(d, 'retry', true));
    await vi.runAllTimersAsync();
    expect(stored(storage, STORAGE_KEY)).toMatchObject({ owner: ME });
    expect(cloud.stored()).toEqual(local.current());
    expect(statuses.at(-1)).toBe('synced');
  });
});

describe('startSync and which docs are backed up', () => {
  it('never backs up a doc that was never edited', () => {
    const cloud = fakeCloud(monday);
    const storage = memoryStorage();
    const earlier = JSON.stringify([
      { owner: null, replacedAt: '2026-11-01T00:00:00.000Z', doc: tuesday },
    ]);
    storage.setItem(REPLACED_KEY, earlier);
    const local = localWith(undefined, null, storage);
    start(cloud, local);
    cloud.serverSends();
    expect(local.current()).toEqual(monday);
    expect(storage.map.get(REPLACED_KEY)).toBe(earlier);
  });

  it('a write the server confirms after sync stopped counts as synced, so it is not backed up', async () => {
    const cloud = fakeCloud(monday);
    const storage = memoryStorage();
    const local = localWith(monday, ME, storage);
    const { stop } = start(cloud, local);
    cloud.serverSends();
    cloud.goOffline();
    local.update((d) => withToolEnabled(d, 'mine', true));
    await vi.runAllTimersAsync();
    stop();
    cloud.goOnline(false);
    await vi.runAllTimersAsync();
    expect(cloud.stored()).toEqual(local.current());
    expect(local.synced()).toBe(true);

    const other = fakeCloud(tuesday);
    startSync(other.adapter, 'uid-2', local, {
      onStatus: () => undefined,
      debounceMs: DEBOUNCE,
    });
    other.serverSends();
    expect(local.current()).toEqual(tuesday);
    expect(storage.map.get(REPLACED_KEY)).toBeUndefined();
  });
});

describe('startSync with writes the server refuses', () => {
  const later = doc('2026-12-01T10:00:00.000Z', ['later']);
  const inStep = () => {
    const cloud = fakeCloud(monday);
    const storage = memoryStorage();
    const local = localWith(monday, ME, storage);
    const { statuses } = start(cloud, local);
    cloud.serverSends();
    return { cloud, storage, local, statuses };
  };

  it.each([
    ['the snapshot comes first', true],
    ['the refusal comes first', false],
  ])(
    'an offline edit that lost to a newer doc is refused, merged and backed up (%s)',
    async (_, answer) => {
      const { cloud, storage, local, statuses } = inStep();
      cloud.goOffline();
      local.update((d) => withToolEnabled(d, 'offline', true));
      await vi.runAllTimersAsync();
      cloud.anotherDeviceWrites(later);
      cloud.goOnline(answer);
      await vi.runAllTimersAsync();
      cloud.serverSends();
      await vi.runAllTimersAsync();
      expect(cloud.writes).toHaveLength(1);
      expect(cloud.stored()).toEqual(later);
      expect(local.current()).toEqual(later);
      expect(stored(storage, REPLACED_KEY)).toMatchObject([
        { doc: { enabledTools: ['monday', 'offline'] } },
      ]);
      expect(statuses.at(-1)).toBe('synced');
    },
  );

  it('a refused write is not sent again while it is the newest doc; the next edit is', async () => {
    const { cloud, local, statuses } = inStep();
    cloud.state.refuseAll = true;
    local.update((d) => withToolEnabled(d, 'a', true));
    await vi.runAllTimersAsync();
    expect(cloud.writes).toHaveLength(1);
    expect(statuses.at(-1)).toBe('error');

    cloud.state.refuseAll = false;
    local.update((d) => withToolEnabled(d, 'b', true));
    await vi.runAllTimersAsync();
    expect(cloud.writes).toHaveLength(2);
    expect(cloud.stored()).toEqual(local.current());
    expect(statuses.at(-1)).toBe('synced');
  });

  it('never writes over a newer schema that reached the server while offline', async () => {
    const { cloud, local, statuses } = inStep();
    const newerApp = unreadable(later);
    cloud.goOffline();
    local.update((d) => withToolEnabled(d, 'offline', true));
    await vi.runAllTimersAsync();
    cloud.anotherDeviceWrites(newerApp);
    cloud.goOnline();
    await vi.runAllTimersAsync();
    local.update((d) => withToolEnabled(d, 'after', true));
    await vi.runAllTimersAsync();
    expect(cloud.stored()).toEqual(newerApp);
    expect(cloud.writes).toHaveLength(1);
    expect(statuses.at(-1)).toBe('unreadable');
    expect(local.current().enabledTools).toEqual([
      'monday',
      'offline',
      'after',
    ]);
  });

  it('holds, never writing over a readable newer doc that reached the server while offline', async () => {
    const { cloud, local, statuses } = inStep();
    // Dated before the offline edit, so the local doc wins by date.
    const newerApp: UserDoc = {
      ...doc('2026-11-02T10:00:30.000Z', ['newer-app']),
      schemaVersion: 2,
    };
    cloud.goOffline();
    local.update((d) => withToolEnabled(d, 'offline', true));
    await vi.runAllTimersAsync();
    cloud.anotherDeviceWrites(newerApp);
    cloud.goOnline();
    await vi.runAllTimersAsync();
    local.update((d) => withToolEnabled(d, 'after', true));
    await vi.runAllTimersAsync();
    expect(cloud.stored()).toEqual(newerApp);
    expect(cloud.writes).toHaveLength(1);
    expect(statuses.at(-1)).toBe('newer');
    expect(local.current().enabledTools).toEqual([
      'monday',
      'offline',
      'after',
    ]);
  });

  it('an edit still in its debounce when a newer doc arrives is not written', async () => {
    const { cloud, local, statuses } = inStep();
    local.update((d) => withToolEnabled(d, 'lost', true));
    cloud.anotherDeviceWrites(later);
    await vi.runAllTimersAsync();
    expect(cloud.writes).toEqual([]);
    expect(local.current()).toEqual(later);
    expect(statuses.at(-1)).toBe('synced');
  });

  it('a write that throws before it starts shows the error and stops saving', async () => {
    const { cloud, local, statuses } = inStep();
    cloud.state.throwOnWrite = true;
    local.update((d) => withToolEnabled(d, 'a', true));
    await vi.runAllTimersAsync();
    expect(statuses.at(-1)).toBe('error');

    cloud.state.throwOnWrite = false;
    local.update((d) => withToolEnabled(d, 'b', true));
    await vi.runAllTimersAsync();
    expect(cloud.stored()).toEqual(local.current());
    expect(statuses.at(-1)).toBe('synced');
  });

  it('stays read-only when a write is confirmed after a newer schema arrived', async () => {
    const cloud = fakeCloud(monday);
    const local = localWith(monday);
    const { statuses, flush } = start(cloud, local);
    cloud.serverSends();
    local.update((d) => withToolEnabled(d, 'a', true));
    flush();
    cloud.anotherDeviceWrites(unreadable(later));
    await vi.runAllTimersAsync();
    expect(statuses.at(-1)).toBe('unreadable');
  });

  it('a listener that dies stops writing and never shows synced again', async () => {
    const { cloud, local, statuses } = inStep();
    cloud.goOffline();
    local.update((d) => withToolEnabled(d, 'in-flight', true));
    await vi.runAllTimersAsync();
    cloud.watchDies();
    // The write in flight is refused: it must not restart syncing.
    cloud.state.refuseAll = true;
    cloud.goOnline(false);
    await vi.runAllTimersAsync();
    local.update((d) => withToolEnabled(d, 'unheard', true));
    await vi.runAllTimersAsync();
    expect(cloud.writes).toHaveLength(1);
    expect(statuses.at(-1)).toBe('disconnected');
    expect(local.current().enabledTools).toEqual([
      'monday',
      'in-flight',
      'unheard',
    ]);
  });

  it('edits queued offline reach the server in order once back online', async () => {
    const { cloud, local, statuses } = inStep();
    cloud.goOffline();
    local.update((d) => withToolEnabled(d, 'a', true));
    await vi.runAllTimersAsync();
    local.update((d) => withToolEnabled(d, 'b', true));
    await vi.runAllTimersAsync();
    expect(statuses.at(-1)).toBe('saving');

    cloud.goOnline();
    await vi.runAllTimersAsync();
    expect(cloud.writes).toHaveLength(2);
    expect(cloud.stored()).toEqual(local.current());
    expect(statuses.at(-1)).toBe('synced');
  });
});

describe('startSync without browser storage', () => {
  it('first sign-in pauses instead of replacing an edit it cannot back up', () => {
    const cloud = fakeCloud(monday);
    const local = createUserStore(undefined, tick);
    local.update((d) => withToolEnabled(d, 'mine', true));
    const { statuses } = start(cloud, local);
    cloud.serverSends();
    expect(local.current().enabledTools).toEqual(['mine']);
    expect(statuses.at(-1)).toBe('paused');
    expect(cloud.writes).toEqual([]);
  });

  it.each([
    ['never edited', () => undefined],
    [
      'the same as the account',
      (local: ReturnType<typeof localWith>) => {
        local.update((d) => withToolEnabled(d, 'monday', true));
      },
    ],
  ])('first sign-in still pulls a doc %s', (_, edit) => {
    const cloud = fakeCloud(monday);
    const local = createUserStore(undefined, tick);
    edit(local);
    const { statuses } = start(cloud, local);
    cloud.serverSends();
    expect(local.current()).toEqual(monday);
    expect(statuses.at(-1)).toBe('synced');
  });
});

describe('startSync status while an edit waits for the debounce', () => {
  const inStep = () => {
    const cloud = fakeCloud(monday);
    const local = localWith(monday);
    const { statuses } = start(cloud, local);
    cloud.serverSends();
    return { cloud, local, statuses };
  };

  it('shows saving as soon as an edit is made', () => {
    const { local, statuses } = inStep();
    local.update((d) => withToolEnabled(d, 'a', true));
    expect(statuses.at(-1)).toBe('saving');
  });

  it('an ack for an older write never shows synced while a newer edit waits', async () => {
    const { cloud, local, statuses } = inStep();
    cloud.goOffline();
    local.update((d) => withToolEnabled(d, 'a', true));
    await vi.runAllTimersAsync();
    local.update((d) => withToolEnabled(d, 'b', true));
    cloud.goOnline(false);
    await vi.advanceTimersByTimeAsync(0);
    expect(cloud.writes).toHaveLength(1);
    expect(statuses.at(-1)).toBe('saving');

    await vi.runAllTimersAsync();
    expect(cloud.stored()).toEqual(local.current());
    expect(statuses.at(-1)).toBe('synced');
  });
});
