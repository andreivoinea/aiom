import {
  createContext,
  createSignal,
  useContext,
  type ParentProps,
} from 'solid-js';
import { browserStorage, loadSignedIn, saveSignedIn } from '../user/storage';
import { UserContext } from '../user/store';
import type { Account, SyncAdapter } from './adapter';
import { firebaseConfig, type FirebaseConfig } from './config';
import { startSync, type SyncStatus } from './sync';

export type SyncState =
  /** Firebase is not configured: local-only. */
  | { readonly kind: 'off' }
  | { readonly kind: 'signed-out'; readonly error?: string }
  | { readonly kind: 'connecting' }
  | {
      readonly kind: 'signed-in';
      readonly account: Account;
      readonly status: SyncStatus;
    };

export interface Sync {
  readonly state: () => SyncState;
  readonly signIn: () => void;
  readonly signOut: () => void;
}

export const SyncContext = createContext<Sync>();

export const accountOf = (state: SyncState): Account | undefined =>
  state.kind === 'signed-in' ? state.account : undefined;

const DEBOUNCE_MS = 500;

export function SyncProvider(props: ParentProps) {
  const user = useContext(UserContext);
  const config = firebaseConfig(import.meta.env);
  const storage = browserStorage();
  // Signed in last time: load Firebase now to restore the session. Otherwise only on sign-in.
  const resume = config !== undefined && loadSignedIn(storage);
  const [state, setState] = createSignal<SyncState>(
    config === undefined
      ? { kind: 'off' }
      : { kind: resume ? 'connecting' : 'signed-out' },
  );
  let cloud: Promise<SyncAdapter> | undefined;
  let stop: (() => void) | undefined;
  let signingIn = false;

  const onAuthChange = (adapter: SyncAdapter) => (account: Account | null) => {
    stop?.();
    stop = undefined;
    if (account === null) {
      saveSignedIn(storage, false);
      // Keep a sign-in error on screen; this event can arrive after it.
      if (!signingIn && state().kind !== 'signed-out')
        setState({ kind: 'signed-out' });
      return;
    }
    const show = (status: SyncStatus) => {
      setState({ kind: 'signed-in', account, status });
    };
    // Before sync starts: a reload restores this session even if sync never finishes.
    saveSignedIn(storage, true);
    show('connecting');
    stop = startSync(adapter, account.uid, user, {
      onStatus: show,
      debounceMs: DEBOUNCE_MS,
    });
  };

  const connect = (firebase: FirebaseConfig) =>
    (cloud ??= import('./firebase').then(
      ({ createFirebaseAdapter }) => {
        const adapter = createFirebaseAdapter(firebase);
        adapter.onAuthChange(onAuthChange(adapter));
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

  const signIn = () => {
    if (config === undefined) return;
    signingIn = true;
    setState({ kind: 'connecting' });
    connect(config)
      .then((adapter) => adapter.signIn())
      .then(
        () => {
          signingIn = false;
          if (state().kind !== 'signed-in') setState({ kind: 'signed-out' });
        },
        () => {
          signingIn = false;
          fail('Sign-in failed. Try again.');
        },
      );
  };

  const signOut = () => {
    stop?.();
    stop = undefined;
    // The doc keeps its owner: signing back in to the same account is last-write-wins.
    saveSignedIn(storage, false);
    setState({ kind: config === undefined ? 'off' : 'signed-out' });
    void cloud?.then((adapter) => adapter.signOut()).catch(() => undefined);
  };

  return (
    <SyncContext value={{ state, signIn, signOut }}>
      {props.children}
    </SyncContext>
  );
}
