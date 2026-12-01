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
   * is removed. False, saving nothing, when the schema rejects it or the entry to save, with the
   * stored keys it keeps, would not survive a save (see `survivesSave`).
   */
  set: (value: T) => boolean,
];

/** Field names Firestore refuses: empty, or `__.*__`. */
const reservedKey = /^$|^__.*__$/s;

/**
 * True when `value`, read back from JSON as `json`, is the same data. No array may hold an array
 * and no field name may be one Firestore refuses.
 */
const sameData = (json: unknown, value: unknown): boolean => {
  if (Array.isArray(json))
    return (
      Array.isArray(value) &&
      json.length === value.length &&
      json.every(
        (item, index) =>
          !Array.isArray(item) &&
          Object.hasOwn(value, index) &&
          sameData(item, value[index]),
      )
    );
  if (isPlainObject(json)) {
    if (!isPlainObject(value)) return false;
    const keys = Object.keys(value);
    return (
      keys.length === Object.keys(json).length &&
      keys.every(
        (key) =>
          !reservedKey.test(key) &&
          Object.hasOwn(json, key) &&
          sameData(json[key], value[key]),
      )
    );
  }
  return Object.is(json, value);
};

/**
 * True when a save keeps `value` as is: JSON reads it back unchanged, no array directly holds an
 * array and no field name is empty or `__.*__` (Firestore refuses the whole doc then). False for
 * `undefined`, NaN, ±Infinity, -0, sparse array slots, cycles, Dates, Maps and class instances: the
 * tool would read its defaults after a reload, or sync would stop.
 */
const survivesSave = (value: unknown): boolean => {
  try {
    const json: unknown = JSON.parse(JSON.stringify(value));
    return sameData(json, value);
  } catch {
    return false;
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
      const next = toEntry(entryOf(user.current()), encoded.success);
      if (!survivesSave(next)) return false;
      user.update((doc) => withToolSettings(doc, id, next));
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
