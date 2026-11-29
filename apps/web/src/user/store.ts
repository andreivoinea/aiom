import { createContext, createSignal, createStore, type Store } from 'solid-js';
import {
  loadUserDoc,
  probeStorage,
  saveUserDoc,
  type KeyValueStore,
} from './storage';
import { emptyUserDoc, nextUpdatedAt, type UserDoc } from './userDoc';

/** Whether changes reach this browser's storage. Anything but `saved`: lost when the tab closes. */
export type SaveState =
  | 'saved'
  /** The browser blocks storage. */
  | 'blocked'
  /** The latest write failed, e.g. storage is full. The next change tries again. */
  | 'failed'
  /** Saved data could not be copied aside before replacing it, so it is left as is until reload. */
  | 'kept';

export interface UserStore {
  /** Reactive: read it in JSX, memos or effects. */
  readonly doc: Store<UserDoc>;
  /** Reactive: the result of the latest write (at startup, of a probe write). */
  readonly saving: () => SaveState;
  /** Applies a pure change, stamps `updatedAt` and saves. A change that returns `doc` is a no-op. */
  readonly update: (change: (doc: UserDoc) => UserDoc) => void;
  /** The latest doc as plain data. */
  readonly current: () => UserDoc;
  /** Takes a doc from another device as is: saved, but not stamped and not reported to `onUpdate`. */
  readonly replace: (doc: UserDoc) => void;
  /** Calls `listener` after every `update` that changed the doc. Returns an unsubscribe. */
  readonly onUpdate: (listener: () => void) => () => void;
}

const startState = (
  storage: KeyValueStore | undefined,
  kept: boolean,
): SaveState => {
  if (storage === undefined) return 'blocked';
  if (kept) return 'kept';
  return probeStorage(storage) ? 'saved' : 'failed';
};

export const createUserStore = (
  storage: KeyValueStore | undefined,
  now: () => Date = () => new Date(),
): UserStore => {
  const loaded = loadUserDoc(storage);
  // Saved data that could not be copied aside is never written over: this session stays in memory.
  const target = loaded === undefined ? undefined : storage;
  // The latest doc as plain data: store reads can lag behind writes until Solid flushes.
  let current = loaded ?? emptyUserDoc();
  const [doc, setDoc] = createStore<UserDoc>(current);
  const [saving, setSaving] = createSignal(
    startState(storage, loaded === undefined),
  );
  const listeners = new Set<() => void>();
  const replace = (next: UserDoc) => {
    current = next;
    setDoc(() => current);
    if (target !== undefined)
      setSaving(saveUserDoc(target, current) ? 'saved' : 'failed');
  };
  return {
    doc,
    saving,
    update: (change) => {
      const changed = change(current);
      if (changed === current) return;
      replace({
        ...changed,
        updatedAt: nextUpdatedAt(current.updatedAt, now()),
      });
      for (const listener of listeners) listener();
    },
    current: () => current,
    replace,
    onUpdate: (listener) => {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
  };
};

export const UserContext = createContext<UserStore>();
