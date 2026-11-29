import type { EffectiveStat, StatValue } from '@aiom/engine';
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
  type UnusedManual,
  unusedManual,
  updateProfile,
} from '../../user/profile';
import type { UserStore } from '../../user/store';
import type { UserDoc } from '../../user/userDoc';
import { formatStat, type StatInput } from './statInput';

/** A change the user asked for: set or clear the manual value. */
export type StatChange = Exclude<StatInput, { kind: 'error' }>;

/**
 * The user's change, held back: the saved manual value changed elsewhere since their edit started.
 * `saved` is that value when the prompt opened, also when the export hides it: the prompt shows
 * it, and its buttons act on it.
 */
export interface StatConflict {
  readonly kind: 'conflict';
  readonly mine: StatChange;
  readonly saved: StatValue | undefined;
}

/**
 * A note's Clear, held back: `note` is the unused value the prompt shows, and `values` the row's
 * values then (`rowValues`). Its buttons act only while those are unchanged.
 */
export interface NoteConflict {
  readonly kind: 'conflict';
  readonly mine: { readonly kind: 'clear' };
  readonly note: UnusedManual;
  readonly values: string;
}

export type Conflict = StatConflict | NoteConflict;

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

/** Saved manual values of stat `id` that are not used, and why: the notes its row shows. */
export const notesOf = (
  id: string,
  stat: EffectiveStat,
  unused: readonly UnusedManual[],
): readonly UnusedManual[] =>
  stat.source === 'export' && stat.shadowed !== undefined
    ? [
        {
          saved: formatStat(stat.shadowed),
          reason: 'the export has this stat',
          field: 'manual',
          key: id,
        },
        ...unused,
      ]
    : unused;

/** What Clear, a pick or a note's Clear on a row acts on, as one text: equal while none changed. */
export const rowValues = (
  stat: EffectiveStat,
  unused: readonly UnusedManual[],
): string => JSON.stringify([stat, unused]);

const missing: EffectiveStat = { source: 'missing' };

/**
 * Clears the value `held.note` names (`write`), or only checks it. When the row's values changed
 * since the prompt opened, nothing changes and it asks again with the newer ones; when that note
 * is gone, there is nothing to clear.
 */
const settleNote = (
  user: User,
  id: string,
  held: NoteConflict,
  write: boolean,
): SaveResult => {
  const view = readProfile(user.current().profile);
  const stat = statsOf(view)?.[id] ?? missing;
  const unused = unusedManual(view).get(id) ?? [];
  const note = notesOf(id, stat, unused).find(
    ({ field, key }) => field === held.note.field && key === held.note.key,
  );
  if (note === undefined) return { kind: 'done' };
  const values = rowValues(stat, unused);
  if (values !== held.values) return { ...held, note, values };
  if (!write) return { kind: 'done' };
  const refused = updateProfile(user, clearManual(note.key, note.field));
  return refused === undefined
    ? { kind: 'done' }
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
  if ('note' in conflict)
    return settleNote(user, id, conflict, choice === 'mine');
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

/** A value sync brings in counts as seen once it has been on screen this long (D46). */
export const SEEN_AFTER_MS = 2000;

/**
 * When a row's saved values last changed by sync: any change but one to a doc this tab saved
 * (`UserStore.onUpdate`). Clear, a pick or a note's Clear less than `SEEN_AFTER_MS` after it asks
 * first. No input is tracked, so no sequence of input events can skip the prompt.
 */
export interface SyncWatch {
  /** The row's values changed; `now` is when it shows them. */
  readonly changed: (now: number) => void;
  /** True while the latest change by sync is less than `SEEN_AFTER_MS` before `now`. */
  readonly recent: (now: number) => boolean;
  /** Stops listening to this tab's saves. */
  readonly stop: () => void;
}

export const watchSync = (
  user: Pick<UserStore, 'current' | 'onUpdate'>,
): SyncWatch => {
  let own: UserDoc | undefined;
  let syncedAt = Number.NEGATIVE_INFINITY;
  return {
    changed: (now) => {
      if (user.current() !== own) syncedAt = now;
    },
    recent: (now) => now - syncedAt < SEEN_AFTER_MS,
    stop: user.onUpdate(() => {
      own = user.current();
    }),
  };
};

/**
 * Clear or a pick at `now`, on the manual value the row shows (`shown`): saved unless the latest
 * doc no longer has it (`saveStat`). Less than `SEEN_AFTER_MS` after a sync changed the row, it
 * asks first and saves nothing: the user may have aimed at the value before.
 */
export const saveShown = (
  user: User,
  id: string,
  change: StatChange,
  shown: StatValue | undefined,
  sync: SyncWatch,
  now: number,
): SaveResult =>
  sync.recent(now)
    ? { kind: 'conflict', mine: change, saved: savedValue(user, id) }
    : saveStat(user, id, change, shown);

/**
 * A note's Clear at `now`, on the note and the row values (`rowValues`) shown: cleared unless the
 * latest doc no longer has those. Like `saveShown`, it asks first less than `SEEN_AFTER_MS` after
 * a sync changed the row.
 */
export const clearNote = (
  user: User,
  id: string,
  note: UnusedManual,
  values: string,
  sync: SyncWatch,
  now: number,
): SaveResult => {
  const held: NoteConflict = {
    kind: 'conflict',
    mine: { kind: 'clear' },
    note,
    values,
  };
  return sync.recent(now) ? held : settleNote(user, id, held, true);
};
