import { flush } from 'solid-js';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { REPLACED_KEY, STORAGE_KEY } from '../user/storage';
import { createUserStore } from '../user/store';
import { type UserDoc, withToolEnabled } from '../user/userDoc';
import type { RemoteSnapshot, SyncAdapter } from './adapter';
import { startSync, type SyncStatus } from './sync';

const DEBOUNCE = 500;

/** One account's doc on the server. Writes echo back like Firestore's latency compensation. */
const fakeCloud = (initial?: unknown) => {
  let stored = initial;
  let listener: ((remote: RemoteSnapshot) => void) | undefined;
  const writes: UserDoc[] = [];
  const snapshot = (): RemoteSnapshot =>
    stored === undefined
      ? { exists: false, fromCache: false }
      : { exists: true, data: structuredClone(stored) };
  const adapter: Pick<SyncAdapter, 'watchDoc' | 'writeDoc'> = {
    watchDoc: (_uid, onRemote) => {
      listener = onRemote;
      return () => {
        listener = undefined;
      };
    },
    writeDoc: (_uid, doc) => {
      writes.push(doc);
      stored = structuredClone(doc);
      listener?.(snapshot());
      return Promise.resolve();
    },
  };
  return {
    adapter,
    writes,
    stored: () => stored,
    /** The server answers (first connect, reconnect, or another device wrote). */
    serverSends: () => listener?.(snapshot()),
    /** Offline with nothing cached: Firestore reports a missing doc "from cache". */
    cacheSendsNothing: () => listener?.({ exists: false, fromCache: true }),
    anotherDeviceWrites: (doc: unknown) => {
      stored = doc;
      listener?.(snapshot());
    },
  };
};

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

const start = (
  cloud: ReturnType<typeof fakeCloud>,
  local: ReturnType<typeof localWith>,
) => {
  const statuses: SyncStatus[] = [];
  const stop = startSync(cloud.adapter, ME, local, {
    onStatus: (status) => statuses.push(status),
    debounceMs: DEBOUNCE,
  });
  return { statuses, stop };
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
    expect(stored(storage, REPLACED_KEY)).toMatchObject({
      owner: null,
      doc: tuesday,
    });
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

  it('keeps the remote doc on a tie', () => {
    const remote = { ...tuesday, enabledTools: ['remote'] };
    const cloud = fakeCloud(remote);
    const local = localWith(tuesday);
    start(cloud, local);
    cloud.serverSends();
    expect(local.current()).toEqual(remote);
    expect(cloud.writes).toEqual([]);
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
    const remote = { ...tuesday, schemaVersion: 2 };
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
  const quotaOn = (key: string) => {
    const storage = memoryStorage();
    const state = { full: false };
    return {
      storage,
      state,
      adapter: {
        getItem: storage.getItem,
        setItem: (k: string, value: string) => {
          if (state.full && k === key)
            throw new DOMException('full', 'QuotaExceededError');
          storage.setItem(k, value);
        },
      },
    };
  };

  it('first sign-in leaves the local doc in place when it cannot back it up', () => {
    const cloud = fakeCloud(monday);
    const { storage, state, adapter } = quotaOn(REPLACED_KEY);
    const local = localWith(tuesday, null, adapter);
    state.full = true;
    start(cloud, local);
    cloud.serverSends();
    flush();
    expect(local.current()).toEqual(monday);
    expect(local.saving()).toBe('kept');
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
    expect(stored(storage, REPLACED_KEY)).toMatchObject({
      owner: 'uid-2',
      doc: tuesday,
    });
  });

  it("a second account with data replaces the first account's doc, which is backed up", () => {
    const cloud = fakeCloud(monday);
    const storage = memoryStorage();
    const local = localWith(tuesday, 'uid-2', storage);
    start(cloud, local);
    cloud.serverSends();
    expect(local.current()).toEqual(monday);
    expect(cloud.writes).toEqual([]);
    expect(stored(storage, REPLACED_KEY)).toMatchObject({
      owner: 'uid-2',
      doc: tuesday,
    });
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
    expect(stored(storage, REPLACED_KEY)).toMatchObject({ doc: tuesday });
  });
});
