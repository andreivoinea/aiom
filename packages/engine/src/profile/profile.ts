import { statDefinitions, type StatDefinition } from '@aiom/data';
import { Effect, Result, Schema } from 'effect';
import {
  applyEdits,
  checkLevel,
  type EditableArray,
  editKey,
  exportedEntry,
  NOT_IN_EXPORT,
} from './edits';
import {
  readExport,
  statValue,
  type ExportParseError,
  type ExportStats,
  type ParsedExport,
} from './export';
import {
  capLength,
  decodeOptions,
  describeIssues,
  Issue,
  toIssues,
} from './issues';

/** A UTC timestamp as produced by `Date.prototype.toISOString`. */
const IsoTimestamp = Schema.String.check(
  Schema.isPattern(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/, {
    expected: 'an ISO 8601 UTC timestamp',
  }),
);

/** The value of a (non-array) stat. */
export const StatValue = Schema.Union([Schema.Finite, Schema.Boolean]);
export type StatValue = typeof StatValue.Type;

/**
 * Fields this version does not know, from a newer AIOM version on another device. Decoding keeps
 * them on the object, so an edited copy made with a spread still saves them. The `Profile` and
 * `StoredExport` types leave them out, so code cannot use a misspelled field. The schemas' own
 * types keep them as an index signature, so the schemas stay private; `decodeProfile` decodes.
 */
const newerFields = [Schema.Record(Schema.String, Schema.Unknown)] as const;

const KnownExport = Schema.Struct({
  /** The export JSON as pasted (trimmed); see `ParsedExport.text`. */
  text: Schema.String,
  importedAt: IsoTimestamp,
  /**
   * The timed buffs the player ticked as running at export, as `{ importedAt, ids }`. Decoded as
   * opaque, so a bad value cannot fail the profile; `load` checks it (`checkActiveBuffs`).
   */
  activeBuffs: Schema.optionalKey(Schema.Unknown),
});

/** The stored export: the pasted text. Everything else about it is derived on load. */
const StoredExport = Schema.StructWithRest(KnownExport, newerFields);
export type StoredExport = typeof KnownExport.Type;

/** The profile shape this version writes. A newer version's profile is read, never changed. */
const PROFILE_SCHEMA_VERSION = 1;

const KnownProfile = Schema.Struct({
  /** Newer versions are decoded with this version's fields (D42): see `isNewerProfile`. */
  schemaVersion: Schema.Int.check(Schema.isGreaterThanOrEqualTo(1)),
  export: Schema.optionalKey(StoredExport),
  /**
   * Manual stat values by stat id. Saved values are decoded as opaque, so one bad value cannot
   * fail the whole profile; `decodeProfile` then sorts them. Unknown ids are kept.
   */
  manual: Schema.Record(Schema.String, Schema.Unknown),
  /**
   * Saved manual values that were not a {@link ManualValue}, as JSON text by id. Not used.
   * Decoded as opaque like `manual`; `decodeProfile` turns a non-string back into text.
   */
  quarantinedManual: Schema.optionalKey(
    Schema.Record(Schema.String, Schema.Unknown),
  ),
  /**
   * The player's changes to exported array entries, by `editKey` (`skill_tree_nodes_array[12]`):
   * the stored export text is never rewritten. Decoded as opaque like `export.activeBuffs`, so a
   * bad value cannot fail the profile; `load` uses it only when it is an object, then checks each
   * edit and applies the usable ones. Unknown keys are kept.
   */
  edits: Schema.optionalKey(Schema.Unknown),
  updatedAt: IsoTimestamp,
});

/** A profile as saved, before `decodeProfile` sorts its manual values. */
const SavedProfile = Schema.StructWithRest(KnownProfile, newerFields);

/**
 * A stored manual value. A string is kept although no stat is a string: it is reported and not
 * used, like a value of the wrong kind.
 */
const ManualValue = Schema.Union([StatValue, Schema.String]);
const isManualValue = Schema.is(ManualValue);

/**
 * Everything AIOM stores for one player: strings, finite numbers, booleans, lists and maps only, so
 * it saves to Firestore or JSON (localStorage) as-is and loads back the same.
 */
export type Profile = Omit<
  typeof KnownProfile.Type,
  'export' | 'manual' | 'quarantinedManual'
