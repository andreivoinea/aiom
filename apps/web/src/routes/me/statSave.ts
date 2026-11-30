import {
  type EffectiveStat,
  statDefinitions,
  type StatValue,
} from '@aiom/engine';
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

/** A row's value counts as seen once it has been on screen this long (D46). */
export const SEEN_AFTER_MS = 2000;

/**
 * A mounted row is on screen (D46) while it is not filtered out (`shown`), its category is `open`,
 * and the tab is visible. Every category starts closed.
 */
export const isOnScreen = (row: {
  readonly shown: boolean;
  readonly open: boolean;
  readonly tabVisible: boolean;
}): boolean => row.shown && row.open && row.tabVisible;

/**
 * A row's values (`rowValues`) in parts, by key: the effective stat, the valid manual value in use
 * or hidden by the export, and each unused value by where it is saved. Each part is seen or not on
 * its own, so an import that hides a manual value leaves that value as seen as it was. An unused
 * value's part is the value only: a save that just rewords why it is unused did not save it.
 */
export type RowParts = ReadonlyMap<string, string>;

export const rowParts = (
  stat: EffectiveStat,
  unused: readonly UnusedManual[],
): RowParts =>
  new Map([
    ['stat', JSON.stringify(stat)],
    ['manual', JSON.stringify(savedManual(stat) ?? null)],
    ...unused.map((note) => [`${note.field}.${note.key}`, note.saved] as const),
  ]);

/** Each stat's `rowParts` in `doc`, as its row shows them. */
const partsIn = (doc: UserDoc) => {
  const view = readProfile(doc.profile);
  const stats = statsOf(view);
  const unused = unusedManual(view);
  return (id: string) => rowParts(stats?.[id] ?? missing, unused.get(id) ?? []);
};

interface Part {
  readonly value: string;
  /** Seen in an earlier stretch on screen, or saved by this tab. */
  readonly seen: boolean;
  /** When its current stretch on screen began; `undefined` while off screen. */
  readonly since: number | undefined;
}

const seenAt = (part: Part, now: number) =>
  part.seen || (part.since !== undefined && now - part.since >= SEEN_AFTER_MS);

/**
 * Which values of each stat's row are seen (D46): on screen for `SEEN_AFTER_MS` in one stretch,
 * or saved by this tab. On screen: mounted, and `isOnScreen`. It lives outside the rows, so it
 * outlasts a remount; a reload starts with nothing seen.
 * No input is tracked, so no sequence of input events can skip the prompt. `now` is any
 * monotonic clock in ms.
 */
export interface SeenStats {
  /** Stat `id`'s row shows `parts` at `now`, on screen or not. A part that changed starts unseen. */
  readonly show: (
    id: string,
    parts: RowParts,
    onScreen: boolean,
    now: number,
  ) => void;
  /** Stat `id`'s row left the page at `now`. */
  readonly hide: (id: string, now: number) => void;
  /** This tab saved `saved` over `previous` (`UserStore.onUpdate`): each part it changed is seen. */
  readonly saved: (saved: UserDoc, previous: UserDoc) => void;
  /**
   * Sync took `doc` over `previous` (`UserStore.onReplace`): each part it changed is unseen, also
   * in a row that is not mounted, until its row shows it for `SEEN_AFTER_MS`.
   */
  readonly synced: (doc: UserDoc, previous: UserDoc) => void;
  /** True when every one of `parts` of stat `id`'s row is seen at `now`. */
  readonly seen: (id: string, parts: RowParts, now: number) => boolean;
}

