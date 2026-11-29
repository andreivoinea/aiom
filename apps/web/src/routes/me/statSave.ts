import type { StatValue } from '@aiom/engine';
import { Result } from 'effect';
import {
  clearManual,
  editProfile,
  ifManualIs,
  MANUAL_CHANGED,
  readProfile,
  savedManual,
  setManual,
  statsOf,
  updateProfile,
} from '../../user/profile';
import type { UserStore } from '../../user/store';
import type { StatInput } from './statInput';

/** A change the user asked for: set or clear the manual value. */
export type StatChange = Exclude<StatInput, { kind: 'error' }>;

/**
 * The user's change, held back: the saved manual value changed elsewhere since their edit started.
 * `saved` is that value when the prompt opened, also when the export hides it: the prompt shows
 * it, and its buttons act on it.
 */
export interface Conflict {
  readonly kind: 'conflict';
  readonly mine: StatChange;
  readonly saved: StatValue | undefined;
}

/** How a save went: done, refused with the reason, or held back for the user to choose. */
export type SaveResult =
  | { readonly kind: 'done' }
  | { readonly kind: 'refused'; readonly message: string }
  | Conflict;

type User = Pick<UserStore, 'update' | 'current'>;

/** Stat `id`'s saved manual value in the latest doc, the one an update starts from. */
const savedValue = (user: User, id: string) =>
  savedManual(statsOf(readProfile(user.current().profile))?.[id]);

/** `change` to stat `id`, unless its saved manual value is no longer `expected`. */
const guarded = (
  id: string,
  change: StatChange,
  expected: StatValue | undefined,
) =>
  ifManualIs(
    id,
    expected,
    change.kind === 'set' ? setManual(id, change.value) : clearManual(id),
  );

/** Saves `change` to stat `id` unless its saved manual value is no longer `expected`. */
export const saveStat = (
  user: User,
  id: string,
  change: StatChange,
  expected: StatValue | undefined,
): SaveResult => {
  const refused = updateProfile(user, guarded(id, change, expected));
  if (refused === undefined) return { kind: 'done' };
  return refused === MANUAL_CHANGED
    ? { kind: 'conflict', mine: change, saved: savedValue(user, id) }
    : { kind: 'refused', message: refused };
};

/**
 * Settles `conflict`: Use mine (`mine`) or Keep saved (`saved`). Both act on the value the prompt
 * shows: when another device saved a newer one since, nothing changes and it asks again. Keep
 * saved asks again exactly when Use mine would, so not for a newer value that is the user's own.
 */
export const settleConflict = (
  user: User,
  id: string,
  conflict: Conflict,
  choice: 'mine' | 'saved',
): SaveResult => {
  if (choice === 'mine')
    return saveStat(user, id, conflict.mine, conflict.saved);
  // Keep saved writes nothing: Use mine's edit is only checked.
  const mine = editProfile(
    user.current(),
    guarded(id, conflict.mine, conflict.saved),
    new Date(),
  );
  return Result.isFailure(mine) && mine.failure === MANUAL_CHANGED
    ? { ...conflict, saved: savedValue(user, id) }
    : { kind: 'done' };
};

/**
 * The manual value a row's user last saw: the one in use at their latest press of its select or
 * Clear, or the one they saved since. A pick or a Clear is checked against it, so it replaces only
 * a value the user saw. Nothing forgets it: no event shows for sure that a press will not click (a
 * mouse held through a blur still clicks, and another pointer's or key's end says nothing about
 * it). An older value can only make the check ask.
 */
export interface Seen {
  /** A pointer (mouse, touch, pen) went down on the select or Clear; `inUse` is in use. */
  readonly pointerDown: (inUse: StatValue | undefined) => void;
  /** A key went down on it. A held key repeats, but the user saw the value at its first keydown. */
  readonly keyDown: (
    event: { readonly repeat: boolean },
    inUse: StatValue | undefined,
  ) => void;
  /** The user saved `value`, for example a draft saved as Clear is pressed (focus leaves). */
  readonly saved: (value: StatValue | undefined) => void;
  /** The value to check a pick or a Clear against: the one last seen, else `inUse`. */
  readonly value: (inUse: StatValue | undefined) => StatValue | undefined;
}

export const trackSeen = (): Seen => {
  let seen: { readonly value: StatValue | undefined } | undefined;
  const saw = (value: StatValue | undefined) => {
    seen = { value };
  };
  return {
    pointerDown: saw,
    keyDown: (event, inUse) => {
      if (!event.repeat) saw(inUse);
    },
    saved: saw,
    value: (inUse) => (seen === undefined ? inUse : seen.value),
  };
};
