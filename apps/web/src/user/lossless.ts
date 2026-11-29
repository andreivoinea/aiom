/**
 * A JSON form that keeps what `JSON.stringify` changes: numbers JSON has no literal for (NaN,
 * ±Infinity, -0; Firestore stores them all) and values written through `toJSON`, such as
 * Firestore's Timestamp, which would read back as plain objects. Each becomes an object with one
 * tag key. A plain object whose only key is a tag is wrapped in `$object`, so each value reads back
 * as it was.
 */
const NUMBER = '$number';
const TO_JSON = '$toJSON';
const OBJECT = '$object';
const tags: ReadonlySet<string> = new Set([NUMBER, TO_JSON, OBJECT]);

const hasToJson = (
  value: object,
): value is { readonly toJSON: () => unknown } =>
  'toJSON' in value && typeof value.toJSON === 'function';

const mapValues = (object: object, map: (value: unknown) => unknown) =>
  Object.fromEntries(
    Object.entries(object).map(([key, value]) => [key, map(value)]),
  );

/** `value`, a JSON value apart from what the module comment lists, ready for `JSON.stringify`. */
export const toLossless = (value: unknown): unknown => {
  if (typeof value === 'number') {
    if (Object.is(value, -0)) return { [NUMBER]: '-0' };
    return Number.isFinite(value) ? value : { [NUMBER]: String(value) };
  }
  if (value === null || typeof value !== 'object') return value;
  if (Array.isArray(value)) return value.map(toLossless);
  if (hasToJson(value)) return { [TO_JSON]: toLossless(value.toJSON()) };
  const object = mapValues(value, toLossless);
  const keys = Object.keys(object);
  return keys.length === 1 && keys.every((key) => tags.has(key))
    ? { [OBJECT]: object }
    : object;
};

/** The value `toLossless` made `json` from. `revive` turns each `toJSON` result back into its value. */
export const fromLossless = (
  json: unknown,
  revive: (json: unknown) => unknown,
): unknown => {
  const read = (value: unknown) => fromLossless(value, revive);
  if (json === null || typeof json !== 'object') return json;
  if (Array.isArray(json)) return json.map(read);
  const entries: readonly (readonly [string, unknown])[] = Object.entries(json);
  const [first, ...rest] = entries;
  if (first !== undefined && rest.length === 0) {
    const [key, inner] = first;
    if (key === NUMBER && typeof inner === 'string') return Number(inner);
    if (key === TO_JSON) return revive(read(inner));
    if (key === OBJECT && inner !== null && typeof inner === 'object')
      return mapValues(inner, read);
  }
  return mapValues(json, read);
};
