import { isNewerProfileData } from '@aiom/engine';
import { Result, Schema } from 'effect';

/** A UTC timestamp as produced by `Date.prototype.toISOString`. */
const IsoTimestamp = Schema.String.check(
  Schema.isPattern(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/, {
    expected: 'an ISO 8601 UTC timestamp',
  }),
  // Date.parse rolls impossible dates over (Feb 30 is Mar 2): only a round trip proves it real.
  Schema.makeFilter(
    (value) => {
      const date = new Date(value);
      return !Number.isNaN(date.getTime()) && date.toISOString() === value;
    },
    { expected: 'a real date' },
  ),
);

/** Any value but `undefined`, which JSON drops: the key would be missing after a save. */
const Present = Schema.Unknown.check(
  Schema.makeFilter((value) => value !== undefined, {
    expected: 'a value other than undefined',
  }),
);

/** The doc shape this version writes. A newer version's doc is read, never written over. */
const USER_DOC_VERSION = 1;

/**
 * Everything AIOM keeps for one user, in this browser and (signed in) in the cloud.
 * Keys this version does not know are kept: a newer app on another device must not lose data.
 */
export const UserDoc = Schema.StructWithRest(
  Schema.Struct({
    /** Newer versions are decoded with this version's fields (D42): see `isNewerDoc`. */
    schemaVersion: Schema.Int.check(Schema.isGreaterThanOrEqualTo(1)),
    /** Tool ids. Ids this version does not ship are kept and ignored. */
    enabledTools: Schema.Array(Schema.String),
    /** Owned by @aiom/engine; opaque here. `null` until the user adds stats. */
    profile: Present,
    updatedAt: IsoTimestamp,
    /**
     * Each tool's saved choices by tool id. Opaque here, so a malformed map never makes the doc
     * unreadable: `toolSettingsOf` reads it and each tool decodes its own entry.
     */
    toolSettings: Schema.optionalKey(Schema.Unknown),
  }),
  [Schema.Record(Schema.String, Schema.Unknown)],
);
export type UserDoc = typeof UserDoc.Type;

/** `undefined` when the input is not a UserDoc this version can read. */
export const decodeUserDoc = (input: unknown): UserDoc | undefined =>
  Result.getOrUndefined(Schema.decodeUnknownResult(UserDoc)(input));

/** Saved by a newer version: this version reads it but never changes, saves or uploads it (D21). */
export const isNewerDoc = (doc: UserDoc): boolean =>
  doc.schemaVersion > USER_DOC_VERSION;

/** The doc or its profile was saved by a newer version: this version never changes it (D21). */
export const hasNewerData = (doc: UserDoc): boolean =>
  isNewerDoc(doc) || isNewerProfileData(doc.profile);

/** Dated at the epoch so it never wins against saved data. */
export const emptyUserDoc = (): UserDoc => ({
  schemaVersion: USER_DOC_VERSION,
  enabledTools: [],
  profile: null,
  updatedAt: new Date(0).toISOString(),
});

/**
 * The `updatedAt` for a change made at `now`. Always later than `previous`, so an edit wins
 * against the data it was based on even when this device's clock runs behind.
 */
export const nextUpdatedAt = (previous: string, now: Date): string =>
  new Date(Math.max(now.getTime(), Date.parse(previous) + 1)).toISOString();

/** Returns `doc` itself when nothing changes. */
export const withToolEnabled = (
  doc: UserDoc,
  id: string,
  enabled: boolean,
): UserDoc => {
  if (doc.enabledTools.includes(id) === enabled) return doc;
  const others = doc.enabledTools.filter((tool) => tool !== id);
  return { ...doc, enabledTools: enabled ? [...others, id] : others };
};

/**
 * Moves tool `id` one place earlier (`-1`) or later (`1`) among the tools the dashboard shows: each
 * id once, in first occurrence order, only those `shown` accepts. It swaps the two first
 * occurrences; other ids (unknown, repeated) keep their index. Only adjacent moves: a longer one
 * could put a repeat ahead of the moved id. Returns `doc` itself at either end or for an id not shown.
 */
export const withToolMoved = (
  doc: UserDoc,
  id: string,
  delta: -1 | 1,
  shown: (id: string) => boolean,
): UserDoc => {
  const slots: number[] = [];
  const order: string[] = [];
  doc.enabledTools.forEach((tool, index) => {
    if (order.includes(tool) || !shown(tool)) return;
    slots.push(index);
    order.push(tool);
  });
  const at = order.indexOf(id);
  const from = slots[at];
  const to = slots[at + delta];
  const other = order[at + delta];
  if (from === undefined || to === undefined || other === undefined) return doc;
  const enabledTools = [...doc.enabledTools];
  enabledTools[from] = other;
  enabledTools[to] = id;
  return { ...doc, enabledTools };
};

/** An object literal or `Object.create(null)`: not an array, Date, Map or class instance. */
export const isPlainObject = (
  value: unknown,
): value is Readonly<Record<string, unknown>> => {
  if (value === null || typeof value !== 'object') return false;
  const prototype: unknown = Object.getPrototypeOf(value);
  return prototype === Object.prototype || prototype === null;
};

/** JSON with object keys sorted, so key order never matters. */
const canonical = (value: unknown): string =>
  JSON.stringify(value, (_key, field: unknown) =>
    isPlainObject(field)
      ? Object.fromEntries(
          Object.entries(field).sort(([a], [b]) => (a < b ? -1 : 1)),
        )
      : field,
  );

/** The same data apart from `updatedAt`. Key order is ignored: Firestore does not keep it. */
export const sameContent = (a: UserDoc, b: UserDoc): boolean =>
  canonical({ ...a, updatedAt: null }) === canonical({ ...b, updatedAt: null });

/** The tool settings map; empty when missing or malformed (kept as stored until a settings write). */
export const toolSettingsOf = (
  doc: UserDoc,
): Readonly<Record<string, unknown>> =>
  isPlainObject(doc.toolSettings) ? doc.toolSettings : {};

/**
 * Returns `doc` itself when the stored entry already has this content. A malformed map is
 * replaced by one holding only this entry.
 */
export const withToolSettings = (
  doc: UserDoc,
  id: string,
  value: unknown,
): UserDoc => {
  const settings = toolSettingsOf(doc);
  if (canonical(settings[id]) === canonical(value)) return doc;
  return { ...doc, toolSettings: { ...settings, [id]: value } };
};