> & {
  readonly export?: StoredExport;
  readonly manual: Readonly<Record<string, typeof ManualValue.Type>>;
  readonly quarantinedManual?: Readonly<Record<string, string>>;
};

/** A stored profile plus what this version derives from it. */
export interface LoadedProfile {
  /** The profile as stored. Edit and save this, never the derived fields. */
  readonly stored: Profile;
  /**
   * The stored export, parsed, with the usable `edits` applied to its `stats`. Undefined when
   * there is none or it no longer parses.
   */
  readonly export: ParsedExport | undefined;
  /** The export's own value of each entry an applied edit changes, by edit key. */
  readonly editedFrom: Readonly<Record<string, number>>;
  /**
   * Stored values this version cannot use: `export.text` (the export no longer parses),
   * `export.activeBuffs` (malformed, or ticked for an earlier import), `manual.<id>` (wrong type
   * or kind, or out of range), `quarantinedManual.<id>`, `edits` (not an object) or `edits.<key>`
   * (not an integer from 0 to the entry's `editMax`, or of an entry the export lacks). They stay
   * in `stored` and are not used. From `decodeProfile`, also `manual.<id>` values it quarantined
   * under another id, `quarantinedManual.<id>` and `edits(.<key>)` values it re-encoded as text,
   * `edits` it replaced by `UNSTORABLE_EDITS`, and `manual.<id>`, `quarantinedManual.<id>` or
   * `edits.<key>` values it dropped. Only the dropped and replaced ones are not in `stored`.
   */
  readonly issues: readonly Issue[];
}

export class ProfileDecodeError extends Schema.TaggedError<ProfileDecodeError>()(
  'ProfileDecodeError',
  { message: Schema.String, issues: Schema.Array(Issue) },
) {}

export class EditError extends Schema.TaggedError<EditError>()('EditError', {
  key: Schema.String,
  message: Schema.String,
}) {}

export class ManualStatError extends Schema.TaggedError<ManualStatError>()(
  'ManualStatError',
  { statId: Schema.String, message: Schema.String },
) {}

/** Saved by a newer version: read it, but never write it (D21). */
export const isNewerProfile = (profile: Profile): boolean =>
  profile.schemaVersion > PROFILE_SCHEMA_VERSION;

/** Like `isNewerProfile`, for saved data that may not decode: its `schemaVersion` is newer. */
export const isNewerProfileData = (input: unknown): boolean =>
  typeof input === 'object' &&
  input !== null &&
  'schemaVersion' in input &&
  typeof input.schemaVersion === 'number' &&
  input.schemaVersion > PROFILE_SCHEMA_VERSION;

export const emptyProfile = (now: Date): Profile => ({
  schemaVersion: PROFILE_SCHEMA_VERSION,
  manual: {},
  updatedAt: now.toISOString(),
});

/**
 * `now` as an import time, kept strictly later than the stored export's (1 ms after it when the
 * clock ties or runs back), so ticks of any earlier import (`activeBuffs.importedAt`) never match a
 * replacement. A stored time that isn't a date is ignored.
 */
const importTime = (profile: Profile, now: Date): string => {
  const previous = Date.parse(profile.export?.importedAt ?? '');
  const at = now.getTime();
  return new Date(
    Number.isNaN(previous) || at > previous ? at : previous + 1,
  ).toISOString();
};

/**
 * A plain map, as JSON and Firestore give maps. Arrays and class values (e.g. a Firestore
 * `Timestamp`) are not: edits written into one would replace it with a map.
 */
const isRecord = (
  value: unknown,
): value is Readonly<Record<string, unknown>> => {
  if (typeof value !== 'object' || value === null) return false;
  const prototype: unknown = Object.getPrototypeOf(value);
  return prototype === Object.prototype || prototype === null;
};

/** The stored edits by key; none when `edits` is not an object (reported by `load`). */
const storedEdits = ({ edits }: Profile): Readonly<Record<string, unknown>> =>
  isRecord(edits) ? edits : {};

/**
 * `profile` with `edits` (without the field when empty), or `profile` itself when they are the
 * same.
 */
