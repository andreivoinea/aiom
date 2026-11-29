import { Result, Schema } from 'effect';
import { decodeUserDoc, emptyUserDoc, UserDoc } from './userDoc';

/** The part of `Storage` this module uses. Every call may throw (blocked storage, full quota). */
export type KeyValueStore = Pick<Storage, 'getItem' | 'setItem'>;

export const STORAGE_KEY = 'aiom.user';
/** Where an unreadable saved doc goes, so starting fresh never overwrites it. */
export const UNREADABLE_KEY = 'aiom.user.unreadable';

/** A sentinel written once at startup, to learn whether this storage takes writes at all. */
export const PROBE_KEY = 'aiom.probe';

/**
 * `undefined` when the browser blocks storage: opening it throws, or it is `null` (Firefox with
 * storage disabled). The app then keeps data in memory only. `S`, when a caller needs more of
 * `Storage`, is given, not inferred: from an `open` that throws it would be `never`.
 */
export const openStorage = <S extends KeyValueStore = KeyValueStore>(
  open: () => NoInfer<S> | null,
): S | undefined => {
  try {
    return open() ?? undefined;
  } catch {
    return undefined;
  }
};

export const browserStorage = (): Storage | undefined =>
  openStorage<Storage>(() => window.localStorage);

const read = (
  storage: Pick<Storage, 'getItem'>,
  key: string,
): string | null => {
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
 * The saved doc and the account it belongs to, under one key: one write saves both, so the doc
 * and its owner never disagree.
 */
const LocalRecord = Schema.Struct({
  /** The account the doc belongs to: `null` until it is first synced. Kept on sign-out. */
  owner: Schema.NullOr(Schema.String),
  /** The doc is the version its owner's account holds, so replacing it loses nothing. */
  synced: Schema.Boolean,
  /**
   * The doc lost to a newer doc of its owner's account, but its backup failed, so it was not
   * replaced yet. Until it is, sync only pulls: a later edit's date must not let it win.
   */
  behind: Schema.optionalKey(Schema.Boolean),
  doc: UserDoc,
});
export type LocalRecord = typeof LocalRecord.Type;

export const emptyRecord = (): LocalRecord => ({
  owner: null,
  synced: false,
  doc: emptyUserDoc(),
});

/** A record, or a bare doc saved before records existed (never synced). */
const decodeRecord = (input: unknown): LocalRecord | undefined => {
  const record = Result.getOrUndefined(
    Schema.decodeUnknownResult(LocalRecord)(input),
  );
  if (record !== undefined) return record;
  const doc = decodeUserDoc(input);
  return doc === undefined ? undefined : { owner: null, synced: false, doc };
};

/** True when `raw`, a value saved under `STORAGE_KEY`, is a record this version reads. */
export const canRead = (raw: string): boolean =>
  decodeRecord(parseJson(raw)) !== undefined;

/**
 * The saved record, or the empty one when none is saved. A saved value this version cannot read
 * is copied to `UNREADABLE_KEY` first. `undefined` when that copy fails, or when `UNREADABLE_KEY`
 * already holds a different value (it may be that value's only copy): both are then left as they
 * are, and nothing may be written to `STORAGE_KEY` this session.
 */
export const loadLocal = (
  storage: KeyValueStore | undefined,
): LocalRecord | undefined => {
  if (storage === undefined) return emptyRecord();
  const raw = read(storage, STORAGE_KEY);
  if (raw === null) return emptyRecord();
  const record = decodeRecord(parseJson(raw));
  if (record !== undefined) return record;
  const copy = read(storage, UNREADABLE_KEY);
  if (copy === raw) return emptyRecord();
  return copy === null && write(storage, UNREADABLE_KEY, raw)
    ? emptyRecord()
    : undefined;
};

/** False when nothing was saved: no storage, or the write failed (e.g. full quota). */
export const saveLocal = (
  storage: KeyValueStore | undefined,
  record: LocalRecord,
): boolean =>
  storage !== undefined && write(storage, STORAGE_KEY, JSON.stringify(record));

/**
 * Saves `record` over the value under `STORAGE_KEY`, only while that is still `expected` and
 * this version cannot read it. False otherwise, or when the write failed.
 */
export const saveOverUnreadable = (
  storage: KeyValueStore,
  expected: string,
  record: LocalRecord,
): boolean =>
  read(storage, STORAGE_KEY) === expected &&
  !canRead(expected) &&
  saveLocal(storage, record);

/**
 * Removes the copy under `UNREADABLE_KEY`, only while it is still `expected`. False otherwise,
 * or when the removal failed.
 */
export const discardUnreadable = (
  storage: Pick<Storage, 'getItem' | 'removeItem'>,
  expected: string,
): boolean => {
  if (read(storage, UNREADABLE_KEY) !== expected) return false;
  try {
    storage.removeItem(UNREADABLE_KEY);
    return true;
  } catch {
    return false;
  }
};

/**
 * The local docs sync replaced, newest first, so a later replacement never pushes out the only
 * copy of earlier data.
 */
export const REPLACED_KEY = 'aiom.user.replaced';
export const MAX_BACKUPS = 5;

/** Why sync replaced a local doc. `unknown`: the one backup a version before the list kept. */
export type ReplaceReason =
  /** A never-synced doc met an account that has data. */
  | 'first-sign-in'
  /** The doc belonged to another account. */
  | 'other-account'
  /** The account's doc was newer (or tied). */
  | 'newer-remote'
  | 'unknown';

/** Entries are kept as they are: a newer version may add fields. */
const Backups = Schema.Array(Schema.Unknown);
/** What versions before the list kept under `REPLACED_KEY`: one backup, no reason. */
const SingleBackup = Schema.Struct({
  owner: Schema.NullOr(Schema.String),
  doc: Schema.Unknown,
  replacedAt: Schema.String,
});

/** `undefined` when the saved value is not a list: it must not be written over. */
const readBackups = (
  storage: KeyValueStore,
): readonly unknown[] | undefined => {
  const raw = read(storage, REPLACED_KEY);
  if (raw === null) return [];
  return Result.getOrUndefined(
    Schema.decodeUnknownResult(Backups)(parseJson(raw)),
  );
};

/** Turns the one backup a version before the list kept into a list of one. Run at startup. */
export const upgradeBackups = (storage: KeyValueStore): void => {
  const raw = read(storage, REPLACED_KEY);
  if (raw === null) return;
  const single = Result.getOrUndefined(
    Schema.decodeUnknownResult(SingleBackup)(parseJson(raw)),
  );
  if (single !== undefined)
    write(
      storage,
      REPLACED_KEY,
      JSON.stringify([{ ...single, reason: 'unknown' }]),
    );
};

/** Adds `record` as the newest backup. False when that failed: the doc must then not be replaced. */
export const backupLocal = (
  storage: KeyValueStore,
  record: LocalRecord,
  reason: ReplaceReason,
  at: Date,
): boolean => {
  const kept = readBackups(storage);
  if (kept === undefined) return false;
  const entry = {
    owner: record.owner,
    replacedAt: at.toISOString(),
    reason,
    doc: record.doc,
  };
  return write(
    storage,
    REPLACED_KEY,
    JSON.stringify([entry, ...kept].slice(0, MAX_BACKUPS)),
  );
};

/**
 * The text saved for the user under each key, as it is; `null` when nothing is: the doc, the copy
 * of an unreadable one, and the backups.
 */
export type SavedValues = Readonly<
  Record<
    typeof STORAGE_KEY | typeof UNREADABLE_KEY | typeof REPLACED_KEY,
    string | null
  >
>;

/** All `null` without storage, or when it throws. */
export const readSaved = (storage: KeyValueStore | undefined): SavedValues => {
  const value = (key: string) =>
    storage === undefined ? null : read(storage, key);
  return {
    [STORAGE_KEY]: value(STORAGE_KEY),
    [UNREADABLE_KEY]: value(UNREADABLE_KEY),
    [REPLACED_KEY]: value(REPLACED_KEY),
  };
};

/**
 * Set while this browser is signed in, apart from the doc's owner: a reload restores the session
 * even when sync never finished. Cleared on sign-out.
 */
export const SIGNED_IN_KEY = 'aiom.signedIn';

export const loadSignedIn = (storage: KeyValueStore | undefined): boolean =>
  storage !== undefined && read(storage, SIGNED_IN_KEY) === '1';

export const saveSignedIn = (
  storage: KeyValueStore | undefined,
  signedIn: boolean,
): void => {
  if (storage !== undefined) write(storage, SIGNED_IN_KEY, signedIn ? '1' : '');
};
