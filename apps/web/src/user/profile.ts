import {
  applyImport,
  type ArrayView,
  arrayViews,
  checkActiveBuffs,
  clearEdit,
  clearStoredValue,
  type EditableArray,
  decodeProfile,
  type EditError,
  editKey,
  type EffectiveStat,
  effectiveStats,
  type EntryView,
  emptyProfile,
  type ExportStats,
  isNewerProfile,
  loadProfile,
  type LoadedProfile,
  type ParsedExport,
  parseExport,
  permanentBuffs,
  type Profile,
  setEdit,
  setManualStat,
  statDefinitions,
  type StatValue,
  type StoredExport,
  type StoredStatField,
  tickedBuffs,
  timedBuffs,
} from '@aiom/engine';
import { Effect, Result } from 'effect';
import type { UserStore } from './store';
import {
  hasNewerData,
  isNewerDoc,
  isPlainObject,
  type UserDoc,
} from './userDoc';

/** The doc's `profile` as this version reads it. */
export type ProfileView =
  /** No stats yet: the doc's `profile` is `null`. */
  | { readonly kind: 'empty' }
  /** Also a newer AIOM's profile, read with this version's fields: it is not changed (`editProfile`). */
  | { readonly kind: 'loaded'; readonly loaded: LoadedProfile }
  /** Damaged, or a newer AIOM's profile without fields this version needs: never written over. */
  | { readonly kind: 'invalid'; readonly message: string };

export const readProfile = (profile: unknown): ProfileView => {
  if (profile === null) return { kind: 'empty' };
  const result = Effect.runSync(Effect.result(decodeProfile(profile)));
  return Result.isSuccess(result)
    ? { kind: 'loaded', loaded: result.success }
    : { kind: 'invalid', message: result.failure.message };
};

/** Newer data this version cannot read (D42): never taken in over data it can. */
export const isUnreadableNewer = (doc: UserDoc): boolean =>
  hasNewerData(doc) && readProfile(doc.profile).kind === 'invalid';

const noStats = loadProfile(emptyProfile(new Date(0)));

/** Every known stat's effective value and source; `undefined` while the profile is invalid. */
export const statsOf = (
  view: ProfileView,
): Readonly<Record<string, EffectiveStat>> | undefined => {
  if (view.kind === 'invalid') return undefined;
  return effectiveStats(view.kind === 'loaded' ? view.loaded : noStats);
};

/**
 * The export's stats (edits applied) with the manual values the export lacks: what the stat graph
 * explains. Empty while the profile is invalid.
 */
export const statsInUse = (view: ProfileView): ExportStats => {
  const exported = view.kind === 'loaded' ? view.loaded.export?.stats : {};
  const manual = Object.entries(statsOf(view) ?? {}).flatMap(([id, stat]) =>
    stat.source === 'manual' ? [[id, stat.value] as const] : [],
  );
  return { ...exported, ...Object.fromEntries(manual) };
};

/** A saved manual value the engine does not use: wrong kind, out of range, or quarantined. */
export interface UnusedManual {
  /** The value as saved, as JSON text. */
  readonly saved: string;
  /** Why it is not used: the engine's messages. */
  readonly reason: string;
  /** Where it is saved, and under which key: pass both to `clearManual` to remove only it. */
  readonly field: StoredStatField;
  /** The stat id, or `<id>~<n>` for another quarantined text of that stat (`decodeProfile`). */
  readonly key: string;
}

/** Saved manual values the engine does not use, by stat id. `clearManual` removes them. */
export const unusedManual = (
  view: ProfileView,
): ReadonlyMap<string, readonly UnusedManual[]> => {
  const unused = new Map<string, readonly UnusedManual[]>();
  if (view.kind !== 'loaded') return unused;
  const { stored, issues } = view.loaded;
  const reasons = Map.groupBy(issues, ({ path }) => path);
  const add = (key: string, saved: string, field: StoredStatField) => {
    const found = reasons.get(`${field}.${key}`);
    if (found === undefined) return;
    const id = key.replace(/~\d+$/u, '');
    const reason = found.map(({ message }) => message).join('; ');
    unused.set(id, [...(unused.get(id) ?? []), { saved, reason, field, key }]);
  };
  for (const [key, value] of Object.entries(stored.manual))
    add(key, JSON.stringify(value), 'manual');
  for (const [key, text] of Object.entries(stored.quarantinedManual ?? {}))
    add(key, text, 'quarantinedManual');
  return unused;
};

