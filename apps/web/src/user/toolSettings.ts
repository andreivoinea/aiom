import { Result, Schema } from 'effect';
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
   * Saves `value` (encoded) as the tool's entry through `user.update`. False, saving nothing, when
   * the schema rejects it or its encoded form would not survive a save (see `survivesSave`).
   */
  set: (value: T) => boolean,
];

/** True when `value`, read back from JSON as `json`, is the same data. No array may hold an array. */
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
        (key) => Object.hasOwn(json, key) && sameData(json[key], value[key]),
      )
    );
  }
  return json === value;
};

/**
 * True when a save keeps `value` as is: JSON reads it back unchanged and no array directly holds
 * an array (Firestore refuses the whole doc then). False for `undefined`, NaN, ±Infinity, sparse
 * array slots, cycles, Dates, Maps and class instances: the tool would read its defaults after a
 * reload, or sync would stop.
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
 * The saved settings of tool `id`, decoded with the tool's own `schema`. An entry that does not
 * decode is left as stored until the tool saves a new value.
 *
 * A save keeps the stored entry's top-level keys that `schema` drops (a newer app version's
 * fields), so an older version never deletes them. Keys `schema` knows are written as encoded:
 * one the value leaves out is removed.
 */
export const toolSettings = <T, E>(
  user: UserStore,
  id: string,
  schema: Schema.Codec<T, E>,
  defaults: T,
): ToolSettings<T> => {
  const decode = Schema.decodeUnknownResult(schema);
  const encode = Schema.encodeResult(schema);
  /** `undefined` when the tool has no entry (never a stored value: saves drop `undefined`). */
  const entryOf = (doc: UserDoc): unknown => {
    const settings = toolSettingsOf(doc);
    return Object.hasOwn(settings, id) ? settings[id] : undefined;
  };
  /** `encoded` plus the keys of `entry` that this schema drops on a decode and encode. */
  const withUnknownKeys = (entry: unknown, encoded: unknown): unknown => {
    if (!isPlainObject(entry) || !isPlainObject(encoded)) return encoded;
    const known = Result.flatMap(decode(entry), encode);
    if (Result.isFailure(known) || !isPlainObject(known.success))
      return encoded;
    const kept = known.success;
    const unknown = Object.entries(entry).filter(
      ([key]) => !Object.hasOwn(kept, key),
    );
    return { ...Object.fromEntries(unknown), ...encoded };
  };
  return [
    () => {
      const entry = entryOf(user.doc);
      if (entry === undefined) return defaults;
      return Result.getOrElse(decode(entry), () => defaults);
    },
    (value) => {
      const encoded = encode(value);
      if (Result.isFailure(encoded) || !survivesSave(encoded.success))
        return false;
      const next = withUnknownKeys(entryOf(user.current()), encoded.success);
      user.update((doc) => withToolSettings(doc, id, next));
      return true;
    },
  ];
};

/** `toolSettings` for the signed-in (or local) user's doc. Call it in a tool's component. */
export const useToolSettings = <T, E>(
  id: string,
  schema: Schema.Codec<T, E>,
  defaults: T,
): ToolSettings<T> =>
  toolSettings(useContext(UserContext), id, schema, defaults);
