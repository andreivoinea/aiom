import {
  formatNumber,
  parseNumber,
  type StatDefinition,
  type StatValue,
} from '@aiom/engine';

/** What a manual stat input holds: clear the value, set it, or text that is not a value. */
export type StatInput =
  | { readonly kind: 'clear' }
  | { readonly kind: 'set'; readonly value: StatValue }
  | { readonly kind: 'error'; readonly message: string };

/**
 * Reads a manual stat input. Numbers take the game's suffixes (`1.5k`). An empty input clears.
 * Kind and range are checked by the engine when the value is set.
 */
export const parseStatInput = (
  definition: Pick<StatDefinition, 'kind'>,
  raw: string,
): StatInput => {
  const text = raw.trim();
  if (text === '') return { kind: 'clear' };
  if (definition.kind === 'boolean') {
    if (text === 'true' || text === 'false')
      return { kind: 'set', value: text === 'true' };
    return { kind: 'error', message: 'Choose yes or no.' };
  }
  const value = parseNumber(text);
  return value === undefined
    ? { kind: 'error', message: 'Enter a number, e.g. 1500 or 1.5k.' }
    : { kind: 'set', value };
};

const rangeText = (min: number | undefined, max: number | undefined) => {
  if (min !== undefined && max !== undefined)
    return `${String(min)} to ${String(max)}`;
  if (min !== undefined) return `at least ${String(min)}`;
  return max === undefined ? '' : `at most ${String(max)}`;
};

/** The stat's allowed values as a short hint, e.g. `whole number, 0 to 3`; empty when any number goes. */
export const rangeHint = ({
  kind,
  min,
  max,
}: Pick<StatDefinition, 'kind' | 'min' | 'max'>): string =>
  [kind === 'integer' ? 'whole number' : '', rangeText(min, max)]
    .filter((part) => part !== '')
    .join(', ');

/** A value as shown on the page: yes/no, or the number in game notation. */
export const formatStat = (value: StatValue): string => {
  if (typeof value === 'boolean') return value ? 'Yes' : 'No';
  return formatNumber(value, 'suffix', 6);
};

/** A value as an input holds it: exact, so editing it changes nothing by accident. */
export const inputText = (value: StatValue): string => String(value);

/** True when every word of `query` is in the stat's label or id (case-insensitive). */
export const matchesQuery = (
  { id, label }: Pick<StatDefinition, 'id' | 'label'>,
  query: string,
): boolean => {
  const haystack = `${label} ${id}`.toLowerCase();
  return query
    .toLowerCase()
    .split(/\s+/u)
    .every((word) => haystack.includes(word));
};
