import { Result, Schema } from 'effect';
import { useContext } from 'solid-js';
import { UserContext, type UserStore } from './store';
import { toolSettingsOf, type UserDoc, withToolSettings } from './userDoc';

export type ToolSettings<T> = readonly [
  /** Reactive: the stored entry decoded, or `defaults` while it is missing or does not decode. */
  value: () => T,
  /** Saves `value` (encoded) as the tool's entry through `user.update`. */
  set: (value: T) => void,
];

/**
 * The saved settings of tool `id`, decoded with the tool's own `schema`. An entry that does not
 * decode is left as stored until the tool saves a new value.
 */
export const toolSettings = <T, E>(
  user: UserStore,
  id: string,
  schema: Schema.Codec<T, E>,
  defaults: T,
): ToolSettings<T> => {
  const decode = Schema.decodeUnknownResult(schema);
  const encode = Schema.encodeSync(schema);
  /** `undefined` when the tool has no entry (never a stored value: saves drop `undefined`). */
  const entryOf = (doc: UserDoc): unknown => {
    const settings = toolSettingsOf(doc);
    return Object.hasOwn(settings, id) ? settings[id] : undefined;
  };
  return [
    () => {
      const entry = entryOf(user.doc);
      if (entry === undefined) return defaults;
      return Result.getOrElse(decode(entry), () => defaults);
    },
    (value) => {
      user.update((doc) => withToolSettings(doc, id, encode(value)));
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
