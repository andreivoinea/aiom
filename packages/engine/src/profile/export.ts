import {
  exportArrayLengths,
  exportStatDefinitions,
  type exportStatTable,
} from '@aiom/data';
import { Effect, Predicate, Result, Schema } from 'effect';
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

/**
 * Known `stats` of an export, typed. Every key is optional: older or newer game versions may lack
 * some.
 */
export const ExportStats = Schema.Struct({ ...scalarFields, ...arrayFields });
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

const Envelope = Schema.Struct({
  version: Schema.NonEmptyString,
  time: SpreadsheetSerial,
  stats: ExportStats,
});

/** An export as this version reads it. Everything but `text` is derived from `text`. */
export interface ParsedExport {
  /** The pasted text, trimmed. The profile stores this, not the fields below. */
  readonly text: string;
  /** Game version as exported, e.g. "v2.2.20". */
  readonly version: string;
  /** Export time as a spreadsheet date serial; a smaller value is an older export. */
  readonly time: number;
  /** `time` as an ISO timestamp; see {@link excelSerialToIso}. */
  readonly exportedAt: string;
  /** Known stats, lowercase keys. */
  readonly stats: ExportStats;
  /**
   * Keys this version does not know (newer game versions add fields), as paths: `stats.<key>`,
   * or `<key>` at the top level. They are not used; `text` keeps them.
   */
  readonly unknownKeys: readonly string[];
}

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
): Result.Result<unknown, ExportParseError> => {
  if (!Predicate.isObject(value)) return Result.succeed(value);
  const entries = Object.entries(value).map(
    ([key, v]) => [key.toLowerCase(), v] as const,
  );
  const seen = new Set<string>();
  for (const [key] of entries) {
    if (seen.has(key)) {
      return Result.fail(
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
  return Result.succeed(Object.fromEntries(entries));
};

const decodeJson = Schema.decodeUnknownResult(
  Schema.fromJsonString(Schema.Unknown),
);
const decodeEnvelope = Schema.decodeUnknownResult(Envelope);

const knownTopKeys = new Set(Object.keys(Envelope.fields));
const knownStatKeys = new Set(Object.keys(ExportStats.fields));

const unknownKeys = (top: unknown, stats: unknown): string[] => [
  ...(Predicate.isObject(top) ? Object.keys(top) : []).filter(
    (key) => !knownTopKeys.has(key),
  ),
  ...(Predicate.isObject(stats) ? Object.keys(stats) : [])
    .filter((key) => !knownStatKeys.has(key))
    .map((key) => `stats.${key}`),
];

/** {@link parseExport} as a `Result`, for code that must stay synchronous. */
export const readExport = (
  input: string,
): Result.Result<ParsedExport, ExportParseError> =>
  Result.gen(function* () {
    // trim also removes a leading UTF-8 BOM (U+FEFF).
    const text = input.trim();
    const json = yield* Result.mapError(
      decodeJson(text),
      () => new ExportParseError({ message: NOT_JSON, issues: [] }),
    );
    const top = yield* lowercaseKeys(json, '');
    const hasStats = Predicate.isObject(top) && 'stats' in top;
    const stats = hasStats
      ? yield* lowercaseKeys(top.stats, 'stats.')
      : undefined;
    const envelope = yield* Result.mapError(
      decodeEnvelope(hasStats ? { ...top, stats } : top, decodeOptions),
      (error) => shapeError(toIssues(error)),
    );
    return {
      text,
      version: envelope.version,
      time: envelope.time,
      exportedAt: excelSerialToIso(envelope.time),
      stats: envelope.stats,
      unknownKeys: unknownKeys(top, stats),
    };
  });

/**
 * Parses the text copied from the game. Keys are matched case-insensitively. A leading UTF-8 BOM
 * and surrounding whitespace are ignored.
 */
export const parseExport = (
  text: string,
): Effect.Effect<ParsedExport, ExportParseError> =>
  Effect.fromResult(readExport(text));

/**
 * Spreadsheet date serial (days since 1899-12-30) to an ISO timestamp, read as UTC; the export
 * does not say which time zone it uses.
 */
export const excelSerialToIso = (serial: number): string =>
  new Date(serialToMs(serial)).toISOString();