const withEdits = (
  profile: Profile,
  edits: Readonly<Record<string, unknown>>,
  now: Date,
): Profile => {
  const { edits: stored, ...rest } = profile;
  const previous = isRecord(stored) ? stored : {};
  const keys = Object.keys(edits);
  const same =
    keys.length === Object.keys(previous).length &&
    keys.every(
      (key) =>
        Object.hasOwn(previous, key) && Object.is(previous[key], edits[key]),
    );
  if (same && (keys.length > 0 || profile.edits === undefined)) return profile;
  return {
    ...rest,
    ...(keys.length === 0 ? {} : { edits }),
    updatedAt: now.toISOString(),
  };
};

/**
 * Stores `parsed` as the export: sets its `text` and `importedAt`, and with `activeBuffs` (ids of
 * the timed buffs running at export) its `activeBuffs` for this import. Clears every edit: the
 * new export is newer truth. Fields of the stored export written by a newer AIOM version, manual
 * stats and other profile fields are kept.
 */
export const applyImport = (
  profile: Profile,
  parsed: ParsedExport,
  now: Date,
  activeBuffs?: readonly string[],
): Profile => {
  const importedAt = importTime(profile, now);
  return {
    ...withEdits(profile, {}, now),
    export: {
      ...profile.export,
      text: parsed.text,
      importedAt,
      ...(activeBuffs === undefined
        ? {}
        : { activeBuffs: { importedAt, ids: activeBuffs } }),
    },
    updatedAt: now.toISOString(),
  };
};

const definitionById = new Map(statDefinitions.map((d) => [d.id, d]));

/** The export's value for a stat, if it has a usable one. */
const exportedValue = (
  stats: ExportStats | undefined,
  id: string,
): StatValue | undefined => {
  const byId: Readonly<Record<string, unknown>> = stats ?? {};
  const value = Object.hasOwn(byId, id) ? byId[id] : undefined;
  return typeof value === 'number' || typeof value === 'boolean'
    ? value
    : undefined;
};

/** Checks a value against its stat's kind and range; setManualStat and loading share it. */
const checkValue = (
  definition: StatDefinition,
  value: unknown,
): Result.Result<StatValue, Schema.SchemaError> =>
  Schema.decodeUnknownResult(statValue(definition))(value, decodeOptions);

const omitKey = <V>(
  record: Readonly<Record<string, V>>,
  id: string,
): Record<string, V> =>
  Object.fromEntries(Object.entries(record).filter(([key]) => key !== id));

/** `quarantinedManual` without `id`, to spread into an edited profile. */
const withoutQuarantined = ({ quarantinedManual }: Profile, id: string) =>
  quarantinedManual === undefined
    ? {}
    : { quarantinedManual: omitKey(quarantinedManual, id) };

/**
 * Sets a stat by hand after checking its kind and range, replacing a quarantined value of the
 * same id. Allowed for every known stat that the stored export has no usable value for (older
 * game versions lack newer keys).
 */
export const setManualStat = (
  profile: Profile,
  id: string,
  value: StatValue,
  now: Date,
): Effect.Effect<Profile, ManualStatError> => {
  const definition = definitionById.get(id);
  if (definition === undefined) {
    const message = `Unknown manual stat "${id}".`;
    return Effect.fail(new ManualStatError({ statId: id, message }));
  }
  if (exportedValue(loadProfile(profile).export?.stats, id) !== undefined) {
    const message = `"${id}" comes from the stats export; import a new export to change it.`;
    return Effect.fail(new ManualStatError({ statId: id, message }));
  }
  return Effect.fromResult(checkValue(definition, value)).pipe(
    Effect.mapError(
      (error) =>
        new ManualStatError({
          statId: id,
          message: `${definition.label}: ${toIssues(error)
            .map((issue) => issue.message)
            .join('; ')}`,
        }),
    ),
    Effect.map((checked) => ({
      ...profile,
      ...withoutQuarantined(profile, id),
      manual: { ...profile.manual, [id]: checked },
      updatedAt: now.toISOString(),
    })),
  );
};

