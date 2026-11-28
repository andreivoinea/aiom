import {
  exportStatDefinitions,
  manualStatDefinitions,
  type StatDefinition,
} from '@aiom/data';
import { Effect, Schema } from 'effect';
import { ExportData, excelSerialToIso, unknownExportKeys } from './export';
import { decodeOptions, describeIssues, Issue, toIssues } from './issues';

/** A UTC timestamp as produced by `Date.prototype.toISOString`. */
const IsoTimestamp = Schema.String.check(
  Schema.isPattern(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/, {
    expected: 'an ISO 8601 UTC timestamp',
  }),
);

export const ManualValue = Schema.Union([Schema.Finite, Schema.Boolean]);
export type ManualValue = typeof ManualValue.Type;

export const ProfileExport = Schema.Struct({
  importedAt: IsoTimestamp,
  /** `version` without the leading "v", e.g. "2.2.20". */
  gameVersion: Schema.String,
  exportedAt: IsoTimestamp,
  data: ExportData,
  unknownKeys: Schema.Array(Schema.String),
});

/** Everything AIOM stores for one player. Plain JSON. */
export const Profile = Schema.Struct({
  schemaVersion: Schema.Literal(1),
  export: Schema.optionalKey(ProfileExport),
  /** Manual stat values by stat id. Ids unknown to this version are kept. */
  manual: Schema.Record(Schema.String, ManualValue),
  updatedAt: IsoTimestamp,
});
export type Profile = typeof Profile.Type;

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

/** Replaces the imported export; manual stats are kept. */
export const applyImport = (
  profile: Profile,
  data: ExportData,
  now: Date,
): Profile => ({
  ...profile,
  export: {
    importedAt: now.toISOString(),
    gameVersion: data.version.replace(/^v/i, ''),
    exportedAt: excelSerialToIso(data.time),
    data,
    unknownKeys: unknownExportKeys(data),
  },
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

const decodeValue = (
  definition: StatDefinition,
  value: unknown,
): Effect.Effect<ManualValue, Schema.SchemaError> =>
  definition.kind === 'boolean'
    ? Schema.decodeUnknownEffect(Schema.Boolean)(value, decodeOptions)
    : Schema.decodeUnknownEffect(numberValue(definition))(value, decodeOptions);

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
  return decodeValue(definition, value).pipe(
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

const decodeProfileSchema = Schema.decodeUnknownEffect(Profile);

/** Loads a persisted profile (e.g. from Firestore or localStorage). */
export const decodeProfile = (
  input: unknown,
): Effect.Effect<Profile, ProfileDecodeError> =>
  decodeProfileSchema(input, decodeOptions).pipe(
    Effect.mapError((error) => {
      const issues = toIssues(error);
      return new ProfileDecodeError({
        message: describeIssues('The saved profile is invalid:', issues),
        issues,
      });
    }),
  );
