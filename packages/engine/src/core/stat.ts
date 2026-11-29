import { StatEffect, StatSource } from '@aiom/data';

// The model follows the Module:StatSource code (rev 32016: `value`, `Source:resolve`,
// `Stat:resolve`). Its /doc (rev 29859) and the Module:Cards / Module:Fishing callers describe a
// different, unfinished model: per-level gain lists (card tiers `1.5x, 2x, 4x`) and ops
// base/add/mul/post/set. Gain-list tiers must be resolved into a StatSource by the caller
// (bypassing effectAt); `post` is not supported.

export { StatEffect, StatSource };

/**
 * The source an effect produces at `level` (Module:StatSource `value`): add gain·level,
 * multiply 1 + gain·level, set gain, times an ungrouped multiply of gain·level. For add, multiply
 * and set, level 0 means not owned: no source. The level of `times` is a count (legendary fish,
 * Highest Stage), so a count of 0 gives ×0; callers omit `times` effects of things the player
 * does not own. A negative level or count gives no source. Fractional levels are fine (`per`
 * scaling); a non-finite level throws a RangeError.
 */
export function effectAt(
  effect: StatEffect,
  level: number,
): StatSource | undefined {
  if (!Number.isFinite(level)) {
    throw new RangeError(`level ${String(level)} must be finite`);
  }
  if (level < 0) return undefined;
  const { stat, gain } = effect;
  if (effect.operation === 'times') {
    return { stat, operation: 'multiply', value: gain * level };
  }
  if (level === 0) return undefined;
  switch (effect.operation) {
    case 'add':
      return { stat, operation: 'add', value: gain * level };
    case 'set':
      return { stat, operation: 'set', value: gain };
    case 'multiply':
      // Built field by field so line flags such as `itemUpgrade` don't leak into the source.
      return {
        stat,
        operation: 'multiply',
        ...(effect.group === undefined ? {} : { group: effect.group }),
        value: 1 + gain * level,
      };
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
      // The first factor seeds its group as is: 1 + 0.2 − 1 would give 0.19999999999999996.
      const factor = groups.get(source.group);
      groups.set(
        source.group,
        factor === undefined ? source.value : factor + source.value - 1,
      );
    }
  }
  for (const factor of groups.values()) product *= factor;
  return sum * product;
}