/** Removes a stored manual value, including shadowed, invalid, quarantined and unknown ones. */
export const clearManualStat = (
  profile: Profile,
  id: string,
  now: Date,
): Profile =>
  Object.hasOwn(profile.manual, id) ||
  Object.hasOwn(profile.quarantinedManual ?? {}, id)
    ? {
        ...profile,
        ...withoutQuarantined(profile, id),
        manual: omitKey(profile.manual, id),
        updatedAt: now.toISOString(),
      }
    : profile;

/** One stored value of a stat: its `manual` value or its `quarantinedManual` text. */
export type StoredStatField = 'manual' | 'quarantinedManual';

/**
 * Removes one stored value of a stat and keeps the other, e.g. an unused quarantined text next
 * to a valid manual value. A profile without that value is returned as is.
 */
export const clearStoredValue = (
  profile: Profile,
  field: StoredStatField,
  id: string,
  now: Date,
): Profile => {
  if (!Object.hasOwn(profile[field] ?? {}, id)) return profile;
  return {
    ...profile,
    ...(field === 'manual'
      ? { manual: omitKey(profile.manual, id) }
      : withoutQuarantined(profile, id)),
    updatedAt: now.toISOString(),
  };
};

const editError = (key: EditableArray, index: number, message: string) =>
  new EditError({ key: editKey(key, index), message });

/**
 * Whether this version can read the stored `edits`. While it cannot (e.g. a newer version stored
 * another shape), edit writes are refused so sync does not wipe them; a new import replaces them.
 */
const editsReadable = ({ edits }: Profile): boolean =>
  edits === undefined || isRecord(edits);

const UNREADABLE_EDITS =
  "Saved edits are in a format this version can't read. Import an export to replace them.";

/**
 * Sets an exported array entry to `value`, an integer from 0 to its `editMax`, as an edit: the
 * stored export text stays. Setting the export's own value removes the edit. Refused without a
 * readable export, for an entry it lacks, or while the stored `edits` are unreadable.
 */
export const setEdit = (
  profile: Profile,
  key: EditableArray,
  index: number,
  value: number,
  now: Date,
): Effect.Effect<Profile, EditError> => {
  if (!editsReadable(profile)) {
    return Effect.fail(editError(key, index, UNREADABLE_EDITS));
  }
  const parsed =
    profile.export === undefined ? undefined : readExport(profile.export.text);
  const stats =
    parsed !== undefined && Result.isSuccess(parsed)
      ? parsed.success.stats
      : undefined;
  if (stats === undefined) {
    return Effect.fail(editError(key, index, 'Import an export first.'));
  }
  const exported = exportedEntry(stats, key, index);
  if (exported === undefined) {
    return Effect.fail(editError(key, index, NOT_IN_EXPORT));
  }
  const checked = checkLevel(key, index, exported, value);
  if (Result.isFailure(checked)) {
    const message = checked.failure.map((issue) => issue.message).join('; ');
    return Effect.fail(editError(key, index, message));
  }
  const id = editKey(key, index);
  const others = omitKey(storedEdits(profile), id);
  return Effect.succeed(
    withEdits(
      profile,
      checked.success === exported
        ? others
        : { ...others, [id]: checked.success },
      now,
    ),
  );
};

/**
 * Removes the edit of one entry, usable or not; the export's value applies again. Refused while
 * the stored `edits` are unreadable.
 */
export const clearEdit = (
  profile: Profile,
  key: EditableArray,
  index: number,
  now: Date,
): Effect.Effect<Profile, EditError> =>
  editsReadable(profile)
    ? Effect.succeed(
        withEdits(
          profile,
          omitKey(storedEdits(profile), editKey(key, index)),
          now,
        ),
      )
    : Effect.fail(editError(key, index, UNREADABLE_EDITS));

const exportIssues = ({ message, issues }: ExportParseError): Issue[] =>
  issues.length === 0
    ? [{ path: 'export.text', message }]
    : issues.map((issue) => ({
        path: issue.path === '' ? 'export.text' : `export.text.${issue.path}`,
        message: issue.message,
      }));

/**
 * Splits stored manual values of known stats into valid ones and `manual.<id>` issues. Unknown
 * ids are kept in storage but not checked or used.
 */
