import { Schema } from 'effect';

/**
 * - `add`: added to the stat's base.
 * - `multiply`: multiplies the total. Multipliers sharing a `group` (a game menu) add their
 *   bonuses first: 1.5 and 1.5 in one group give 2, in two groups 2.25 (Stats page).
 * - `set`: replaces the result.
 */
export const StatOperation = Schema.Literals(['add', 'multiply', 'set']);
export type StatOperation = typeof StatOperation.Type;

const StatFields = {
  stat: Schema.NonEmptyString,
  operation: StatOperation,
  /** Only used by `multiply`. Ungrouped multipliers each multiply on their own. */
  group: Schema.optionalKey(Schema.NonEmptyString),
};

/** One contribution to a stat, already resolved: an amount, a factor, or the set value. */
export const StatSource = Schema.Struct({
  ...StatFields,
  value: Schema.Finite,
});
export type StatSource = typeof StatSource.Type;

/**
 * What one level of an upgrade/card/etc. contributes. `gain` per level is the amount for `add`,
 * the bonus for `multiply` (`1.5x` → 0.5, `+3%` → 0.03), and the value itself for `set`.
 */
export const StatEffect = Schema.Struct({ ...StatFields, gain: Schema.Finite });
export type StatEffect = typeof StatEffect.Type;

/**
 * The source an effect produces at `level` (Module:StatSource `value`): add gain·level,
 * multiply 1 + gain·level, set gain. Level 0 means not owned: no source.
 */
export function effectAt(
  effect: StatEffect,
  level: number,
): StatSource | undefined {
  if (level <= 0) return undefined;
  const { gain, ...fields } = effect;
  switch (effect.operation) {
    case 'add':
      return { ...fields, value: gain * level };
    case 'multiply':
      return { ...fields, value: 1 + gain * level };
    case 'set':
      return { ...fields, value: gain };
  }
}

/**
 * Final value of `stat` (Module:StatSource `Stat:resolve`):
 * (base + Σ add) × Π groups (1 + Σ (factor − 1)) × Π ungrouped factors.
 * The first `set` source wins outright. Sources for other stats are ignored.
 */
export function statTotal(
  stat: string,
  base: number,
  sources: readonly StatSource[],
): number {
  const own = sources.filter((s) => s.stat === stat);
  const set = own.find((s) => s.operation === 'set');
  if (set !== undefined) return set.value;
  let sum = base;
  let product = 1;
  const groups = new Map<string, number>();
  for (const source of own) {
    if (source.operation === 'add') {
      sum += source.value;
    } else if (source.group === undefined) {
      product *= source.value;
    } else {
      groups.set(
        source.group,
        (groups.get(source.group) ?? 1) + source.value - 1,
      );
    }
  }
  for (const factor of groups.values()) product *= factor;
  return sum * product;
}
