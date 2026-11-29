import {
  exportArrayLengths,
  exportStatDefinitions,
  type exportStatTable,
} from '@aiom/data';
import { Effect, Predicate, Schema } from 'effect';
import { decodeOptions, describeIssues, Issue, toIssues } from './issues';

type Table = typeof exportStatTable;
type ScalarKey = { [C in keyof Table]: keyof Table[C] }[keyof Table];
type EntryOf<K> = {
  [C in keyof Table]: K extends keyof Table[C] ? Table[C][K] : never;
}[keyof Table];
type ScalarSchema<E> = E extends readonly [string, { kind: 'boolean' }]
  ? Schema.Boolean
  : Schema.Finite;
type ScalarFields = {
  readonly [K in ScalarKey]: Schema.optionalKey<ScalarSchema<EntryOf<K>>>;
};
type ArrayFields = {
  readonly [K in keyof typeof exportArrayLengths]: Schema.optionalKey<
    Schema.$Array<Schema.Finite>
  >;
};

// Object.fromEntries loses the literal keys; the types above restore them from the same tables.
const scalarFields = Object.fromEntries(
  exportStatDefinitions.map(({ id, kind }) => [
    id,
    Schema.optionalKey(kind === 'boolean' ? Schema.Boolean : Schema.Finite),
  ]),
) as ScalarFields;
const arrayFields = Object.fromEntries(
  Object.keys(exportArrayLengths).map((key) => [
    key,
    Schema.optionalKey(Schema.Array(Schema.Finite)),
  ]),
) as ArrayFields;

/** Keeps keys this version does not know, with their raw JSON values. */
const unknownRest = [Schema.Record(Schema.String, Schema.Unknown)] as const;

/**
 * `stats` of an export. Known keys are typed and optional (older or newer game versions may lack
 * some); unknown keys are kept as-is.
 */
export const ExportStats = Schema.StructWithRest(
  Schema.Struct({ ...scalarFields, ...arrayFields }),
  unknownRest,
);
export type ExportStats = typeof ExportStats.Type;

const UNIX_EPOCH_SERIAL = 25_569; // 1970-01-01 in days since 1899-12-30
const MS_PER_DAY = 86_400_000;
const FIRST_MS = Date.UTC(1899, 11, 30);
const LAST_MS = Date.UTC(9999, 11, 31, 23, 59, 59, 999);

const serialToMs = (serial: number): number =>
  Math.round((serial - UNIX_EPOCH_SERIAL) * MS_PER_DAY);

/**
 * Days since 1899-12-30 (spreadsheet date serial). The rounded millisecond must fall in years
 * 1899-9999, so {@link excelSerialToIso} always gives a four-digit year.
 */
const SpreadsheetSerial = Schema.Finite.check(
  Schema.makeFilter(
    (serial: number) => {
      const ms = serialToMs(serial);
      return ms >= FIRST_MS && ms <= LAST_MS;
    },
    {
      expected: 'a date from 1899-12-30 to 9999-12-31 as days since 1899-12-30',
    },
  ),
);

/** A decoded export with lowercase keys. Plain JSON, safe to persist. */
export const ExportData = Schema.StructWithRest(
  Schema.Struct({
    /** Game version, e.g. "v2.2.20". */
    version: Schema.NonEmptyString,
    /** Export time as a spreadsheet date serial; see {@link excelSerialToIso}. */
    time: SpreadsheetSerial,
    stats: ExportStats,
  }),
  unknownRest,
);
export type ExportData = typeof ExportData.Type;

export class ExportParseError extends Schema.TaggedError<ExportParseError>()(
  'ExportParseError',
  { message: Schema.String, issues: Schema.Array(Issue) },
) {}

const shapeError = (issues: readonly Issue[]) =>
  new ExportParseError({
    message: describeIssues('This is not a valid stats export:', issues),
    issues,
  });

const NOT_JSON =
  'This is not valid JSON. Copy the export again (code EXPORTSTATS or the Stats menu button) and paste all of it.';

/** Lowercases an object's keys. Fails if two keys differ only by case. */
const lowercaseKeys = (
  value: unknown,
  path: string,
): Effect.Effect<unknown, ExportParseError> => {
  if (!Predicate.isObject(value)) return Effect.succeed(value);
  const entries = Object.entries(value).map(
    ([key, v]) => [key.toLowerCase(), v] as const,
  );
  const seen = new Set<string>();
  for (const [key] of entries) {
    if (seen.has(key)) {
      return Effect.fail(
        shapeError([
          {
            path: path + key,
            message: 'Key appears twice (keys are not case-sensitive)',
          },
        ]),
      );
    }
    seen.add(key);
  }
  // fromEntries defines own properties, so a "__proto__" key stays plain data.
  return Effect.succeed(Object.fromEntries(entries));
};

const decodeJson = Schema.decodeUnknownEffect(
  Schema.fromJsonString(Schema.Unknown),
);
const decodeExportData = Schema.decodeUnknownEffect(ExportData);

/**
 * Parses the text copied from the game. Keys are matched case-insensitively. A leading UTF-8 BOM
 * and surrounding whitespace are ignored (`trim` removes U+FEFF too).
 */
export const parseExport = Effect.fnUntraced(function* (
  text: string,
): Effect.fn.Return<ExportData, ExportParseError> {
  const json = yield* decodeJson(text.trim()).pipe(
    Effect.mapError(
      () => new ExportParseError({ message: NOT_JSON, issues: [] }),
    ),
  );
  const top = yield* lowercaseKeys(json, '');
  const normalised =
    Predicate.isObject(top) && 'stats' in top
      ? { ...top, stats: yield* lowercaseKeys(top.stats, 'stats.') }
      : top;
  return yield* decodeExportData(normalised, decodeOptions).pipe(
    Effect.mapError((error) => shapeError(toIssues(error))),
  );
});

const knownTopKeys = new Set(['version', 'time', 'stats']);
const knownStatKeys = new Set([
  ...Object.keys(scalarFields),
  ...Object.keys(arrayFields),
]);

/**
 * Keys this version does not know (newer game versions add fields), as paths: `stats.<key>`, or
 * `<key>` at the top level. Their values stay in the data; this is the warning list.
 */
export const unknownExportKeys = (data: ExportData): string[] => [
  ...Object.keys(data).filter((key) => !knownTopKeys.has(key)),
  ...Object.keys(data.stats)
    .filter((key) => !knownStatKeys.has(key))
    .map((key) => `stats.${key}`),
];

/**
 * Spreadsheet date serial (days since 1899-12-30) to an ISO timestamp, read as UTC; the export
 * does not say which time zone it uses.
 */
export const excelSerialToIso = (serial: number): string =>
  new Date(serialToMs(serial)).toISOString();