const checkManual = (manual: Profile['manual']) => {
  const valid = new Map<string, StatValue>();
  const issues: Issue[] = [];
  for (const [id, value] of Object.entries(manual)) {
    const definition = definitionById.get(id);
    if (definition === undefined) continue;
    const checked = checkValue(definition, value);
    if (Result.isSuccess(checked)) valid.set(id, checked.success);
    else {
      for (const { message } of toIssues(checked.failure)) {
        issues.push({ path: `manual.${id}`, message });
      }
    }
  }
  return { valid, issues };
};

/** `importedAt` ties the ticks to one import: `applyImport` keeps fields it does not set. */
const ActiveBuffs = Schema.Struct({
  importedAt: IsoTimestamp,
  ids: Schema.Array(Schema.String),
});
const decodeActiveBuffs = Schema.decodeUnknownResult(ActiveBuffs);

/**
 * The ids of the buffs ticked as running at the stored export, when it has valid ticks for its
 * own import. Malformed ticks, or ticks of an earlier import, are not used; `issues` says why.
 */
export const checkActiveBuffs = (
  stored: StoredExport | undefined,
): {
  readonly ids?: readonly string[];
  readonly issues: readonly Issue[];
} => {
  if (stored?.activeBuffs === undefined) return { issues: [] };
  const path = 'export.activeBuffs';
  const decoded = decodeActiveBuffs(stored.activeBuffs, decodeOptions);
  if (Result.isFailure(decoded)) {
    const issues = toIssues(decoded.failure).map((issue) => ({
      path: issue.path === '' ? path : `${path}.${issue.path}`,
      message: issue.message,
    }));
    return { issues };
  }
  const { importedAt, ids } = decoded.success;
  if (importedAt !== stored.importedAt) {
    const message = `Not used: ticked for the import of ${importedAt}, not this one`;
    return { issues: [{ path, message }] };
  }
  return { ids, issues: [] };
};

/** `moved`: ids `decodeProfile` just moved out of `manual`. Only their issue says why. */
const quarantineIssues = (
  quarantined: Readonly<Record<string, string>>,
  moved: ReadonlySet<string>,
) =>
  Object.entries(quarantined).map(([id, text]) => {
    const why = moved.has(id) ? ' (not a number, boolean or string)' : '';
    return {
      path: `quarantinedManual.${id}`,
      message: capLength(`Kept as JSON text and not used${why}: ${text}`),
    };
  });

const load = (stored: Profile, moved: ReadonlySet<string>): LoadedProfile => {
  const parsed =
    stored.export === undefined ? undefined : readExport(stored.export.text);
  const exported =
    parsed !== undefined && Result.isSuccess(parsed)
      ? parsed.success
      : undefined;
  const edited =
    exported === undefined
      ? undefined
      : { exported, ...applyEdits(exported.stats, storedEdits(stored)) };
  return {
    stored,
    export:
      edited === undefined
        ? undefined
        : { ...edited.exported, stats: edited.stats },
    editedFrom: edited?.editedFrom ?? {},
    issues: [
      ...(parsed !== undefined && Result.isFailure(parsed)
        ? exportIssues(parsed.failure)
        : []),
      ...checkActiveBuffs(stored.export).issues,
      ...checkManual(stored.manual).issues,
      ...quarantineIssues(stored.quarantinedManual ?? {}, moved),
      ...(editsReadable(stored)
        ? []
        : [{ path: 'edits', message: 'Not used: expected edits by entry' }]),
      ...(edited?.issues ?? []),
    ],
  };
};

/** Derives the view of a stored profile with this version's registry. */
export const loadProfile = (stored: Profile): LoadedProfile =>
  load(stored, new Set());

/** JSON holds these exactly; `JSON.stringify` writes others as `null` or leaves them out. */
const fitsJson = (value: unknown): boolean =>
  typeof value === 'string' ||
  typeof value === 'boolean' ||
  typeof value === 'object' ||
  Number.isFinite(value);

/**
 * `value` as JSON text, or undefined when JSON cannot hold all of it exactly: it is or contains
 * a non-finite number, `undefined` or a bigint, or it is circular or too deeply nested.
 */
const exactJson = (value: unknown): string | undefined => {
  const lost: unknown[] = [];
  const text = Result.try(() =>
    JSON.stringify(value, (_key, inner: unknown) => {
      if (!fitsJson(inner)) lost.push(inner);
      return inner;
    }),
  );
  return Result.isSuccess(text) && lost.length === 0 ? text.success : undefined;
};

