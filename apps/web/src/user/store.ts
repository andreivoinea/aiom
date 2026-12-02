import { createContext, createSignal, createStore, type Store } from 'solid-js';
import {
  backupLocal,
  emptyRecord,
  loadLocal,
  type LocalRecord,
  probeStorage,
  type ReplaceReason,
  saveLocal,
  type KeyValueStore,
  upgradeBackups,
} from './storage';
import { hasNewerData, nextUpdatedAt, type UserDoc } from './userDoc';

/** Whether changes reach this browser's storage. Anything but `saved`: lost when the tab closes. */
export type SaveState =
  | 'saved'
  /** The browser blocks storage. */
  | 'blocked'
  /** The latest write failed, e.g. storage is full. The next change tries again. */
  | 'failed'
  /** Saved data could not be copied aside before replacing it, so it is left as is for this session. */
  | 'kept';

export interface UserStore {
  /** Reactive: read it in JSX, memos or effects. */
  readonly doc: Store<UserDoc>;
  /** Reactive: the result of the latest write (at startup, of a probe write). */
  readonly saving: () => SaveState;
  /**
   * Applies a pure change, stamps `updatedAt` and saves. A change that returns `doc` is a no-op, as
   * is any change to a doc or profile a newer version saved (`hasNewerData`).
   */
  readonly update: (change: (doc: UserDoc) => UserDoc) => void;
  /** The latest doc as plain data. */
  readonly current: () => UserDoc;
  /** The account the doc belongs to: `null` until it is first synced. Kept on sign-out. */
  readonly owner: () => string | null;
  /** True while the doc is the version its owner's account holds. An edit clears it. */
  readonly synced: () => boolean;
  /** True while the doc lost to a newer doc of its owner's account but is not replaced yet. */
  readonly behind: () => boolean;
  /**
   * Takes `owner`'s doc from the cloud as is: saved with its owner in one write, not stamped, and
   * reported to `onReplace` instead of `onUpdate`. With `backup`, the doc it replaces is first added to
   * the backups.
   * False when that backup failed or this session has no storage to keep it in: nothing is
   * replaced, and an `owner`'s doc is marked `behind` (saved with the next write).
   */
  readonly replace: (doc: UserDoc, owner: string, backup: boolean) => boolean;
  /**
   * Makes the doc `owner`'s without changing it, before its first upload. False when that could
   * not be saved: the doc stays unclaimed, so a later sign-in can't upload it to another account.
   */
  readonly claim: (owner: string) => boolean;
  /** The server has `doc`: marks it synced if it is still the doc and still `owner`'s. */
  readonly confirm: (owner: string, doc: UserDoc) => void;
  /**
   * Calls `listener` after every `update` that changed the doc, with the doc that update saved and
   * the one before it. An earlier listener may have replaced the doc since. Returns an unsubscribe.
   */
  readonly onUpdate: (listener: UpdateListener) => () => void;
  /** Like `onUpdate`, after every `replace` that saved: with the doc it took and the one before. */
  readonly onReplace: (listener: UpdateListener) => () => void;
}

export type UpdateListener = (saved: UserDoc, previous: UserDoc) => void;

const reasonFor = (from: string | null, to: string): ReplaceReason => {
  if (from === null) return 'first-sign-in';
  return from === to ? 'newer-remote' : 'other-account';
};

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
  const loaded = loadLocal(storage);
  // Saved data that could not be copied aside is never written over: this session stays in memory.
  const target = loaded === undefined ? undefined : storage;
  if (target !== undefined) upgradeBackups(target);
  // The latest record as plain data: store reads can lag behind writes until Solid flushes.
  let record = loaded ?? emptyRecord();
  const [doc, setDoc] = createStore<UserDoc>(record.doc);
  const [saving, setSaving] = createSignal(
    startState(storage, loaded === undefined),
  );
  const listeners = new Set<UpdateListener>();
  const replaceListeners = new Set<UpdateListener>();
  const listen = (set: Set<UpdateListener>) => (listener: UpdateListener) => {
    set.add(listener);
    return () => set.delete(listener);
  };
  /** True when saved, or when this session has no storage to save to. */
  const write = (next: LocalRecord) => {
    if (target === undefined) return true;
    const saved = saveLocal(target, next);
    setSaving(saved ? 'saved' : 'failed');
    return saved;
  };
  const save = (next: LocalRecord) => {
    record = next;
    setDoc(() => record.doc);
    write(record);
  };
  return {
    doc,
    saving,
    update: (change) => {
      const previous = record.doc;
      const changed = change(previous);
      if (changed === previous || hasNewerData(previous)) return;
      save({
        ...record,
        synced: false,
        doc: {
          ...changed,
          updatedAt: nextUpdatedAt(previous.updatedAt, now()),
        },
      });
      const saved = record.doc;
      for (const listener of listeners) listener(saved, previous);
    },
    current: () => record.doc,
    owner: () => record.owner,
    synced: () => record.synced,
    behind: () => record.behind === true,
    replace: (next, owner, backup) => {
      if (
        backup &&
        (target === undefined ||
          !backupLocal(target, record, reasonFor(record.owner, owner), now()))
      ) {
        // Not saved now: until an edit is saved, the saved doc is older and loses by date anyway.
        if (record.owner === owner) record = { ...record, behind: true };
        return false;
      }
      const previous = record.doc;
      save({ owner, synced: true, doc: next });
      for (const listener of replaceListeners) listener(next, previous);
      return true;
    },
    claim: (owner) => {
      const next = { ...record, owner };
      if (!write(next)) return false;
      record = next;
      return true;
    },
    confirm: (owner, confirmed) => {
      if (record.owner === owner && record.doc === confirmed && !record.synced)
        save({ ...record, synced: true });
    },
    onUpdate: listen(listeners),
    onReplace: listen(replaceListeners),
  };
};

export const UserContext = createContext<UserStore>();
