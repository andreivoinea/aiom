import { onCleanup, useContext, type ParentProps } from 'solid-js';
import { browserStorage } from '../user/storage';
import { UserContext } from '../user/store';
import { firebaseConfig } from './config';
import { createSession, SyncContext } from './session';

const DEBOUNCE_MS = 500;

export function SyncProvider(props: ParentProps) {
  const session = createSession({
    user: useContext(UserContext),
    storage: browserStorage(),
    config: firebaseConfig(import.meta.env),
    // A separate chunk: local-only users never download the Firebase SDK.
    load: (config) =>
      import('./firebase').then(({ createFirebaseAdapter }) =>
        createFirebaseAdapter(config),
      ),
    debounceMs: DEBOUNCE_MS,
  });
  // A remount (e.g. hot reload) must not leave a second auth listener and sync running.
  onCleanup(() => {
    session.dispose();
  });
  return <SyncContext value={session}>{props.children}</SyncContext>;
}
