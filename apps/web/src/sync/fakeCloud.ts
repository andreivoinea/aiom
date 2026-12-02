// A fake Firestore + Firebase Auth for the sync tests. Not part of the app.
import type { UserDoc } from '../user/userDoc';
import type { Account, RemoteSnapshot, SyncAdapter } from './adapter';

const ME: Account = { uid: 'uid-1', name: 'Me', photoUrl: null };

/**
 * The rules of `firestore.rules`: `updatedAt` must grow, and neither the doc's `schemaVersion` nor
 * its profile's (0 without one) may drop.
 */
export interface ServerDoc {
  readonly updatedAt: string;
  readonly schemaVersion: number;
  readonly profile?: unknown;
}
const profileVersion = ({ profile }: ServerDoc): number =>
  typeof profile === 'object' &&
  profile !== null &&
  'schemaVersion' in profile &&
  typeof profile.schemaVersion === 'number' &&
  Number.isInteger(profile.schemaVersion)
    ? profile.schemaVersion
    : 0;
const allowed = (previous: ServerDoc | undefined, next: ServerDoc) =>
  previous === undefined ||
  (Date.parse(next.updatedAt) > Date.parse(previous.updatedAt) &&
    next.schemaVersion >= previous.schemaVersion &&
    profileVersion(next) >= profileVersion(previous));

/**
 * One account's doc on the server, as Firestore shows it to one browser. Online, a write reaches
 * the server at once and comes back as a snapshot. Offline, writes queue and reach the server in
 * order on reconnect. The server checks each write against the rules.
 */
export const fakeCloud = (initial?: ServerDoc, account = ME) => {
  let server = initial;
  let listener: ((remote: RemoteSnapshot) => void) | undefined;
  let onWatchError: ((error: unknown) => void) | undefined;
  let signedIn: Account | null = null;
  const authListeners = new Set<(account: Account | null) => void>();
  let watches = 0;
  /**
   * `refuseAll`: every write fails, like a locked project. `throwOnWrite`: data the SDK rejects.
   * `failWatch`: the next watches report an error instead of the doc. `failSignOut`: like Firebase
   * when it cannot clear its saved session, sign-out fails, the session stays and no event comes.
   */
  const state = {
    online: true,
    refuseAll: false,
    throwOnWrite: false,
    failWatch: false,
    failSignOut: false,
  };
  const tellAuth = () => {
    for (const notify of authListeners) notify(signedIn);
  };
  const writes: UserDoc[] = [];
  const queue: {
    doc: UserDoc;
    resolve: () => void;
    reject: (error: Error) => void;
  }[] = [];
  const snapshot = (): RemoteSnapshot =>
    server === undefined
      ? { exists: false, fromCache: false }
      : { exists: true, data: structuredClone(server) };
  const send = () => {
    if (state.online) listener?.(snapshot());
  };
  /** Sends the queued writes in order. False when the server refused any. */
  const deliver = () => {
    let accepted = true;
    for (const write of queue.splice(0)) {
      if (!state.refuseAll && allowed(server, write.doc)) {
        server = structuredClone(write.doc);
        write.resolve();
      } else {
        accepted = false;
        write.reject(new Error('permission-denied'));
      }
    }
    return accepted;
  };
  const adapter: SyncAdapter = {
    onAuthChange: (notify) => {
      authListeners.add(notify);
      // Like Firebase: the first call comes once auth has restored the session.
      queueMicrotask(() => {
        if (authListeners.has(notify)) notify(signedIn);
      });
      return () => authListeners.delete(notify);
    },
    signIn: () => {
      signedIn = account;
      tellAuth();
      return Promise.resolve();
    },
    signOut: () => {
      if (state.failSignOut)
        return Promise.reject(new Error('auth/internal-error'));
      signedIn = null;
      tellAuth();
      return Promise.resolve();
    },
    watchDoc: (_uid, onRemote, onError) => {
      watches += 1;
      if (state.failWatch) {
        queueMicrotask(() => {
          onError(new Error('permission-denied'));
        });
        return () => undefined;
      }
      listener = onRemote;
      onWatchError = onError;
      return () => {
        if (listener === onRemote) listener = undefined;
      };
    },
    writeDoc: (_uid, doc) => {
      if (state.throwOnWrite)
        throw new Error('invalid-argument: nested arrays are not supported');
      writes.push(doc);
      return new Promise((resolve, reject) => {
        queue.push({ doc, resolve, reject });
        if (!state.online) return;
        // An accepted write shows at once; after a refusal the server's doc comes back later.
        if (deliver()) send();
        else setTimeout(send, 0);
      });
    },
  };
  return {
    adapter,
    state,
    writes,
    /** Auth listeners still subscribed. */
    authListeners: () => authListeners.size,
    /** How often sync started watching the doc. */
    watches: () => watches,
    stored: () => server,
    /** The server answers (first connect, reconnect, or another device wrote). */
    serverSends: send,
    /** Offline with nothing cached: Firestore reports a missing doc "from cache". */
    cacheSendsNothing: () => listener?.({ exists: false, fromCache: true }),
    /** Reaches the server; this browser hears of it only while online. */
    anotherDeviceWrites: (doc: ServerDoc) => {
      server = doc;
      send();
    },
    /** Another tab signs in: Firebase tells this one too. */
    anotherTabSignsIn: (other = account) => {
      signedIn = other;
      tellAuth();
    },
    /** Firestore ends the listener after an error, e.g. permission-denied. */
    watchDies: () => {
      listener = undefined;
      onWatchError?.(new Error('permission-denied'));
    },
    goOffline: () => {
      state.online = false;
    },
    /** Sends the queued writes; with `answer`, the server's snapshot comes before the replies. */
    goOnline: (answer = true) => {
      state.online = true;
      deliver();
      if (answer) send();
    },
  };
};
