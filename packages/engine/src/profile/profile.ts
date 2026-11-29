import {
  exportStatDefinitions,
  manualStatDefinitions,
  statDefinitions,
  type StatDefinition,
} from '@aiom/data';
import { Effect, Result, Schema } from 'effect';
import { readExport, type ExportParseError, type ParsedExport } from './export';
import { decodeOptions, describeIssues, Issue, toIssues } from './issues';

/** A UTC timestamp as produced by `Date.prototype.toISOString`. */
const IsoTimestamp = Schema.String.check(
  Schema.isPattern(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/, {
    expected: 'an ISO 8601 UTC timestamp',
  }),
);

export const ManualValue = Schema.Union([Schema.Finite, Schema.Boolean]);
export type ManualValue = typeof ManualValue.Type;

/** The stored export: the pasted text. Everything else about it is derived on load. */
export const StoredExport = Schema.Struct({
  /** The export JSON as pasted (trimmed); see `ParsedExport.text`. */
  text: Schema.String,
  importedAt: IsoTimestamp,
});
export type StoredExport = typeof StoredExport.Type;

/**
 * Everything AIOM stores for one player: strings, numbers, booleans and maps only, so it can be
 * saved to Firestore or localStorage as-is.
 */
export const Profile = Schema.Struct({
  schemaVersion: Schema.Literal(1),
  export: Schema.optionalKey(StoredExport),
  /** Manual stat values by stat id. Ids unknown to this version are kept. */
  manual: Schema.Record(Schema.String, ManualValue),
  updatedAt: IsoTimestamp,
});
export type Profile = typeof Profile.Type;

/** A stored profile plus what this version derives from it. */
export interface LoadedProfile {
  /** The profile as stored. Edit and save this, never the derived fields. */
  readonly stored: Profile;
  /** The stored export, parsed. Undefined when there is none or it no longer parses. */
  readonly export: ParsedExport | undefined;
  /**
   * Stored values this version cannot use: `export.text` (the export no longer parses) or
   * `manual.<id>` (wrong kind or out of range). They stay in `stored` and are not used.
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

/** Replaces the stored export with `parsed`; manual stats are kept. */
export const applyImport = (
  profile: Profile,
  parsed: ParsedExport,
  now: Date,
): Profile => ({
  ...profile,
  export: { text: parsed.text, importedAt: now.toISOString() },
  updatedAt: now.toISOString(),
});

const manualById = new Map(manualStatDefinitions.map((d) => [d.id, d]));
const exportIds = new Set(exportStatDefinitions.map((d) => d.id));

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
): Result.Result<ManualValue, Schema.SchemaError> =>
  definition.kind === 'boolean'
    ? Schema.decodeUnknownResult(Schema.Boolean)(value, decodeOptions)
    : Schema.decodeUnknownResult(numberValue(definition))(value, decodeOptions);

/** Sets a `source: 'manual'` stat after checking its kind and range. */
export const setManualStat = (
  profile: Profile,
  id: string,
  value: ManualValue,
  now: Date,
): Effect.Effect<Profile, ManualStatError> => {
  const definition = manualById.get(id);
  if (definition === undefined) {
    const message = exportIds.has(id)
      ? `"${id}" comes from the stats export; import a new export to change it.`
      : `Unknown manual stat "${id}".`;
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

const exportIssues = ({ message, issues }: ExportParseError): Issue[] =>
  issues.length === 0
    ? [{ path: 'export.text', message }]
    : issues.map((issue) => ({
        path: issue.path === '' ? 'export.text' : `export.text.${issue.path}`,
        message: issue.message,
      }));

const definitionById = new Map(statDefinitions.map((d) => [d.id, d]));

/** `manual.<id>` issues for stored values of known stats that fail their check. */
const manualIssues = (manual: Profile['manual']): Issue[] =>
  Object.entries(manual).flatMap(([id, value]) => {
    const definition = definitionById.get(id);
    if (definition === undefined) return []; // unknown ids are kept, not checked
    const checked = checkValue(definition, value);
    return Result.isSuccess(checked)
      ? []
      : toIssues(checked.failure).map(({ message }) => ({
          path: `manual.${id}`,
          message,
        }));
  });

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
      ...manualIssues(stored.manual),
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