/** A change to a profile: the changed profile, or why it was refused. */
export type ProfileEdit = (
  profile: Profile,
  now: Date,
) => Result.Result<Profile, string>;

export const UNREADABLE_PROFILE =
  'Your saved stats cannot be read by this version of AIOM, so they are not changed.';

export const NEWER_DATA =
  'Your saved data comes from a newer version of AIOM, so this version does not change it. Reload the page to update.';

/**
 * `doc` with `edit` applied to its profile (a new one when it has none). An invalid profile, or a
 * doc or profile a newer version saved, is never written over: that fails, as does a refused edit,
 * and nothing changes.
 */
export const editProfile = (
  doc: UserDoc,
  edit: ProfileEdit,
  now: Date,
): Result.Result<UserDoc, string> => {
  const view = readProfile(doc.profile);
  if (view.kind === 'invalid') return Result.fail(UNREADABLE_PROFILE);
  if (
    isNewerDoc(doc) ||
    (view.kind === 'loaded' && isNewerProfile(view.loaded.stored))
  )
    return Result.fail(NEWER_DATA);
  const profile =
    view.kind === 'loaded' ? view.loaded.stored : emptyProfile(now);
  return Result.map(edit(profile, now), (next) =>
    next === profile ? doc : { ...doc, profile: next },
  );
};

/** Applies `edit` to the user's profile and saves it. Returns the reason when it was refused. */
export const updateProfile = (
  user: Pick<UserStore, 'update'>,
  edit: ProfileEdit,
  now: Date = new Date(),
): string | undefined => {
  let refused: string | undefined;
  user.update((doc) => {
    const result = editProfile(doc, edit, now);
    if (Result.isSuccess(result)) return result.success;
    refused = result.failure;
    return doc;
  });
  return refused;
};

export const SAVED_EXPORT_CHANGED =
  'Your saved export changed after this summary was made. Check the summary again, then apply.';

/**
 * Which saved export a check compared with. An import gets a later `importedAt` than the copy it
 * replaces, but two devices importing the same text again from one copy can get the same one (their
 * clocks tie or run behind it): only the buffs they ticked tell those apart.
 */
export interface SavedExport {
  readonly text: string;
  readonly importedAt: string;
  /** The ids ticked at this import (`checkActiveBuffs`); `undefined` without valid ticks. */
  readonly ticks: readonly string[] | undefined;
}

const savedExportOf = (
  stored: StoredExport | undefined,
): SavedExport | undefined =>
  stored === undefined
    ? undefined
    : {
        text: stored.text,
        importedAt: stored.importedAt,
        ticks: checkActiveBuffs(stored).ids,
      };

/** No ticks recorded is not the same as an empty list ticked. */
export const sameTicks = (
  a: readonly string[] | undefined,
  b: readonly string[] | undefined,
) =>
  a === undefined || b === undefined
    ? a === b
    : a.length === b.length && a.every((id, i) => id === b[i]);

/** Whether `a` and `b` are the same saved export (or both no export). */
export const sameSavedExport = (
  a: SavedExport | undefined,
  b: SavedExport | undefined,
): boolean =>
  a?.text === b?.text &&
  a?.importedAt === b?.importedAt &&
  sameTicks(a?.ticks, b?.ticks);

/**
 * Stores `parsed` as the profile's export, with `activeBuffs` (the ids of the timed buffs ticked
 * as running at export) when given; manual values stay. Refused unless the saved export is still
 * `saved`, the one `checkImport` compared it with: an export another device saved since then is
 * never replaced without a new check.
 */
export const importExport =
  (
    parsed: ParsedExport,
    saved: SavedExport | undefined,
    activeBuffs?: readonly string[],
  ): ProfileEdit =>
  (profile, now) =>
    sameSavedExport(savedExportOf(profile.export), saved)
      ? Result.succeed(applyImport(profile, parsed, now, activeBuffs))
      : Result.fail(SAVED_EXPORT_CHANGED);

