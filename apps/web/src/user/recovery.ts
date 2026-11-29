import { toLossless } from './lossless';
import { readProfile } from './profile';
import {
  canRead,
  type KeyValueStore,
  readSaved,
  type SavedValues,
  STORAGE_KEY,
  UNREADABLE_KEY,
} from './storage';
import type { SaveState, UserStore } from './store';
import type { UserDoc } from './userDoc';

/** What AIOM holds for the user at one moment: what a download contains. */
export interface SavedData {
  /** As saved in this browser. */
  readonly saved: SavedValues;
  /** The doc this tab uses. Not saved while storage is blocked or `kept`, or after a failed write. */
  readonly doc: UserDoc;
}

export const savedData = (
  user: Pick<UserStore, 'current'>,
  storage: KeyValueStore | undefined,
): SavedData => ({ saved: readSaved(storage), doc: user.current() });

/** What in `data` this version cannot use. */
export interface Problems {
  /** The doc's profile cannot be read, so the user's stats cannot be changed. */
  readonly profile: boolean;
  /** A saved doc this version cannot read, or a copy of one, is in this browser. */
  readonly unreadable: boolean;
}

/** True while the doc saved under `STORAGE_KEY` is one this version cannot read. */
const storedUnreadable = (saved: SavedValues): boolean => {
  const raw = saved[STORAGE_KEY];
  return raw !== null && !canRead(raw);
};

export const problemsIn = ({ saved, doc }: SavedData): Problems => ({
  profile: readProfile(doc.profile).kind === 'invalid',
  unreadable: storedUnreadable(saved) || saved[UNREADABLE_KEY] !== null,
});

/**
 * What the recovery section advises.
 * - `locked`: the stats cannot change, this tab is `kept`, or the doc saved here is unreadable.
 *   `loadLocal` copies an unreadable doc aside but leaves it saved until this version saves over
 *   it, so a reload may still bring a newer AIOM that reads it. Starting over takes steps.
 * - `copy`: only a copy set aside is left, and the doc saved since is readable: nothing reads the
 *   copy back, so there is nothing to reload or clear.
 * - `unsaved`: this version uses everything, but this tab cannot save: a download keeps its changes.
 * - `none`: nothing to recover.
 */
export type RecoveryCase = 'locked' | 'copy' | 'unsaved' | 'none';

export const recoveryCase = (
  data: SavedData,
  saving: SaveState,
): RecoveryCase => {
  const problems = problemsIn(data);
  if (problems.profile || saving === 'kept' || storedUnreadable(data.saved))
    return 'locked';
  if (problems.unreadable) return 'copy';
  return saving === 'saved' ? 'none' : 'unsaved';
};

/** A download. `complete` is false when only the saved values are in it, not the doc. */
export interface RecoveryFile {
  readonly name: string;
  readonly text: string;
  readonly complete: boolean;
}

/**
 * `data` as a file to download: the saved values exactly as saved, and the doc this tab uses.
 * Lossless (`toLossless`): a doc from Firestore can hold values JSON alone would change.
 */
export const recoveryFile = (data: SavedData, at: Date): RecoveryFile => {
  const downloadedAt = at.toISOString();
  const name = `aiom-saved-data-${downloadedAt.slice(0, 10)}.json`;
  const write = (value: object) => JSON.stringify(toLossless(value), null, 2);
  try {
    const text = write({ downloadedAt, doc: data.doc, saved: data.saved });
    return { name, text, complete: true };
  } catch {
    // E.g. a doc nested too deep for the stack (`RangeError`). The saved values are only strings.
    return {
      name,
      text: write({ downloadedAt, saved: data.saved }),
      complete: false,
    };
  }
};
