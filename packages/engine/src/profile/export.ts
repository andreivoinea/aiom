import {
  exportArrayLengths,
  statDefinitions,
  type exportStatTable,
  type manualStatTable,
  type StatDefinition,
} from '@aiom/data';
import { Effect, Predicate, Result, Schema } from 'effect';
import {
  capLength,
  decodeOptions,
  describeIssues,
  Issue,
  toIssues,
} from './issues';

type Keys<T> = { [C in keyof T]: keyof T[C] }[keyof T];
type EntryOf<T, K> = {
  [C in keyof T]: K extends keyof T[C] ? T[C][K] : never;
}[keyof T];
type ScalarSchema<E> = E extends readonly [string, { kind: 'boolean' }]
  ? Schema.Boolean
  : Schema.Finite;
type ScalarFields<T> = {
  readonly [K in Keys<T>]: Schema.optionalKey<ScalarSchema<EntryOf<T, K>>>;
};
type ArrayFields = {
  readonly [K in keyof typeof exportArrayLengths]: Schema.optionalKey<
    Schema.$Array<Schema.Finite>
  >;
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

/** A stat's value: its kind and range. A manual value must pass it; an export value, its kind. */
export const statValue = (definition: StatDefinition) =>
  definition.kind === 'boolean' ? Schema.Boolean : numberValue(definition);

/**
 * A stat's kind. An export value of the right kind is used even outside the stat's min/max,
 * with a warning: the export is the game's own data, and our bounds come from the wiki.
 */
const statKind = ({ kind }: StatDefinition) => {
  if (kind === 'boolean') return Schema.Boolean;
  return kind === 'integer'
    ? Schema.Finite.check(Schema.isInt())
    : Schema.Finite;
};

// Object.fromEntries loses the literal keys; the types above restore them from the same tables.
// Manual stats are matched too: a newer export that has one of their ids supplies the value.
const scalarFields = Object.fromEntries(
  statDefinitions.map((definition) => [
    definition.id,
    Schema.optionalKey(statKind(definition)),
  ]),
) as ScalarFields<typeof exportStatTable> &
  ScalarFields<typeof manualStatTable>;
const arrayFields = Object.fromEntries(
  Object.keys(exportArrayLengths).map((key) => [
    key,
    Schema.optionalKey(Schema.Array(Schema.Finite)),
  ]),
) as ArrayFields;

/**
 * Known `stats` of an export (every registry stat plus the array fields), typed by their kind.
 * Every key is optional: older or newer game versions may lack some.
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

/** The outer shape. Only this can make an import fail; problems inside `stats` are warnings. */
const Envelope = Schema.Struct({
  version: Schema.NonEmptyString,
  time: SpreadsheetSerial,
  stats: Schema.Record(Schema.String, Schema.Unknown),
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
  /**
   * One per known key with a problem. Most leave the key out of `stats`: a wrong type, not a
   * finite number, not the stat's kind (an integer), or the key appears twice. A value outside
   * the stat's min/max is used anyway; its message says so. `text` keeps them all.
   */
  readonly warnings: readonly Issue[];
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

/**
 * Longest export text, in UTF-16 code units. Even at 3 UTF-8 bytes each it stays well under
 * Firestore's 1 MiB document limit; a v2.2.20 export is about 15,000.
 */
export const MAX_EXPORT_LENGTH = 250_000;

const TOO_LONG = `This is too long to be a stats export (more than ${String(MAX_EXPORT_LENGTH)} characters).`;

const DUPLICATE = 'Key appears twice (keys are not case-sensitive)';

const USED_ANYWAY = '; used as exported, newer game versions may allow it';

/** Lowercases an object's keys. Keys that differ only by case are left out and returned. */
const lowercaseKeys = (value: Readonly<Record<string, unknown>>) => {
  const entries = Object.entries(value).map(
    ([key, v]) => [key.toLowerCase(), v] as const,
  );
  const counts = new Map<string, number>();
  for (const [key] of entries) counts.set(key, (counts.get(key) ?? 0) + 1);
  return {
    // fromEntries defines own properties, so a "__proto__" key stays plain data.
    object: Object.fromEntries(
      entries.filter(([key]) => counts.get(key) === 1),
    ),
    duplicates: [...counts].filter(([, n]) => n > 1).map(([key]) => key),
  };
};

const decodeJson = Schema.decodeUnknownResult(
  Schema.fromJsonString(Schema.Unknown),
);
const decodeEnvelope = Schema.decodeUnknownResult(Envelope);
const decodeStats = Schema.decodeUnknownResult(ExportStats);
const definitionById = new Map(statDefinitions.map((d) => [d.id, d]));

/** Per known key: its full check (with the stat's range), and the kind a value needs to be used. */
const fieldChecks = new Map(
  Object.entries(ExportStats.fields).map(([key, field]) => {
    const kind = Schema.decodeUnknownResult(field.schema);
    const definition = definitionById.get(key);
    const full =
      definition === undefined
        ? kind
        : Schema.decodeUnknownResult(statValue(definition));
    return [key, { full, kind }];
  }),
);

const knownTopKeys = new Set(Object.keys(Envelope.fields));

/**
 * One warning for a known key whose value failed. Issue paths here are "" or an index like "[3]":
 * one path gives its problems; several give their count and the first one. `note` is appended.
 */
const keyWarning = (
  key: string,
  issues: readonly Issue[],
  note = '',
): Issue => {
  const paths = [...new Set(issues.map((issue) => issue.path))];
  const first = paths[0] ?? '';
  const problems = issues
    .filter((issue) => issue.path === first)
    .map((issue) => issue.message)
    .join('; ');
  return paths.length > 1
    ? {
        path: `stats.${key}`,
        message: capLength(
          `${String(paths.length)} unusable values, first ${first}: ${problems}${note}`,
        ),
      }
    : { path: `stats.${key}${first}`, message: capLength(problems + note) };
};

/** Splits `stats` into usable known values, unknown keys and warnings (one per key). */
const sortStats = (stats: Readonly<Record<string, unknown>>) => {
  const { object, duplicates } = lowercaseKeys(stats);
  const usable: Record<string, unknown> = {};
  const unknown: string[] = [];
  const warnings: Issue[] = duplicates.map((key) => ({
    path: `stats.${key}`,
    message: DUPLICATE,
  }));
  for (const [key, value] of Object.entries(object)) {
    const checks = fieldChecks.get(key);
    if (checks === undefined) {
      unknown.push(`stats.${key}`);
      continue;
    }
    const checked = checks.full(value, decodeOptions);
    if (Result.isSuccess(checked)) {
      usable[key] = checked.success;
      continue;
    }
    // A value of the right kind is used although it is outside the range; the warning says so.
    const kind = checks.kind(value, decodeOptions);
    if (Result.isSuccess(kind)) usable[key] = kind.success;
    const note = Result.isSuccess(kind) ? USED_ANYWAY : '';
    warnings.push(keyWarning(key, toIssues(checked.failure), note));
  }
  return { usable, unknown, warnings };
};

/** {@link parseExport} as a `Result`, for code that must stay synchronous. */
export const readExport = (
  input: string,
): Result.Result<ParsedExport, ExportParseError> =>
  Result.gen(function* () {
    // trim also removes a leading UTF-8 BOM (U+FEFF).
    const text = input.trim();
    if (text.length > MAX_EXPORT_LENGTH) {
      return yield* Result.fail(
        new ExportParseError({ message: TOO_LONG, issues: [] }),
      );
    }
    const json = yield* Result.mapError(
      decodeJson(text),
      () => new ExportParseError({ message: NOT_JSON, issues: [] }),
    );
    const top = Predicate.isObject(json) ? lowercaseKeys(json) : undefined;
    if (top !== undefined && top.duplicates.length > 0) {
      const issues = top.duplicates.map((path) => ({
        path,
        message: DUPLICATE,
      }));
      return yield* Result.fail(shapeError(issues));
    }
    const envelope = yield* Result.mapError(
      decodeEnvelope(top?.object ?? json, decodeOptions),
      (error) => shapeError(toIssues(error)),
    );
    const { usable, unknown, warnings } = sortStats(envelope.stats);
    // Cannot fail: sortStats kept only values that passed their field's (kind) schema.
    const stats = yield* Result.mapError(decodeStats(usable), (error) =>
      shapeError(toIssues(error)),
    );
    return {
      text,
      version: envelope.version,
      time: envelope.time,
      exportedAt: excelSerialToIso(envelope.time),
      stats,
      unknownKeys: [
        ...Object.keys(top?.object ?? {}).filter(
          (key) => !knownTopKeys.has(key),
        ),
        ...unknown,
      ],
      warnings,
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