/**
 * The ids of the timed buffs a new import starts ticked: the ones ticked at the saved export's
 * import, plus the player's permanent buffs (a permanent buff always runs).
 */
export const defaultActiveBuffs = (view: ProfileView): readonly string[] => {
  if (view.kind !== 'loaded') return [];
  const ids = new Set(
    [...(tickedBuffs(view.loaded) ?? []), ...permanentBuffs(view.loaded)].map(
      (buff) => buff.id,
    ),
  );
  return timedBuffs.filter((buff) => ids.has(buff.id)).map((buff) => buff.id);
};

/** The names of the buffs ticked at the saved export's import; `undefined` without valid ticks. */
export const savedActiveBuffs = (
  loaded: LoadedProfile,
): readonly string[] | undefined =>
  tickedBuffs(loaded)?.map((buff) => buff.name);

/** Sets a manual stat; refused for an unknown stat, one the export has, or a value out of range. */
export const setManual =
  (id: string, value: StatValue): ProfileEdit =>
  (profile, now) =>
    Result.mapError(
      Effect.runSync(Effect.result(setManualStat(profile, id, value, now))),
      (error) => error.message,
    );

/**
 * Removes one stored value of a stat: by default its manual value (valid, shadowed or invalid),
 * or its quarantined text. The other one stays. `key`: the stat id, or an `UnusedManual`'s key.
 */
export const clearManual =
  (key: string, field: StoredStatField = 'manual'): ProfileEdit =>
  (profile, now) =>
    Result.succeed(clearStoredValue(profile, field, key, now));

/** Runs an engine edit write as a `ProfileEdit` result. */
const runEdit = (
  edit: Effect.Effect<Profile, EditError>,
): Result.Result<Profile, string> =>
  Result.mapError(
    Effect.runSync(Effect.result(edit)),
    (error) => error.message,
  );

/**
 * Sets an exported entry's level as an edit; refused out of bounds, without the entry, or while
 * the saved edits are unreadable.
 */
export const editEntry =
  (key: EditableArray, index: number, value: number): ProfileEdit =>
  (profile, now) =>
    runEdit(setEdit(profile, key, index, value, now));

/** Removes the edit of one entry: the export's level applies again. */
export const resetEntry =
  (key: EditableArray, index: number): ProfileEdit =>
  (profile, now) =>
    runEdit(clearEdit(profile, key, index, now));

/** The entries of `view` an edit changes: what its reset-all counts and removes. */
export const editedEntries = (view: ArrayView): readonly EntryView[] =>
  view.groups
    .flatMap((group) => group.entries)
    .filter((entry) => entry.editedFrom !== undefined);

/**
 * Removes the edits of `view`'s edited entries. Stored edits it does not show (unusable, or of
 * entries this version does not know) stay.
 */
export const resetEdited =
  (view: ArrayView): ProfileEdit =>
  (profile, now) =>
    runEdit(
      Effect.reduce(
        editedEntries(view),
        () => profile,
        (next, { key, index }) => clearEdit(next, key, index, now),
      ),
    );

export const EDITS_CHANGED =
  'Changed elsewhere meanwhile, so nothing was saved. Check the levels and try again.';

/**
 * What a reset-all press or a typed level acts on, as one text: the saved export, and the level
 * and export level of menu `key`'s edited entries, or of its entry `index` alone with its saved
 * edit (also one this version can't use, e.g. above its cap). Equal while none of those changed.
 * `profile`: a doc's `profile`.
 */
export const shownEdits = (
  profile: unknown,
  key: EditableArray,
  index?: number,
): string => {
  const view = readProfile(profile);
  const loaded = view.kind === 'loaded' ? view.loaded : undefined;
  const menu =
    loaded === undefined
      ? undefined
      : arrayViews(loaded).find((shown) => shown.key === key);
  const entries =
    menu === undefined
      ? []
      : index === undefined
        ? editedEntries(menu)
        : menu.groups
            .flatMap((group) => group.entries)
            .filter((entry) => entry.index === index);
  const edits = loaded?.stored.edits;
  const saved =
    index === undefined || !isPlainObject(edits)
      ? undefined
      : edits[editKey(key, index)];
  return JSON.stringify([
    savedExportOf(loaded?.stored.export) ?? null,
    entries.map((entry) => [
      entry.index,
      entry.value,
      entry.editedFrom ?? null,
    ]),
    saved ?? null,
  ]);
};