export const createSeenStats = (): SeenStats => {
  const rows = new Map<string, ReadonlyMap<string, Part>>();
  const show: SeenStats['show'] = (id, parts, onScreen, now) => {
    const before = rows.get(id);
    const next = new Map<string, Part>();
    for (const [key, value] of parts) {
      const part = before?.get(key);
      if (part?.value !== value)
        next.set(key, {
          value,
          seen: false,
          since: onScreen ? now : undefined,
        });
      else if (onScreen) next.set(key, { ...part, since: part.since ?? now });
      else next.set(key, { value, seen: seenAt(part, now), since: undefined });
    }
    rows.set(id, next);
  };
  /** Each part `doc` changed from `previous`, with its new value: `seen` or not. */
  const mark = (doc: UserDoc, previous: UserDoc, seen: boolean) => {
    const before = partsIn(previous);
    const after = partsIn(doc);
    for (const { id } of statDefinitions) {
      const was = before(id);
      const changed = [...after(id)].filter(
        ([key, value]) => was.get(key) !== value,
      );
      if (changed.length === 0) continue;
      const row = new Map(rows.get(id));
      for (const [key, value] of changed)
        row.set(key, { value, seen, since: undefined });
      rows.set(id, row);
    }
  };
  return {
    show,
    hide: (id, now) => {
      const row = rows.get(id);
      if (row === undefined) return;
      show(
        id,
        new Map([...row].map(([key, { value }]) => [key, value])),
        false,
        now,
      );
    },
    saved: (saved, previous) => {
      mark(saved, previous, true);
    },
    synced: (doc, previous) => {
      mark(doc, previous, false);
    },
    seen: (id, parts, now) => {
      const row = rows.get(id);
      return [...parts].every(([key, value]) => {
        const part = row?.get(key);
        return part?.value === value && seenAt(part, now);
      });
    },
  };
};

/**
 * Clear or a pick, on the manual value the row shows (`shown`): saved unless the latest doc no
 * longer has it (`saveStat`). While the row's values are not `seen`, it asks first and saves
 * nothing: the user may have aimed at the value before.
 */
export const saveShown = (
  user: User,
  id: string,
  change: StatChange,
  shown: StatValue | undefined,
  seen: boolean,
): SaveResult =>
  seen
    ? saveStat(user, id, change, shown)
    : { kind: 'conflict', mine: change, saved: savedValue(user, id) };

/** The manual value in use when a typed draft started, and whether the row was seen then. */
export interface DraftBase {
  readonly value: StatValue | undefined;
  readonly seen: boolean;
}

/**
 * A typed draft's commit, on the value in use when it started (`base`; without one, the value the
 * row shows): saved unless the latest doc no longer has it. Like Clear (`saveShown`), it asks first
 * while the row's values are not `seen`, and also when they weren't seen as the draft started:
 * sync may have changed the value just before the first keystroke, which then took the newer value
 * as its base, and typing can outlast the 2 s (D46).
 */
export const saveDraft = (
  user: User,
  id: string,
  change: StatChange,
  base: DraftBase | undefined,
  shown: StatValue | undefined,
  seen: boolean,
): SaveResult =>
  saveShown(
    user,
    id,
    change,
    base === undefined ? shown : base.value,
    seen && (base === undefined || base.seen),
  );

/**
 * A note's Clear, on the note and the row values (`rowValues`) shown: cleared unless the latest
 * doc no longer has those. Like `saveShown`, it asks first while the row's values are not `seen`.
 */
export const clearNote = (
  user: User,
  id: string,
  note: UnusedManual,
  values: string,
  seen: boolean,
): SaveResult => {
  const held: NoteConflict = {
    kind: 'conflict',
    mine: { kind: 'clear' },
    note,
    values,
  };
  return seen ? settleNote(user, id, held, true) : held;
};

/**
 * Use mine and Keep saved answer only a press that began this long after the prompt appeared: new,
 * replacing another or asking again. A press can put a prompt up, and the second click of a
 * double-click can land on one the first put up (D46).
 */
export const REASKED_PAUSE_MS = 500;

/**
 * Use mine or Keep saved (`settleConflict`), pressed at `pressed` on a prompt that appeared at
 * `shown` (`undefined`: no pause). Less than `REASKED_PAUSE_MS` after that it does nothing and
 * returns `undefined`.
 */
export const answer = (
  user: User,
  id: string,
  held: Conflict,
  choice: 'mine' | 'saved',
  shown: number | undefined,
  pressed: number,
): SaveResult | undefined =>
  shown !== undefined && pressed - shown < REASKED_PAUSE_MS
    ? undefined
    : settleConflict(user, id, held, choice);
