import type { StatValue } from '@aiom/engine';
import {
  clearManual,
  ifManualIs,
  MANUAL_CHANGED,
  setManual,
  updateProfile,
} from '../../user/profile';
import type { UserStore } from '../../user/store';
import type { StatInput } from './statInput';

/** A change the user asked for: set or clear the manual value. */
export type StatChange = Exclude<StatInput, { kind: 'error' }>;

/** The user's change, held back: the value in use changed elsewhere since their edit started. */
export interface Conflict {
  readonly kind: 'conflict';
  readonly mine: StatChange;
}

/** How a save went: done, refused with the reason, or held back for the user to choose. */
export type SaveResult =
  | { readonly kind: 'done' }
  | { readonly kind: 'refused'; readonly message: string }
  | Conflict;

/** Saves `change` to stat `id` unless its manual value in use is no longer `expected`. */
export const saveStat = (
  user: Pick<UserStore, 'update'>,
  id: string,
  change: StatChange,
  expected: StatValue | undefined,
): SaveResult => {
  const refused = updateProfile(
    user,
    ifManualIs(
      id,
      expected,
      change.kind === 'set' ? setManual(id, change.value) : clearManual(id),
    ),
  );
  if (refused === undefined) return { kind: 'done' };
  return refused === MANUAL_CHANGED
    ? { kind: 'conflict', mine: change }
    : { kind: 'refused', message: refused };
};

/** A press of a button or a pick in a select, checked against the value in use when it started. */
export interface Press {
  /** The press starts (pointerdown, or its first keydown) from `inUse`, the value in use now. */
  readonly start: (inUse: StatValue | undefined) => void;
  /** A draft saved while the press is held is the user's own value: the press now starts from it. */
  readonly saved: (value: StatValue | undefined) => void;
  /** Ends the press: the value it started from, or `inUse` without one. */
  readonly end: (inUse: StatValue | undefined) => StatValue | undefined;
}

export const trackPress = (): Press => {
  let started: { readonly value: StatValue | undefined } | undefined;
  return {
    start: (inUse) => {
      started = { value: inUse };
    },
    saved: (value) => {
      if (started !== undefined) started = { value };
    },
    end: (inUse) => {
      const value = started === undefined ? inUse : started.value;
      started = undefined;
      return value;
    },
  };
};
