import { readProfile } from './profile';
import {
  canRead,
  discardUnreadable,
  type KeyValueStore,
  readSaved,
  type SavedValues,
  STORAGE_KEY,
  UNREADABLE_KEY,
} from './storage';
import type { UserStore } from './store';
import type { UserDoc } from './userDoc';

/** Storage a reset can delete from. */
export type RecoveryStorage = KeyValueStore & Pick<Storage, 'removeItem'>;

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

/** The data a reset deletes; each `undefined` when there is none. */
interface Unusable {
  /** The saved doc's text, when this version cannot read it. */
  readonly doc: string | undefined;
  /** The copy of an unreadable doc that was set aside. */
  readonly copy: string | undefined;
  /** The doc's profile, when this version cannot read it. */
  readonly profile: { readonly value: unknown } | undefined;
}

const unusableIn = ({ saved, doc }: SavedData): Unusable => {
  const raw = saved[STORAGE_KEY];
  return {
    doc: raw !== null && !canRead(raw) ? raw : undefined,
    copy: saved[UNREADABLE_KEY] ?? undefined,
    profile:
      readProfile(doc.profile).kind === 'invalid'
        ? { value: doc.profile }
        : undefined,
  };
};

/** What in `data` this version cannot use. A reset deletes it. */
export interface Problems {
  /** The doc's profile cannot be read, so the user's stats cannot be changed. */
  readonly profile: boolean;
  /** A saved doc this version cannot read, or a copy of one, is in this browser. */
  readonly unreadable: boolean;
}

export const problemsIn = (data: SavedData): Problems => {
  const unusable = unusableIn(data);
  return {
    profile: unusable.profile !== undefined,
    unreadable: unusable.doc !== undefined || unusable.copy !== undefined,
  };
};

/** `data` as a file to download: the saved values exactly as saved, and the doc this tab uses. */
export const recoveryFile = (
  data: SavedData,
  at: Date,
): { readonly name: string; readonly text: string } => ({
  name: `aiom-saved-data-${at.toISOString().slice(0, 10)}.json`,
  text: JSON.stringify(
    { downloadedAt: at.toISOString(), doc: data.doc, saved: data.saved },
    null,
    2,
  ),
});

export const SAVED_DATA_CHANGED =
  'The data AIOM cannot use changed since you downloaded it or chose to delete it, so nothing was deleted. Download it again, then reset.';
export const RESET_FAILED =
  'This browser refused the change, so not all of the data was deleted. What is left still shows here.';

/** True when each item `now` has is the one `basis` has: it is in the download. */
const unchanged = (now: Unusable, basis: Unusable) =>
  (now.doc === undefined || now.doc === basis.doc) &&
  (now.copy === undefined || now.copy === basis.copy) &&
  (now.profile === undefined ||
    (basis.profile !== undefined && now.profile.value === basis.profile.value));

/**
 * Deletes the data this version cannot use: the saved doc it cannot read (this session's doc is
 * saved over it), the copy set aside, and a profile it cannot read (set to `null`: an edit, which
 * syncs like any other). Each must still be as in `basis`, what the user downloaded or chose to
 * delete without a copy; otherwise nothing is deleted. Returns why, when it did not delete it all.
 */
export const resetUnusable = (
  user: Pick<UserStore, 'current' | 'update' | 'saveOverUnreadable'>,
  storage: RecoveryStorage | undefined,
  basis: SavedData,
): string | undefined => {
  const now = unusableIn(savedData(user, storage));
  if (!unchanged(now, unusableIn(basis))) return SAVED_DATA_CHANGED;
  if (now.doc !== undefined && !user.saveOverUnreadable(now.doc))
    return RESET_FAILED;
  if (
    now.copy !== undefined &&
    (storage === undefined || !discardUnreadable(storage, now.copy))
  )
    return RESET_FAILED;
  const profile = now.profile;
  if (profile !== undefined)
    user.update((doc) =>
      doc.profile === profile.value ? { ...doc, profile: null } : doc,
    );
  return undefined;
};