/**
 * `edit`, unless `shownEdits` of the latest profile is no longer `shown`, the one the user's
 * press or draft started from (e.g. a sync changed it since): then refused with `EDITS_CHANGED`.
 */
export const ifEditsAre =
  (
    key: EditableArray,
    index: number | undefined,
    shown: string,
    edit: ProfileEdit,
  ): ProfileEdit =>
  (profile, now) =>
    shownEdits(profile, key, index) === shown
      ? edit(profile, now)
      : Result.fail(EDITS_CHANGED);

export const MANUAL_CHANGED = 'changed elsewhere while you edited it';

/** A stat's manual value in use, from `statsOf`; `undefined` when it has none. */
export const manualValue = (
  stat: EffectiveStat | undefined,
): StatValue | undefined =>
  stat?.source === 'manual' ? stat.value : undefined;

/** A stat's valid saved manual value, in use or hidden by the export; `undefined` without one. */
export const savedManual = (
  stat: EffectiveStat | undefined,
): StatValue | undefined =>
  stat?.source === 'export' ? stat.shadowed : manualValue(stat);

/**
 * `edit`, unless the stat's saved manual value (`savedManual`) is no longer `expected`, the one
 * the user's edit started from (e.g. another device saved a newer one): then refused with
 * `MANUAL_CHANGED`. An edit that would leave that newer value as it is succeeds without a change.
 */
export const ifManualIs =
  (
    id: string,
    expected: StatValue | undefined,
    edit: ProfileEdit,
  ): ProfileEdit =>
  (profile, now) => {
    const saved = (stored: Profile) =>
      savedManual(effectiveStats(loadProfile(stored))[id]);
    const current = saved(profile);
    if (current === expected) return edit(profile, now);
    return Result.flatMap(edit(profile, now), (next) =>
      saved(next) === current
        ? Result.succeed(profile)
        : Result.fail(MANUAL_CHANGED),
    );
  };

/** A pasted or loaded export, checked against the saved profile before it is applied. */
export type ImportCheck =
  | { readonly kind: 'error'; readonly message: string }
  | {
      readonly kind: 'ready';
      readonly parsed: ParsedExport;
      /** Known stats the export has a usable value for. */
      readonly statsRead: number;
      /** The saved export this check compared with: pass it to `importExport`. */
      readonly saved: SavedExport | undefined;
      /**
       * Set when applying needs the user's confirmation: the saved export is newer (`older`), or
       * this version cannot read it to compare (`unreadable`).
       */
      readonly confirm?: 'older' | 'unreadable';
    };

const confirmFor = (
  view: ProfileView,
  parsed: ParsedExport,
): 'older' | 'unreadable' | undefined => {
  if (view.kind !== 'loaded' || view.loaded.stored.export === undefined)
    return undefined;
  const saved = view.loaded.export;
  if (saved === undefined) return 'unreadable';
  return saved.time > parsed.time ? 'older' : undefined;
};

export const checkImport = (text: string, view: ProfileView): ImportCheck => {
  const result = Effect.runSync(Effect.result(parseExport(text)));
  if (Result.isFailure(result))
    return { kind: 'error', message: result.failure.message };
  const parsed = result.success;
  const statsRead = statDefinitions.filter(({ id }) =>
    Object.hasOwn(parsed.stats, id),
  ).length;
  const confirm = confirmFor(view, parsed);
  return {
    kind: 'ready',
    parsed,
    statsRead,
    saved: savedExportOf(
      view.kind === 'loaded' ? view.loaded.stored.export : undefined,
    ),
    ...(confirm === undefined ? {} : { confirm }),
  };
};

/** An export's `exportedAt` as the game wrote it, e.g. `2026-11-28 14:05` (no time zone). */
export const exportTime = (iso: string): string =>
  iso.slice(0, 16).replace('T', ' ');
