import { createContext, createSignal, createStore, type Store } from 'solid-js';
import {
  backupLocal,
  emptyRecord,
  loadLocal,
  type LocalRecord,
  probeStorage,
  type ReplaceReason,
  saveLocal,
  saveOverUnreadable,
  type KeyValueStore,
  upgradeBackups,
} from './storage';
import { nextUpdatedAt, type UserDoc } from './userDoc';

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
  /** Applies a pure change, stamps `updatedAt` and saves. A change that returns `doc` is a no-op. */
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
   * Takes `owner`'s doc from the cloud as is: saved with its owner in one write, not stamped and
   * not reported to `onUpdate`. With `backup`, the doc it replaces is first added to the backups.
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
  /** Calls `listener` after every `update` that changed the doc. Returns an unsubscribe. */
  readonly onUpdate: (listener: () => void) => () => void;
  /**
   * Saves this session's record over the saved value this version cannot read, while that is
   * still `expected`; from then on changes are saved, also after `kept`. False when the saved
   * value changed, or the write failed: nothing changes.
   */
  readonly saveOverUnreadable: (expected: string) => boolean;
}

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
  let target = loaded === undefined ? undefined : storage;
  if (target !== undefined) upgradeBackups(target);
  // The latest record as plain data: store reads can lag behind writes until Solid flushes.
  let record = loaded ?? emptyRecord();
  const [doc, setDoc] = createStore<UserDoc>(record.doc);
  const [saving, setSaving] = createSignal(
    startState(storage, loaded === undefined),
  );
  const listeners = new Set<() => void>();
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
      const changed = change(record.doc);
      if (changed === record.doc) return;
      save({
        ...record,
        synced: false,
        doc: {
          ...changed,
          updatedAt: nextUpdatedAt(record.doc.updatedAt, now()),
        },
      });
      for (const listener of listeners) listener();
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
      save({ owner, synced: true, doc: next });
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
    onUpdate: (listener) => {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    saveOverUnreadable: (expected) => {
      if (
        storage === undefined ||
        !saveOverUnreadable(storage, expected, record)
      )
        return false;
      if (target === undefined) upgradeBackups(storage);
      target = storage;
      setSaving('saved');
      return true;
    },
  };
};

export const UserContext = createContext<UserStore>();
