import { flush } from 'solid-js';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { loadSignedIn } from '../user/storage';
import { createUserStore } from '../user/store';
import type { UserDoc } from '../user/userDoc';
import type { FirebaseConfig } from './config';
import { fakeCloud } from './fakeCloud';
import { createSession } from './session';

const config: FirebaseConfig = {
  apiKey: 'key',
  authDomain: 'example.test',
  projectId: 'project',
  appId: 'app',
};
const monday: UserDoc = {
  schemaVersion: 1,
  enabledTools: ['monday'],
  profile: null,
  updatedAt: '2026-11-02T10:00:00.000Z',
};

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

/** Opens the app in one browser: a new page load on the same storage and cloud. */
const open = (
  cloud: ReturnType<typeof fakeCloud>,
  storage: ReturnType<typeof memoryStorage>,
) => {
  const user = createUserStore(storage);
  const load = vi.fn(() => Promise.resolve(cloud.adapter));
  const session = createSession({
    user,
    storage,
    config,
    load,
    debounceMs: 500,
  });
  const state = () => {
    flush();
    return session.state();
  };
  return { user, load, session, state };
};

beforeEach(() => {
  vi.useFakeTimers();
});
afterEach(() => {
  vi.useRealTimers();
});

describe('createSession', () => {
  it('a reload while sync is still connecting restores the session at startup', async () => {
    const cloud = fakeCloud(monday);
    const storage = memoryStorage();
    const first = open(cloud, storage);
    first.session.signIn();
    await vi.runAllTimersAsync();
    expect(first.state()).toMatchObject({
      kind: 'signed-in',
      status: 'connecting',
    });

    const second = open(cloud, storage);
    expect(second.state()).toEqual({ kind: 'connecting' });
    expect(second.load).toHaveBeenCalledOnce();
    await vi.runAllTimersAsync();
    cloud.serverSends();
    expect(second.state()).toMatchObject({
      kind: 'signed-in',
      status: 'synced',
    });
  });

  it('a reload after the first snapshot failed restores the session and retries sync', async () => {
    const cloud = fakeCloud(monday);
    const storage = memoryStorage();
    cloud.state.failWatch = true;
    const first = open(cloud, storage);
    first.session.signIn();
    await vi.runAllTimersAsync();
    expect(first.state()).toMatchObject({
      kind: 'signed-in',
      status: 'disconnected',
    });

    cloud.state.failWatch = false;
    const second = open(cloud, storage);
    await vi.runAllTimersAsync();
    cloud.serverSends();
    expect(cloud.watches()).toBe(2);
    expect(second.state()).toMatchObject({
      kind: 'signed-in',
      status: 'synced',
    });
  });

  it('signing out keeps the doc owner but not the session', async () => {
    const cloud = fakeCloud(monday);
    const storage = memoryStorage();
    const first = open(cloud, storage);
    first.session.signIn();
    await vi.runAllTimersAsync();
    cloud.serverSends();
    first.session.signOut();
    await vi.runAllTimersAsync();
    expect(first.state()).toEqual({ kind: 'signed-out' });
    expect(loadSignedIn(storage)).toBe(false);

    const second = open(cloud, storage);
    expect(second.user.owner()).toBe('uid-1');
    expect(second.state()).toEqual({ kind: 'signed-out' });
    expect(second.load).not.toHaveBeenCalled();
  });

  it('signing out sends the edit waiting for the debounce, then shows signed out once Firebase cleared the session', async () => {
    const cloud = fakeCloud(monday);
    const storage = memoryStorage();
    const app = open(cloud, storage);
    app.session.signIn();
    await vi.runAllTimersAsync();
    cloud.serverSends();
    app.user.update((doc) => ({ ...doc, enabledTools: ['edited'] }));
    app.session.signOut();
    expect(app.state()).toEqual({
      kind: 'signing-out',
      account: { uid: 'uid-1', name: 'Me', photoUrl: null },
    });
    expect(loadSignedIn(storage)).toBe(true);
    expect(cloud.writes.map((doc) => doc.enabledTools)).toEqual([['edited']]);

    await vi.runAllTimersAsync();
    expect(app.state()).toEqual({ kind: 'signed-out' });
    expect(loadSignedIn(storage)).toBe(false);
  });

  it('a failed sign-out never shows signed out: a reload restores the account, and a retry signs out', async () => {
    const cloud = fakeCloud(monday);
    const storage = memoryStorage();
    const first = open(cloud, storage);
    first.session.signIn();
    await vi.runAllTimersAsync();
    cloud.serverSends();
    cloud.state.failSignOut = true;
    first.session.signOut();
    await vi.runAllTimersAsync();
    const failed = first.state();
    expect(failed).toMatchObject({
      kind: 'signing-out',
      account: { uid: 'uid-1' },
    });
    expect(failed.kind === 'signing-out' ? failed.error : undefined).toContain(
      'Try again',
    );
    expect(loadSignedIn(storage)).toBe(true);

    // The next person on this device reloads: the session Firebase kept comes back, and says so.
    const second = open(cloud, storage);
    expect(second.load).toHaveBeenCalledOnce();
    await vi.runAllTimersAsync();
    expect(second.state()).toMatchObject({
      kind: 'signed-in',
      account: { uid: 'uid-1' },
    });

    cloud.state.failSignOut = false;
    first.session.signOut();
    await vi.runAllTimersAsync();
    expect(first.state()).toEqual({ kind: 'signed-out' });
    expect(loadSignedIn(storage)).toBe(false);
  });

  it('a sign-out that throws before it returns a promise shows its error, and a retry signs out', async () => {
    const cloud = fakeCloud(monday);
    const storage = memoryStorage();
    let throws = true;
    const app = open(
      {
        ...cloud,
        adapter: {
          ...cloud.adapter,
          signOut: () => {
            if (throws) throw new Error('auth/internal-error');
            return cloud.adapter.signOut();
          },
        },
      },
      storage,
    );
    app.session.signIn();
    await vi.runAllTimersAsync();
    cloud.serverSends();
    app.session.signOut();
    await vi.runAllTimersAsync();
    const failed = app.state();
    expect(failed).toMatchObject({
      kind: 'signing-out',
      account: { uid: 'uid-1' },
    });
    expect(failed.kind === 'signing-out' ? failed.error : undefined).toContain(
      'Try again',
    );

    throws = false;
    app.session.signOut();
    await vi.runAllTimersAsync();
    expect(app.state()).toEqual({ kind: 'signed-out' });
    expect(loadSignedIn(storage)).toBe(false);
  });

  it('sign-out does nothing while the sign-in popup is open, and the popup still signs in its account', async () => {
    // The popup signs in to uid-2; another tab signs in to uid-1 meanwhile.
    const cloud = fakeCloud(monday, {
      uid: 'uid-2',
      name: 'Popup',
      photoUrl: null,
    });
    const storage = memoryStorage();
    const popup = Promise.withResolvers<undefined>();
    const app = open(
      {
        ...cloud,
        adapter: {
          ...cloud.adapter,
          // Like Firebase: the popup's account is saved and reported before the popup resolves.
          signIn: () => popup.promise.then(() => cloud.adapter.signIn()),
        },
      },
      storage,
    );
    app.session.signIn();
    await vi.runAllTimersAsync();
    cloud.anotherTabSignsIn({ uid: 'uid-1', name: 'Me', photoUrl: null });
    await vi.runAllTimersAsync();
    cloud.serverSends();
    app.session.signOut();
    await vi.runAllTimersAsync();
    expect(app.state()).toMatchObject({
      kind: 'signed-in',
      account: { uid: 'uid-1' },
      status: 'synced',
    });
    expect(app.session.popupOpen()).toBe(true);

    popup.resolve(undefined);
    await vi.runAllTimersAsync();
    cloud.serverSends();
    expect(app.state()).toMatchObject({
      kind: 'signed-in',
      account: { uid: 'uid-2' },
      status: 'synced',
    });
    expect(app.session.popupOpen()).toBe(false);
    expect(cloud.watches()).toBe(2);
    expect(loadSignedIn(storage)).toBe(true);
  });

  it('an older sign-in popup still open keeps sign-out waiting, and its failure keeps the newer sign-in', async () => {
    const cloud = fakeCloud(monday);
    const storage = memoryStorage();
    // Firebase cancels an older popup when a newer one opens; the session must not rely on that.
    const older = Promise.withResolvers<undefined>();
    const popups = [older.promise];
    const app = open(
      {
        ...cloud,
        adapter: {
          ...cloud.adapter,
          signIn: () => popups.shift() ?? cloud.adapter.signIn(),
        },
      },
      storage,
    );
    app.session.signIn();
    await vi.runAllTimersAsync();
    app.session.signIn();
    await vi.runAllTimersAsync();
    cloud.serverSends();
    app.session.signOut();
    await vi.runAllTimersAsync();
    expect(app.state()).toMatchObject({
      kind: 'signed-in',
      account: { uid: 'uid-1' },
      status: 'synced',
    });

    older.reject(new Error('auth/network-request-failed'));
    await vi.runAllTimersAsync();
    expect(app.state()).toMatchObject({
      kind: 'signed-in',
      account: { uid: 'uid-1' },
      status: 'synced',
    });

    app.session.signOut();
    await vi.runAllTimersAsync();
    expect(app.state()).toEqual({ kind: 'signed-out' });
    expect(loadSignedIn(storage)).toBe(false);
  });

  it('an account change during sign-out waits for Firebase, and a failed removal still shows its error', async () => {
    const cloud = fakeCloud(monday);
    const storage = memoryStorage();
    // Firebase takes its time to remove the saved session: the test settles each try.
    let removal = Promise.withResolvers<undefined>();
    const app = open(
      {
        ...cloud,
        adapter: {
          ...cloud.adapter,
          signOut: () => {
            removal = Promise.withResolvers<undefined>();
            return removal.promise;
          },
        },
      },
      storage,
    );
    app.session.signIn();
    await vi.runAllTimersAsync();
    cloud.serverSends();
    app.session.signOut();
    cloud.anotherTabSignsIn({ uid: 'uid-2', name: 'Other', photoUrl: null });
    await vi.runAllTimersAsync();
    expect(cloud.watches()).toBe(1);
    expect(app.state()).toMatchObject({
      kind: 'signing-out',
      account: { uid: 'uid-1' },
    });

    removal.reject(new Error('auth/internal-error'));
    await vi.runAllTimersAsync();
    const failed = app.state();
    expect(failed).toMatchObject({
      kind: 'signing-out',
      account: { uid: 'uid-2' },
    });
    expect(failed.kind === 'signing-out' ? failed.error : undefined).toContain(
      'Try again',
    );
    expect(cloud.watches()).toBe(1);

    // This removal ends with no auth event: signed out comes from the removal alone.
    app.session.signOut();
    await vi.runAllTimersAsync();
    removal.resolve(undefined);
    await vi.runAllTimersAsync();
    expect(app.state()).toEqual({ kind: 'signed-out' });
    expect(loadSignedIn(storage)).toBe(false);
    expect(cloud.watches()).toBe(1);
  });

  it('an account another tab signs in to after Firebase said null, before the removal settles, starts one watch for it', async () => {
    const cloud = fakeCloud(monday);
    const storage = memoryStorage();
    const removal = Promise.withResolvers<undefined>();
    const app = open(
      {
        ...cloud,
        adapter: {
          ...cloud.adapter,
          // Firebase says null, then the removal takes its time to resolve.
          signOut: () => cloud.adapter.signOut().then(() => removal.promise),
        },
      },
      storage,
    );
    app.session.signIn();
    await vi.runAllTimersAsync();
    cloud.serverSends();
    app.session.signOut();
    await vi.runAllTimersAsync();
    cloud.anotherTabSignsIn({ uid: 'uid-2', name: 'Other', photoUrl: null });
    await vi.runAllTimersAsync();
    expect(app.state()).toMatchObject({
      kind: 'signing-out',
      account: { uid: 'uid-1' },
    });
    expect(cloud.watches()).toBe(1);

    removal.resolve(undefined);
    await vi.runAllTimersAsync();
    cloud.serverSends();
    expect(app.state()).toMatchObject({
      kind: 'signed-in',
      account: { uid: 'uid-2' },
      status: 'synced',
    });
    expect(cloud.watches()).toBe(2);
    expect(loadSignedIn(storage)).toBe(true);
  });

  it('dispose stops listening to auth and stops sync', async () => {
    const cloud = fakeCloud(monday);
    const app = open(cloud, memoryStorage());
    app.session.signIn();
    await vi.runAllTimersAsync();
    cloud.serverSends();
    app.session.dispose();
    expect(cloud.authListeners()).toBe(0);

    app.user.update((doc) => ({ ...doc, enabledTools: ['after'] }));
    await vi.runAllTimersAsync();
    expect(cloud.writes).toEqual([]);
  });

  it('dispose before the SDK has loaded never subscribes', async () => {
    const cloud = fakeCloud(monday);
    const storage = memoryStorage();
    const first = open(cloud, storage);
    first.session.signIn();
    await vi.runAllTimersAsync();
    first.session.dispose();

    const second = open(cloud, storage);
    second.session.dispose();
    await vi.runAllTimersAsync();
    expect(cloud.authListeners()).toBe(0);
  });
});
