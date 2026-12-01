import { Result, Schema, SchemaAST } from 'effect';
import { useContext } from 'solid-js';
import { UserContext, type UserStore } from './store';
import {
  isPlainObject,
  toolSettingsOf,
  type UserDoc,
  withToolSettings,
} from './userDoc';

export type ToolSettings<T> = readonly [
  /** Reactive: the stored entry decoded, or `defaults` while it is missing or does not decode. */
  value: () => T,
  /**
   * Saves `value` (encoded) as the tool's entry through `user.update`; a field set to `undefined`
   * is removed. False, saving nothing, when the schema rejects it, or the entry to save, with the
   * stored keys it keeps, would not decode, would not survive a save (see `savedCopy`) or would
   * take the settings map over `MAX_SETTINGS_BYTES`.
   */
  set: (value: T) => boolean,
];

/** Field names Firestore refuses: empty, or `__.*__`. */
const reservedKey = /^$|^__.*__$/s;

/** Firestore's limit on maps and arrays nested in each other, counted from the doc root. */
const MAX_DEPTH = 20;
/** Firestore's limit on a field path (`toolSettings.<id>.<key>…`, dot-joined) in UTF-8 bytes. */
const MAX_PATH_BYTES = 1500;
/** What an array level adds to a field path, as the Firestore emulator counts it. */
const ARRAY_PATH_BYTES = 4;
/**
 * Budget for the whole settings map as JSON. Firestore can count up to 4 times the JSON size (a
 * number like `1` takes 8 bytes), so the map stays under a quarter of the 1 MiB doc limit and
 * leaves the rest to the profile.
 */
const MAX_SETTINGS_BYTES = 64 * 1024;

const encoder = new TextEncoder();
const byteLength = (text: string): number => encoder.encode(text).length;

/** True when `value`, read back from JSON as `json`, is the same data. */
const sameData = (json: unknown, value: unknown): boolean => {
  if (Array.isArray(json))
    return (
      Array.isArray(value) &&
      json.length === value.length &&
      json.every(
        (item, index) =>
          Object.hasOwn(value, index) && sameData(item, value[index]),
      )
    );
  if (isPlainObject(json)) {
    if (!isPlainObject(value)) return false;
    const keys = Object.keys(value);
    return (
      keys.length === Object.keys(json).length &&
      keys.every(
        (key) => Object.hasOwn(json, key) && sameData(json[key], value[key]),
      )
    );
  }
  return Object.is(json, value);
};

/**
 * True when Firestore accepts `json` below `depth` maps and arrays and a field path of `pathBytes`:
 * no array directly holds an array, no field name is empty or `__.*__`, nesting stays within
 * `MAX_DEPTH` and every field path within `MAX_PATH_BYTES`. Otherwise it refuses the whole doc.
 */
const firestoreAccepts = (
  json: unknown,
  depth: number,
  pathBytes: number,
): boolean => {
  if (Array.isArray(json))
    return (
      depth < MAX_DEPTH &&
      json.every(
        (item) =>
          !Array.isArray(item) &&
          firestoreAccepts(item, depth + 1, pathBytes + ARRAY_PATH_BYTES),
      )
    );
  if (isPlainObject(json))
    return (
      depth < MAX_DEPTH &&
      Object.entries(json).every(([key, field]) => {
        const fieldPathBytes = pathBytes + 1 + byteLength(key);
        return (
          !reservedKey.test(key) &&
          fieldPathBytes <= MAX_PATH_BYTES &&
          firestoreAccepts(field, depth + 1, fieldPathBytes)
        );
      })
    );
  return true;
};

/**
 * `entry` read back from JSON, detached from the caller's objects, when a save keeps it as is and
 * Firestore accepts it as tool `id`'s entry (see `firestoreAccepts`). `undefined` otherwise:
 * for `undefined`, NaN, ±Infinity, -0, sparse array slots, cycles, Dates, Maps and class
 * instances, the tool would read its defaults after a reload, or sync would stop.
 */
const savedCopy = (entry: unknown, id: string): unknown => {
  try {
    const json: unknown = JSON.parse(JSON.stringify(entry));
    return sameData(json, entry) &&
      firestoreAccepts(json, 1, byteLength(`toolSettings.${id}`))
      ? json
      : undefined;
  } catch {
    return undefined;
  }
};

/**
 * A struct schema (`Schema.Struct`, optionally with checks or annotations). Its fields are the
 * entry's top-level keys the tool owns; unions and records may appear inside fields.
 */
export type SettingsSchema<T, E> = Schema.Codec<T, E> & {
  readonly fields: Schema.Struct.Fields;
  readonly ast: SchemaAST.Objects;
};

/**
 * The saved settings of tool `id`, decoded with the tool's own `schema`. An entry that does not
 * decode is left as stored until the tool saves a new value.
 *
 * A save keeps the stored entry's top-level keys that `schema`'s struct does not declare (a newer
 * app version's fields), even when the entry does not decode, so an older version never deletes
 * them. Keys the struct declares are written as encoded: one the value leaves out or sets to
 * `undefined` is removed.
 */
export const toolSettings = <T, E>(
  user: UserStore,
  id: string,
  schema: SettingsSchema<T, E>,
  defaults: T,
): ToolSettings<T> => {
  const decode = Schema.decodeUnknownResult(schema);
  const encode = Schema.encodeResult(schema);
  /** `undefined` when the tool has no entry (never a stored value: saves drop `undefined`). */
  const entryOf = (doc: UserDoc): unknown => {
    const settings = toolSettingsOf(doc);
    return Object.hasOwn(settings, id) ? settings[id] : undefined;
  };
  /**
   * `encoded` without its `undefined` fields (cleared), plus the keys of `entry` that the schema's
   * struct does not declare.
   */
  const toEntry = (entry: unknown, encoded: unknown): unknown => {
    if (!isPlainObject(encoded)) return encoded;
    const unknown = isPlainObject(entry)
      ? Object.entries(entry).filter(
          ([key]) => !Object.hasOwn(schema.fields, key),
        )
      : [];
    const set = Object.entries(encoded).filter(
      ([, field]) => field !== undefined,
    );
    return Object.fromEntries([...unknown, ...set]);
  };
  return [
    () => {
      const entry = entryOf(user.doc);
      if (entry === undefined) return defaults;
      return Result.getOrElse(decode(entry), () => defaults);
    },
    (value) => {
      const encoded = encode(value);
      if (Result.isFailure(encoded)) return false;
      const doc = user.current();
      const next = savedCopy(toEntry(entryOf(doc), encoded.success), id);
      // Dropping `undefined` fields can remove a key the schema requires.
      if (next === undefined || Result.isFailure(decode(next))) return false;
      const settings = { ...toolSettingsOf(doc), [id]: next };
      if (byteLength(JSON.stringify(settings)) > MAX_SETTINGS_BYTES)
        return false;
      user.update((current) => withToolSettings(current, id, next));
      return true;
    },
  ];
};

/** `toolSettings` for the signed-in (or local) user's doc. Call it in a tool's component. */
export const useToolSettings = <T, E>(
  id: string,
  schema: SettingsSchema<T, E>,
  defaults: T,
): ToolSettings<T> =>
  toolSettings(useContext(UserContext), id, schema, defaults);
