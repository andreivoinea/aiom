import { flush } from 'solid-js';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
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

const localWith = (doc?: UserDoc) =>
  createUserStore(
    {
      getItem: () => (doc ? JSON.stringify(doc) : null),
      setItem: () => undefined,
    },
    tick,
  );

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
  localIsSynced: boolean,
) => {
  const statuses: SyncStatus[] = [];
  const onSynced = vi.fn();
  const stop = startSync(cloud.adapter, 'uid-1', local, {
    localIsSynced,
    onSynced,
    onStatus: (status) => statuses.push(status),
    debounceMs: DEBOUNCE,
  });
  return { statuses, onSynced, stop };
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
    const local = localWith(monday);
    const { onSynced, statuses } = start(cloud, local, false);
    cloud.serverSends();
    await vi.runAllTimersAsync();
    expect(cloud.stored()).toEqual(monday);
    expect(onSynced).toHaveBeenCalledOnce();
    expect(statuses.at(-1)).toBe('synced');
  });

  it('first sign-in takes the account data even over newer local data', () => {
    const cloud = fakeCloud(monday);
    const local = localWith(tuesday);
    start(cloud, local, false);
    cloud.serverSends();
    expect(local.current()).toEqual(monday);
    expect(cloud.writes).toEqual([]);
  });

  it('pulls a newer remote doc without writing', () => {
    const cloud = fakeCloud(tuesday);
    const local = localWith(monday);
    start(cloud, local, true);
    cloud.serverSends();
    flush();
    expect(local.doc).toEqual(tuesday);
    expect(cloud.writes).toEqual([]);
  });

  it('pushes a newer local doc', () => {
    const cloud = fakeCloud(monday);
    const local = localWith(tuesday);
    start(cloud, local, true);
    cloud.serverSends();
    expect(cloud.stored()).toEqual(tuesday);
  });

  it('keeps the remote doc on a tie', () => {
    const remote = { ...tuesday, enabledTools: ['remote'] };
    const cloud = fakeCloud(remote);
    const local = localWith(tuesday);
    start(cloud, local, true);
    cloud.serverSends();
    expect(local.current()).toEqual(remote);
    expect(cloud.writes).toEqual([]);
  });

  it('uploads edits made offline once the server answers', async () => {
    const cloud = fakeCloud(monday);
    const local = localWith(monday);
    start(cloud, local, true);
    cloud.cacheSendsNothing();
    local.update((d) => withToolEnabled(d, 'offline-edit', true));
    await vi.runAllTimersAsync();
    expect(cloud.writes).toEqual([]);

    cloud.serverSends();
    await vi.runAllTimersAsync();
    expect(cloud.stored()).toEqual(local.current());
    expect(local.current().enabledTools).toEqual(['monday', 'offline-edit']);
  });

  it('never uploads an empty doc because the offline cache has nothing', async () => {
    const cloud = fakeCloud(monday);
    start(cloud, localWith(), false);
    cloud.cacheSendsNothing();
    await vi.runAllTimersAsync();
    expect(cloud.writes).toEqual([]);
  });

  it('writes a burst of edits once, after the debounce', async () => {
    const cloud = fakeCloud(monday);
    const local = localWith(monday);
    start(cloud, local, true);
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
    start(cloud, local, true);
    cloud.serverSends();
    cloud.anotherDeviceWrites(tuesday);
    expect(local.current()).toEqual(tuesday);
  });

  it('keeps fields a newer app version added, both ways', async () => {
    const remote = { ...tuesday, theme: 'dark' };
    const cloud = fakeCloud(remote);
    const local = localWith(monday);
    start(cloud, local, true);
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
    const { statuses } = start(cloud, local, true);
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
    const { stop } = start(cloud, local, true);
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
