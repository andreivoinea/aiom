import { createContext, createSignal, createStore, type Store } from 'solid-js';
import {
  loadUserDoc,
  probeStorage,
  saveUserDoc,
  type KeyValueStore,
} from './storage';
import { nextUpdatedAt, type UserDoc } from './userDoc';

/** Whether changes reach this browser's storage. Anything but `saved`: lost when the tab closes. */
export type SaveState =
  | 'saved'
  /** The browser blocks storage. */
  | 'blocked'
  /** The latest write failed, e.g. storage is full. The next change tries again. */
  | 'failed';

export interface UserStore {
  /** Reactive: read it in JSX, memos or effects. */
  readonly doc: Store<UserDoc>;
  /** Reactive: the result of the latest write (at startup, of a probe write). */
  readonly saving: () => SaveState;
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
  const [saving, setSaving] = createSignal<SaveState>(
    storage === undefined
      ? 'blocked'
      : probeStorage(storage)
        ? 'saved'
        : 'failed',
  );
  return {
    doc,
    saving,
    update: (change) => {
      const changed = change(current);
      if (changed === current) return;
      current = {
        ...changed,
        updatedAt: nextUpdatedAt(current.updatedAt, now()),
      };
      setDoc(() => current);
      if (storage !== undefined)
        setSaving(saveUserDoc(storage, current) ? 'saved' : 'failed');
    },
  };
};

export const UserContext = createContext<UserStore>();
