import { decodeUserDoc, emptyUserDoc, type UserDoc } from './userDoc';

/** The part of `Storage` this module uses. Every call may throw (blocked storage, full quota). */
export type KeyValueStore = Pick<Storage, 'getItem' | 'setItem'>;

export const STORAGE_KEY = 'aiom.user';
/** Where an unreadable saved doc goes, so starting fresh never overwrites it. */
export const UNREADABLE_KEY = 'aiom.user.unreadable';

/** A sentinel written once at startup, to learn whether this storage takes writes at all. */
export const PROBE_KEY = 'aiom.probe';

/**
 * `undefined` when the browser blocks storage: opening it throws, or it is `null` (Firefox with
 * storage disabled). The app then keeps data in memory only.
 */
export const openStorage = (
  open: () => KeyValueStore | null,
): KeyValueStore | undefined => {
  try {
    return open() ?? undefined;
  } catch {
    return undefined;
  }
};

export const browserStorage = (): KeyValueStore | undefined =>
  openStorage(() => window.localStorage);

const read = (storage: KeyValueStore, key: string): string | null => {
  try {
    return storage.getItem(key);
  } catch {
    return null;
  }
};

/** False when the write failed (full or blocked). */
const write = (storage: KeyValueStore, key: string, value: string): boolean => {
  try {
    storage.setItem(key, value);
    return true;
  } catch {
    return false;
  }
};

/** False when this storage refuses even a tiny write. */
export const probeStorage = (storage: KeyValueStore): boolean =>
  write(storage, PROBE_KEY, '1');

const parseJson = (raw: string): unknown => {
  try {
    return JSON.parse(raw);
  } catch {
    return undefined;
  }
};

/**
 * The saved doc, or the empty doc when none is saved. A saved doc this version cannot read is
 * copied to `UNREADABLE_KEY` first. `undefined` when that copy fails: the original is then the
 * only copy, so nothing may be written to `STORAGE_KEY` this session.
 */
export const loadUserDoc = (
  storage: KeyValueStore | undefined,
): UserDoc | undefined => {
  if (storage === undefined) return emptyUserDoc();
  const raw = read(storage, STORAGE_KEY);
  if (raw === null) return emptyUserDoc();
  const doc = decodeUserDoc(parseJson(raw));
  if (doc !== undefined) return doc;
  return write(storage, UNREADABLE_KEY, raw) ? emptyUserDoc() : undefined;
};

/** False when the doc was not saved: no storage, or the write failed (e.g. full quota). */
export const saveUserDoc = (
  storage: KeyValueStore | undefined,
  doc: UserDoc,
): boolean =>
  storage !== undefined && write(storage, STORAGE_KEY, JSON.stringify(doc));

/** Uid of the account the saved doc is synced with. Set while signed in, cleared on sign-out. */
export const SYNCED_UID_KEY = 'aiom.user.syncedUid';

export const loadSyncedUid = (
  storage: KeyValueStore | undefined,
): string | null => {
  const uid = storage === undefined ? null : read(storage, SYNCED_UID_KEY);
  return uid === '' ? null : uid;
};

export const saveSyncedUid = (
  storage: KeyValueStore | undefined,
  uid: string | null,
): void => {
  if (storage !== undefined) write(storage, SYNCED_UID_KEY, uid ?? '');
};