/** Why JSON cannot hold `value`, for an issue. */
const unstorable = (value: unknown): string =>
  `JSON cannot store ${typeof value === 'number' ? String(value) : 'this value exactly'}`;

const droppedIssue = (path: string, value: unknown): Issue => ({
  path,
  message: `Dropped: ${unstorable(value)}`,
});

/**
 * The first of `id~2`, `id~3`, ... that neither `taken` nor a saved manual value uses, so clearing
 * the copy cannot remove another value. No stat id holds "~".
 */
const freeId = (
  taken: ReadonlyMap<string, string>,
  manual: Readonly<Record<string, unknown>>,
  id: string,
): string => {
  for (let n = 2; ; n += 1) {
    const candidate = `${id}~${String(n)}`;
    if (!taken.has(candidate) && !Object.hasOwn(manual, candidate)) {
      return candidate;
    }
  }
};

/** Whether `id` or one of its `id~<n>` copies already holds `text`. */
const isKept = (
  taken: ReadonlyMap<string, string>,
  id: string,
  text: string,
): boolean =>
  [...taken].some(
    ([key, kept]) =>
      kept === text && (key === id || key.replace(/~\d+$/u, '') === id),
  );

/**
 * Moves saved manual values that are not a {@link ManualValue} to `quarantinedManual` as JSON
 * text: `manual` holds only those in every version, and text saves to Firestore and JSON. A
 * value JSON cannot hold exactly is dropped with an issue: saving it would change it anyway.
 * Text the id or one of its copies already holds is kept once. When the id is quarantined with
 * other text, both are kept: the new text under a free `<id>~<n>`. A saved quarantined value
 * that is not a string is turned into its JSON text, or dropped likewise.
 */
const sortManual = ({
  quarantinedManual: savedQuarantined,
  ...saved
}: typeof SavedProfile.Type) => {
  const entries = Object.entries(saved.manual);
  // A Map keeps a "__proto__" id as plain data.
  const quarantined = new Map<string, string>();
  const moved = new Set<string>();
  const issues: Issue[] = [];
  for (const [id, value] of Object.entries(savedQuarantined ?? {})) {
    const path = `quarantinedManual.${id}`;
    if (typeof value === 'string') {
      quarantined.set(id, value);
      continue;
    }
    const text = exactJson(value);
    if (text === undefined) issues.push(droppedIssue(path, value));
    else {
      quarantined.set(id, text);
      const message = 'Expected a string; kept as its JSON text';
      issues.push({ path, message });
    }
  }
  for (const [id, value] of entries) {
    if (isManualValue(value)) continue;
    const text = exactJson(value);
    if (text === undefined) issues.push(droppedIssue(`manual.${id}`, value));
    else if (isKept(quarantined, id, text)) continue;
    else if (!quarantined.has(id)) {
      quarantined.set(id, text);
      moved.add(id);
    } else {
      const free = freeId(quarantined, saved.manual, id);
      quarantined.set(free, text);
      moved.add(free);
      const message = `Kept as quarantinedManual.${free}: quarantinedManual.${id} holds another value`;
      issues.push({ path: `manual.${id}`, message: capLength(message) });
    }
  }
  const profile: Profile = {
    ...saved,
    // fromEntries defines own properties, so a "__proto__" id stays plain data.
    manual: Object.fromEntries(
      entries.filter((entry): entry is [string, typeof ManualValue.Type] =>
        isManualValue(entry[1]),
      ),
    ),
    ...(savedQuarantined === undefined && quarantined.size === 0
      ? {}
      : { quarantinedManual: Object.fromEntries(quarantined) }),
  };
  return { profile, issues, moved };
};

/** JSON and Firestore hold these as they are. */
const isScalar = (value: unknown): boolean =>
  value === null ||
  typeof value === 'string' ||
  typeof value === 'boolean' ||
  Number.isFinite(value);

/**
 * `value` if it is a scalar, otherwise its JSON text (Firestore cannot hold e.g. nested arrays),
 * or undefined with an issue when JSON cannot hold it exactly.
 */
