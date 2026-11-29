import { createContext, createSignal } from 'solid-js';
import {
  loadSignedIn,
  saveSignedIn,
  type KeyValueStore,
} from '../user/storage';
import type { Account, SyncAdapter } from './adapter';
import type { FirebaseConfig } from './config';
import {
  startSync,
  type SyncedStore,
  type SyncHandle,
  type SyncStatus,
} from './sync';

export type SyncState =
  /** Firebase is not configured: local-only. */
  | { readonly kind: 'off' }
  | { readonly kind: 'signed-out'; readonly error?: string }
  | { readonly kind: 'connecting' }
  | {
      readonly kind: 'signed-in';
      readonly account: Account;
      readonly status: SyncStatus;
    }
  /** Sync has stopped; Firebase has not yet removed the session saved in this browser. */
  | {
      readonly kind: 'signing-out';
      readonly account: Account;
      /** The last try failed: the session may still be saved, so the next sign-in could restore it. */
      readonly error?: string;
    };

export interface Sync {
  readonly state: () => SyncState;
  readonly signIn: () => void;
  /** Ignored while signing out, or while a sign-in popup is open: it can still sign in. */
  readonly signOut: () => void;
  /** A sign-in popup this tab opened is still open. */
  readonly popupOpen: () => boolean;
}

export const SyncContext = createContext<Sync>();

export const accountOf = (state: SyncState): Account | undefined =>
  state.kind === 'signed-in' || state.kind === 'signing-out'
    ? state.account
    : undefined;

export interface SessionOptions {
  readonly user: SyncedStore;
  readonly storage: KeyValueStore | undefined;
  /** `undefined`: local-only, no sign-in. */
  readonly config: FirebaseConfig | undefined;
  /** Loads the cloud: the lazy Firebase chunk in the app, a fake in tests. */
  readonly load: (config: FirebaseConfig) => Promise<SyncAdapter>;
  readonly debounceMs: number;
}

export interface Session extends Sync {
  /** Writes an edit still waiting for the debounce now: the page is being hidden or closed. */
  readonly flush: () => void;
  /** Stops listening to auth and stops sync: the provider unmounts. */
  readonly dispose: () => void;
}

/** Signs in and out, restores the session after a reload, and syncs the doc while signed in. */
export const createSession = (options: SessionOptions): Session => {
  const { user, storage, config } = options;
  // Signed in last time: load Firebase now to restore the session. Otherwise only on sign-in.
  const resume = config !== undefined && loadSignedIn(storage);
  const [state, setState] = createSignal<SyncState>(
    config === undefined
      ? { kind: 'off' }
      : { kind: resume ? 'connecting' : 'signed-out' },
  );
  let cloud: Promise<SyncAdapter> | undefined;
  let sync: SyncHandle | undefined;
  let stopAuth: (() => void) | undefined;
  let disposed = false;
  /** The newest sign-in. A newer one replaces it: an older popup's end is ignored. */
  let signingIn: symbol | undefined;
  /** Sign-in popups still open. Sign-out waits for them: each can still sign in its account. */
  let popups = 0;
  const [popupOpen, setPopupOpen] = createSignal(false);
  const countPopups = (change: 1 | -1) => {
    popups += change;
    setPopupOpen(popups > 0);
  };
  /** Firebase is removing the saved session. Auth events wait for it; the latest is kept here. */
  let removing: { latest?: Account | null } | undefined;

  const onAuthChange = (adapter: SyncAdapter) => (account: Account | null) => {
    if (removing !== undefined) {
      removing.latest = account;
      return;
    }
    sync?.stop();
    sync = undefined;
    if (account === null) {
      saveSignedIn(storage, false);
      // Keep a sign-in error on screen; this event can arrive after it.
      if (signingIn === undefined && state().kind !== 'signed-out')
        setState({ kind: 'signed-out' });
      return;
    }
    const show = (status: SyncStatus) => {
      setState({ kind: 'signed-in', account, status });
    };
    // Before sync starts: a reload restores this session even if sync never finishes.
    saveSignedIn(storage, true);
    show('connecting');
    sync = startSync(adapter, account.uid, user, {
      onStatus: show,
      debounceMs: options.debounceMs,
    });
  };

  const connect = (firebase: FirebaseConfig) =>
    (cloud ??= options.load(firebase).then(
      (adapter) => {
        if (!disposed) stopAuth = adapter.onAuthChange(onAuthChange(adapter));
        return adapter;
      },
      (error: unknown) => {
        cloud = undefined; // The SDK did not load: let the next attempt retry.
        throw error;
      },
    ));

  const fail = (error: string) => {
    setState({ kind: 'signed-out', error });
  };

  if (config !== undefined && resume) {
    connect(config).catch(() => {
      fail('Could not reach sign-in. Check your connection and reload.');
    });
  }

  return {
    state,
    popupOpen,
    signIn: () => {
      if (config === undefined) return;
      const attempt = Symbol('sign-in');
      signingIn = attempt;
      countPopups(1);
      setState({ kind: 'connecting' });
      connect(config)
        .then((adapter) => adapter.signIn())
        .finally(() => {
          countPopups(-1);
        })
        .then(
          () => {
            if (signingIn !== attempt) return;
            signingIn = undefined;
            if (state().kind !== 'signed-in') setState({ kind: 'signed-out' });
          },
          () => {
            if (signingIn !== attempt) return;
            signingIn = undefined;
            fail('Sign-in failed. Try again.');
          },
        );
    },
    signOut: () => {
      const account = accountOf(state());
      if (
        cloud === undefined ||
        account === undefined ||
        removing !== undefined ||
        popups > 0
      )
        return;
      sync?.stop(); // Sends an edit still waiting for the debounce.
      sync = undefined;
      const removal: { latest?: Account | null } = {};
      removing = removal;
      setState({ kind: 'signing-out', account });
      // Signed out only once Firebase removed the saved session: until then a reload or the next
      // sign-in on this device restores this account. `aiom.signedIn` stays set so a reload shows it.
      // One chain: an adapter that throws before it returns a promise fails like a rejection.
      void cloud
        .then((adapter) => adapter.signOut().then(() => adapter))
        .then(
          (adapter) => {
            removing = undefined;
            // Firebase says null before this resolves; an account after that signed in elsewhere.
            // On null the doc keeps its owner: signing back in to it is last-write-wins.
            if (!disposed) onAuthChange(adapter)(removal.latest ?? null);
          },
          () => {
            removing = undefined;
            setState({
              kind: 'signing-out',
              // An account Firebase reported meanwhile is the one it may still have saved.
              account: removal.latest ?? account,
              error:
                'Sign-out failed: sync has stopped, but this browser may still be signed in to this account. Try again.',
            });
          },
        );
    },
    flush: () => {
      sync?.flush();
    },
    dispose: () => {
      disposed = true;
      stopAuth?.();
      stopAuth = undefined;
      sync?.stop();
      sync = undefined;
    },
  };
};
