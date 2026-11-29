import { statDefinitions, type StatDefinition } from '@aiom/data';
import { Effect, Result, Schema } from 'effect';
import {
  readExport,
  type ExportParseError,
  type ExportStats,
  type ParsedExport,
} from './export';
import { decodeOptions, describeIssues, Issue, toIssues } from './issues';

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
 * Fields this version does not know, from a newer AIOM version on another device. They are kept
 * so that saving from this version does not delete them.
 */
const newerFields = [Schema.Record(Schema.String, Schema.Unknown)] as const;

/** The stored export: the pasted text. Everything else about it is derived on load. */
export const StoredExport = Schema.StructWithRest(
  Schema.Struct({
    /** The export JSON as pasted (trimmed); see `ParsedExport.text`. */
    text: Schema.String,
    importedAt: IsoTimestamp,
  }),
  newerFields,
);
export type StoredExport = typeof StoredExport.Type;

/**
 * Everything AIOM stores for one player: strings, numbers, booleans and maps only, so it can be
 * saved to Firestore or localStorage as-is.
 */
export const Profile = Schema.StructWithRest(
  Schema.Struct({
    schemaVersion: Schema.Literal(1),
    export: Schema.optionalKey(StoredExport),
    /**
     * Manual stat values by stat id, as stored. Values are opaque here, so one of the wrong type
     * cannot fail the whole profile; `loadProfile` checks each known id. Unknown ids are kept.
     */
    manual: Schema.Record(Schema.String, Schema.Unknown),
    updatedAt: IsoTimestamp,
  }),
  newerFields,
);
export type Profile = typeof Profile.Type;

/** A stored profile plus what this version derives from it. */
export interface LoadedProfile {
  /** The profile as stored. Edit and save this, never the derived fields. */
  readonly stored: Profile;
  /** The stored export, parsed. Undefined when there is none or it no longer parses. */
  readonly export: ParsedExport | undefined;
  /**
   * Stored values this version cannot use: `export.text` (the export no longer parses) or
   * `manual.<id>` (wrong type or kind, or out of range). They stay in `stored` and are not used.
   */
  readonly issues: readonly Issue[];
}

export class ProfileDecodeError extends Schema.TaggedError<ProfileDecodeError>()(
  'ProfileDecodeError',
  { message: Schema.String, issues: Schema.Array(Issue) },
) {}

export class ManualStatError extends Schema.TaggedError<ManualStatError>()(
  'ManualStatError',
  { statId: Schema.String, message: Schema.String },
) {}

export const emptyProfile = (now: Date): Profile => ({
  schemaVersion: 1,
  manual: {},
  updatedAt: now.toISOString(),
});

/**
 * Stores `parsed` as the export: sets its `text` and `importedAt`. Fields of the stored export
 * written by a newer AIOM version, manual stats and other profile fields are kept.
 */
export const applyImport = (
  profile: Profile,
  parsed: ParsedExport,
  now: Date,
): Profile => ({
  ...profile,
  export: {
    ...profile.export,
    text: parsed.text,
    importedAt: now.toISOString(),
  },
  updatedAt: now.toISOString(),
});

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

const numberValue = ({ kind, min, max }: StatDefinition) =>
  Schema.Finite.check(
    Schema.makeFilter((n: number) => {
      if (min !== undefined && n < min)
        return `Expected at least ${String(min)}, got ${String(n)}`;
      if (max !== undefined && n > max)
        return `Expected at most ${String(max)}, got ${String(n)}`;
      return true;
    }),
    ...(kind === 'integer' ? [Schema.isInt()] : []),
  );

/** Checks a value against its stat's kind and range; setManualStat and loading share it. */
const checkValue = (
  definition: StatDefinition,
  value: unknown,
): Result.Result<StatValue, Schema.SchemaError> =>
  definition.kind === 'boolean'
    ? Schema.decodeUnknownResult(Schema.Boolean)(value, decodeOptions)
    : Schema.decodeUnknownResult(numberValue(definition))(value, decodeOptions);

/**
 * Sets a stat by hand after checking its kind and range. Allowed for every known stat that the
 * stored export has no usable value for (older game versions lack newer keys).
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
      manual: { ...profile.manual, [id]: checked },
      updatedAt: now.toISOString(),
    })),
  );
};

/** Removes a stored manual value, including shadowed, invalid and unknown ones. */
export const clearManualStat = (
  profile: Profile,
  id: string,
  now: Date,
): Profile =>
  Object.hasOwn(profile.manual, id)
    ? {
        ...profile,
        manual: Object.fromEntries(
          Object.entries(profile.manual).filter(([key]) => key !== id),
        ),
        updatedAt: now.toISOString(),
      }
    : profile;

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

/** Derives the view of a stored profile with this version's registry. */
export const loadProfile = (stored: Profile): LoadedProfile => {
  const parsed =
    stored.export === undefined ? undefined : readExport(stored.export.text);
  const exported =
    parsed !== undefined && Result.isSuccess(parsed)
      ? parsed.success
      : undefined;
  return {
    stored,
    export: exported,
    issues: [
      ...(parsed !== undefined && Result.isFailure(parsed)
        ? exportIssues(parsed.failure)
        : []),
      ...checkManual(stored.manual).issues,
    ],
  };
};

const decodeProfileSchema = Schema.decodeUnknownEffect(Profile);

/** Loads a persisted profile (e.g. from Firestore or localStorage). */
export const decodeProfile = (
  input: unknown,
): Effect.Effect<LoadedProfile, ProfileDecodeError> =>
  decodeProfileSchema(input, decodeOptions).pipe(
    Effect.mapError((error) => {
      const issues = toIssues(error);
      return new ProfileDecodeError({
        message: describeIssues('The saved profile is invalid:', issues),
        issues,
      });
    }),
    Effect.map(loadProfile),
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
