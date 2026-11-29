import { costAt, type CostSpec } from '../core/cost';

/**
 * Skill Points and their gem price for buying `level` of a skill: gems = points × the Store's
 * price of one skill point (Module:SkillTree). Throws a RangeError outside the skill's levels.
 */
export function skillLevelCost(
  cost: CostSpec,
  level: number,
  gemPrice: number,
): { readonly points: number; readonly gems: number } {
  if (!Number.isFinite(gemPrice) || gemPrice <= 0) {
    throw new RangeError(`gemPrice ${String(gemPrice)} must be above 0`);
  }
  const points = costAt(cost, level).find(
    (c) => c.resource === 'Skill Points',
  )?.amount;
  if (points === undefined) {
    throw new RangeError(`level ${String(level)} has no Skill Points cost`);
  }
  return { points, gems: points * gemPrice };
}
