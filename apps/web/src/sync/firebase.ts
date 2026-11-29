// Loaded with import() only when the user signs in (or was signed in), so local-only users
// never download the Firebase SDK.
import { FirebaseError, initializeApp } from 'firebase/app';
import {
  connectAuthEmulator,
  getAuth,
  GoogleAuthProvider,
  onAuthStateChanged,
  signInWithPopup,
  signOut,
} from 'firebase/auth';
import {
  connectFirestoreEmulator,
  doc,
  initializeFirestore,
  onSnapshot,
  setDoc,
} from 'firebase/firestore';
import type { SyncAdapter } from './adapter';
import type { FirebaseConfig } from './config';

/** The user closed or replaced the popup: not an error worth showing. */
const cancelled = new Set([
  'auth/popup-closed-by-user',
  'auth/cancelled-popup-request',
]);

export const createFirebaseAdapter = (
  config: FirebaseConfig,
  emulators: boolean,
): SyncAdapter => {
  const app = initializeApp(config);
  const auth = getAuth(app);
  // Like JSON in localStorage: an undefined field is dropped instead of failing the write.
  const db = initializeFirestore(app, { ignoreUndefinedProperties: true });
  if (emulators) {
    // Where firebase.json starts them.
    connectAuthEmulator(auth, 'http://127.0.0.1:9099');
    connectFirestoreEmulator(db, '127.0.0.1', 8080);
  }
  const userDoc = (uid: string) => doc(db, 'users', uid);

  return {
    onAuthChange: (listener) =>
      onAuthStateChanged(auth, (user) => {
        listener(
          user && {
            uid: user.uid,
            name: user.displayName,
            photoUrl: user.photoURL,
          },
        );
      }),
    signIn: async () => {
      try {
        await signInWithPopup(auth, new GoogleAuthProvider());
      } catch (error) {
        if (error instanceof FirebaseError && cancelled.has(error.code)) return;
        throw error;
      }
    },
    signOut: () => signOut(auth),
    watchDoc: (uid, onRemote, onError) =>
      onSnapshot(
        userDoc(uid),
        // Without metadata changes, "missing (cache)" then "missing (server)" is one event: the
        // server's answer never arrives and sync waits forever. It also reports write acks.
        { includeMetadataChanges: true },
        (snapshot) => {
          // Our own write, not yet confirmed: not the server's doc.
          if (snapshot.metadata.hasPendingWrites) return;
          onRemote(
            snapshot.exists()
              ? { exists: true, data: snapshot.data() }
              : { exists: false, fromCache: snapshot.metadata.fromCache },
          );
        },
        onError,
      ),
    writeDoc: (uid, data) => setDoc(userDoc(uid), data),
  };
};
