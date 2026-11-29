import { onCleanup, useContext, type ParentProps } from 'solid-js';
import { browserStorage } from '../user/storage';
import { UserContext } from '../user/store';
import { firebaseConfig, usesEmulators } from './config';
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
        createFirebaseAdapter(config, usesEmulators(import.meta.env)),
      ),
    debounceMs: DEBOUNCE_MS,
  });
  // Mobile browsers freeze or close hidden tabs: edits waiting for the debounce go out now.
  const onHidden = () => {
    if (document.visibilityState === 'hidden') session.flush();
  };
  document.addEventListener('visibilitychange', onHidden);
  window.addEventListener('pagehide', session.flush);
  // A remount (e.g. hot reload) must not leave a second auth listener and sync running.
  onCleanup(() => {
    document.removeEventListener('visibilitychange', onHidden);
    window.removeEventListener('pagehide', session.flush);
    session.dispose();
  });
  return <SyncContext value={session}>{props.children}</SyncContext>;
}
