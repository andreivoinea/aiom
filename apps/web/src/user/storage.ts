import { decodeUserDoc, emptyUserDoc, type UserDoc } from './userDoc';

/** The part of `Storage` this module uses. Every call may throw (blocked storage, full quota). */
export type KeyValueStore = Pick<Storage, 'getItem' | 'setItem'>;

export const STORAGE_KEY = 'aiom.user';
/** Where an unreadable saved doc goes, so starting fresh never overwrites it. */
export const UNREADABLE_KEY = 'aiom.user.unreadable';

/** `undefined` when the browser blocks storage; the app then keeps data in memory only. */
export const browserStorage = (): KeyValueStore | undefined => {
  try {
    return window.localStorage;
  } catch {
    return undefined;
  }
};

const read = (storage: KeyValueStore, key: string): string | null => {
  try {
    return storage.getItem(key);
  } catch {
    return null;
  }
};

const write = (storage: KeyValueStore, key: string, value: string): void => {
  try {
    storage.setItem(key, value);
  } catch {
    // Full or blocked: the in-memory doc stays current for this session.
  }
};

const parseJson = (raw: string): unknown => {
  try {
    return JSON.parse(raw);
  } catch {
    return undefined;
  }
};

export const loadUserDoc = (storage: KeyValueStore | undefined): UserDoc => {
  if (storage === undefined) return emptyUserDoc();
  const raw = read(storage, STORAGE_KEY);
  if (raw === null) return emptyUserDoc();
  const doc = decodeUserDoc(parseJson(raw));
  if (doc !== undefined) return doc;
  write(storage, UNREADABLE_KEY, raw);
  return emptyUserDoc();
};

export const saveUserDoc = (
  storage: KeyValueStore | undefined,
  doc: UserDoc,
): void => {
  if (storage !== undefined) write(storage, STORAGE_KEY, JSON.stringify(doc));
};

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
