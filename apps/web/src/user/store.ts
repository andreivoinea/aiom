import { createContext, createStore, type Store } from 'solid-js';
import { loadUserDoc, saveUserDoc, type KeyValueStore } from './storage';
import { nextUpdatedAt, type UserDoc } from './userDoc';

export interface UserStore {
  /** Reactive: read it in JSX, memos or effects. */
  readonly doc: Store<UserDoc>;
  /** False when the browser blocks storage; changes then last until the tab closes. */
  readonly persistent: boolean;
  /** Applies a pure change, stamps `updatedAt` and saves. A change that returns `doc` is a no-op. */
  readonly update: (change: (doc: UserDoc) => UserDoc) => void;
}

export const createUserStore = (
  storage: KeyValueStore | undefined,
  now: () => Date = () => new Date(),
): UserStore => {
  // The latest doc as plain data: store reads can lag behind writes until Solid flushes.
  let current = loadUserDoc(storage);
  const [doc, setDoc] = createStore<UserDoc>(current);
  return {
    doc,
    persistent: storage !== undefined,
    update: (change) => {
      const changed = change(current);
      if (changed === current) return;
      current = {
        ...changed,
        updatedAt: nextUpdatedAt(current.updatedAt, now()),
      };
      setDoc(() => current);
      saveUserDoc(storage, current);
    },
  };
};

export const UserContext = createContext<UserStore>();
