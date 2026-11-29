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

/** What holds a press: a key, or the pointer (mouse, touch, pen) with this `pointerId`. */
export type PressBy = 'key' | number;

/**
 * A press of a button or a pick in a select, checked against the value in use when it started.
 * A key and pointers can hold it at once: it keeps its first start until none of them holds it.
 */
export interface Press {
  /** `by` holds the press (pointerdown, or its first keydown); a new press starts from `inUse`. */
  readonly start: (inUse: StatValue | undefined, by?: PressBy) => void;
  /**
   * It ended with no click or change (dragged off, a picker dismissed, Tab): forgets it. With
   * `by`, only the hold of `by`: a pointer held down while focus leaves can still click.
   */
  readonly abandon: (by?: PressBy) => void;
  /** A draft saved while it is held is the user's own value: the press now starts from it. */
  readonly saved: (value: StatValue | undefined) => void;
  /** Ends the press: the value it started from, or `inUse` without one. */
  readonly end: (inUse: StatValue | undefined) => StatValue | undefined;
}

export const trackPress = (): Press => {
  const holders = new Set<PressBy>();
  let started: StatValue | undefined;
  return {
    start: (inUse, by = 'key') => {
      // Holding it again, `by` let go unseen: alone, it starts a new press.
      holders.delete(by);
      if (holders.size === 0) started = inUse;
      holders.add(by);
    },
    abandon: (by) => {
      if (by === undefined) holders.clear();
      else holders.delete(by);
    },
    saved: (value) => {
      if (holders.size > 0) started = value;
    },
    end: (inUse) => {
      const value = holders.size === 0 ? inUse : started;
      holders.clear();
      return value;
    },
  };
};

/**
 * Until `signal` aborts (`element` goes away), forgets a pointer's hold on `press` when no click on
 * `element` follows: that pointer is released off it, or cancelled. Other pointers leave it alone.
 */
export const watchRelease = (
  element: EventTarget,
  press: Press,
  signal: AbortSignal,
) => {
  document.addEventListener(
    'pointerup',
    (event) => {
      if (!event.composedPath().includes(element))
        press.abandon(event.pointerId);
    },
    { signal },
  );
  document.addEventListener(
    'pointercancel',
    (event) => {
      press.abandon(event.pointerId);
    },
    { signal },
  );
};