const scalarOrText = (
  path: string,
  value: unknown,
  issues: Issue[],
): unknown => {
  if (isScalar(value)) return value;
  const text = exactJson(value);
  if (text === undefined) issues.push(droppedIssue(path, value));
  else issues.push({ path, message: 'Kept as its JSON text and not used' });
  return text;
};

/**
 * Stored in place of an `edits` that is not a map and that JSON cannot hold exactly. Like any
 * `edits` that is not a map it is unreadable, so edit writes stay refused until an import.
 */
export const UNSTORABLE_EDITS = 'unstorable';

/**
 * `edits` that is not a map, as its JSON text, or `UNSTORABLE_EDITS` when JSON cannot hold it
 * exactly. Never dropped: a missing `edits` would let edit writes replace it.
 */
const editsText = (edits: unknown, issues: Issue[]): string => {
  const text = exactJson(edits);
  const message =
    text === undefined
      ? `Replaced by "${UNSTORABLE_EDITS}" and not used: ${unstorable(edits)}`
      : 'Kept as its JSON text and not used';
  issues.push({ path: 'edits', message });
  return text ?? UNSTORABLE_EDITS;
};

/**
 * Makes saved `edits` save to Firestore and JSON as they are, like `sortManual`: an edit that is
 * not a scalar is kept as its JSON text, or dropped when JSON cannot hold it exactly. An `edits`
 * that is neither a map nor a scalar becomes text (`editsText`).
 */
const sortEdits = (profile: Profile) => {
  const issues: Issue[] = [];
  const { edits, ...rest } = profile;
  if (edits === undefined || isScalar(edits)) return { profile, issues };
  const sorted = isRecord(edits)
    ? Object.fromEntries(
        Object.entries(edits).flatMap(([key, value]) => {
          const kept = scalarOrText(`edits.${key}`, value, issues);
          return kept === undefined ? [] : [[key, kept] as const];
        }),
      )
    : editsText(edits, issues);
  if (issues.length === 0) return { profile, issues };
  return { profile: { ...rest, edits: sorted }, issues };
};

const decodeSaved = Schema.decodeUnknownEffect(SavedProfile);

/**
 * Loads a persisted profile (e.g. from Firestore or localStorage). Manual values that are not a
 * number, boolean or string move to `quarantinedManual`, and such edits become JSON text, so
 * `stored` saves to either as-is.
 */
export const decodeProfile = (
  input: unknown,
): Effect.Effect<LoadedProfile, ProfileDecodeError> =>
  decodeSaved(input, decodeOptions).pipe(
    Effect.mapError((error) => {
      const issues = toIssues(error);
      return new ProfileDecodeError({
        message: describeIssues('The saved profile is invalid:', issues),
        issues,
      });
    }),
    Effect.map((saved) => {
      const sorted = sortManual(saved);
      const { profile, issues } = sortEdits(sorted.profile);
      const loaded = load(profile, sorted.moved);
      return {
        ...loaded,
        issues: [...loaded.issues, ...sorted.issues, ...issues],
      };
    }),
  );

/** Where a stat's effective value comes from, for one profile. */
export type EffectiveStat =
  | {
      readonly source: 'export';
      readonly value: StatValue;
      /** A valid manual value the export now hides; the UI can offer to clear it. */
      readonly shadowed?: StatValue;
    }
  | { readonly source: 'manual'; readonly value: StatValue }
  | { readonly source: 'missing' };

/**
 * The effective value of every known stat, by id: the stored export's value when it has a usable
 * one, otherwise the valid manual value, otherwise missing. Array fields are not stats; read
 * them from `loaded.export?.stats`.
 */
export const effectiveStats = (
  loaded: LoadedProfile,
): Readonly<Record<string, EffectiveStat>> => {
  const manual = checkManual(loaded.stored.manual).valid;
  return Object.fromEntries(
    statDefinitions.map(({ id }): [string, EffectiveStat] => {
      const exported = exportedValue(loaded.export?.stats, id);
      const entered = manual.get(id);
      if (exported !== undefined) {
        const shadowed = entered === undefined ? {} : { shadowed: entered };
        return [id, { source: 'export', value: exported, ...shadowed }];
      }
      if (entered !== undefined) {
        return [id, { source: 'manual', value: entered }];
      }
      return [id, { source: 'missing' }];
    }),
  );
};
