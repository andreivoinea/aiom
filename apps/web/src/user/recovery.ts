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
import type { UserStore } from './store';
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

export const problemsIn = ({ saved, doc }: SavedData): Problems => {
  const raw = saved[STORAGE_KEY];
  return {
    profile: readProfile(doc.profile).kind === 'invalid',
    unreadable:
      (raw !== null && !canRead(raw)) || saved[UNREADABLE_KEY] !== null,
  };
};

/**
 * `data` as a file to download: the saved values exactly as saved, and the doc this tab uses.
 * Lossless (`toLossless`): a doc from Firestore can hold values JSON alone would change.
 */
export const recoveryFile = (
  data: SavedData,
  at: Date,
): { readonly name: string; readonly text: string } => ({
  name: `aiom-saved-data-${at.toISOString().slice(0, 10)}.json`,
  text: JSON.stringify(
    toLossless({
      downloadedAt: at.toISOString(),
      doc: data.doc,
      saved: data.saved,
    }),
    null,
    2,
  ),
});
