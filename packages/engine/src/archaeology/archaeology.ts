import {
  type ArchAscension,
  archAscensionCostFactors,
  archLevelXp,
  idolCraftingCost,
} from '@aiom/data';
import { type CostSpec, costAt } from '../core/cost';

const GEMS = 'Gems';

/**
 * The cost series of an upgrade sold from ascension `from`, re-priced for ascension `to`
 * (Module:Archaeology `cost`): every base and replaced cost is multiplied by
 * factor[to] / factor[from], gem factors for a gem upgrade, fragment factors otherwise. Gem
 * prices are capped only at Ascension 0. `cost` must be the series at `from`.
 */
export function ascendedCost(
  cost: CostSpec,
  from: ArchAscension,
  to: ArchAscension,
): CostSpec {
  if (to < from) {
    throw new RangeError(
      `an upgrade sold from ascension ${String(from)} has no price at ${String(to)}`,
    );
  }
  const gems = cost.resources.some((r) => r.resource === GEMS);
  const factors = gems
    ? archAscensionCostFactors.gems
    : archAscensionCostFactors.fragments;
  const factor = factors[to] / factors[from];
  const priced: CostSpec = {
    maxLevel: cost.maxLevel,
    ...(cost.startingLevelOffset !== undefined && {
      startingLevelOffset: cost.startingLevelOffset,
    }),
    resources: mapResources(cost.resources, (r) => ({
      ...r,
      base: r.base * factor,
      ...(r.costOverrides && {
        costOverrides: r.costOverrides.map((o) => ({
          ...o,
          cost: o.cost * factor,
        })),
      }),
    })),
    scaling: cost.scaling,
    rounding: cost.rounding,
  };
  return gems && to === 0
    ? { ...priced, maxCost: archAscensionCostFactors.gemMaxCostAtAscension0 }
    : priced;
}

function mapResources<T, U>(
  [first, ...rest]: readonly [T, ...T[]],
  f: (value: T) => U,
): [U, ...U[]] {
  return [f(first), ...rest.map(f)];
}

/** Archaeology seconds one lootbug banks before its multiplier (Lootbugs rev 31651, Gem Buffs). */
export function lootbugArchSeconds(
  ascension: ArchAscension,
  highestStage: number,
): number {
  if (!Number.isFinite(highestStage) || highestStage < 0) {
    throw new RangeError(
      `highest stage ${String(highestStage)} must be a non-negative number`,
    );
  }
  if (ascension === 0) return 600;
  return 2 * Math.min(highestStage, 200) + 6;
}

/**
 * Experience to go from Archaeology `level` to `level + 1`. The article gives 10 × 1.2^(level+1)
 * (D10); Archaeology/Costs prices the level being reached, so that is its row `level + 1`.
 */
export function archLevelUpXp(level: number): number {
  const [xp] = costAt(archLevelXp, level + 1);
  if (xp === undefined) throw new Error('archLevelXp has no resource');
  return xp.amount;
}

/**
 * Fragments for the next idol of a rarity when `owned` idols of it were crafted
 * (Archaeology/Costs "Idol Crafting Cost"). The price stops rising at its cap, which holds for
 * every later idol (Archaeology: idol costs cap out at 999).
 */
export function idolCost(owned: number): number {
  if (!Number.isInteger(owned) || owned < 0) {
    throw new RangeError(
      `owned ${String(owned)} must be a non-negative integer`,
    );
  }
  if (owned >= idolCraftingCost.maxLevel) {
    if (idolCraftingCost.maxCost === undefined) {
      throw new Error('idolCraftingCost has no maxCost');
    }
    return idolCraftingCost.maxCost;
  }
  const [cost] = costAt(idolCraftingCost, owned + 1);
  if (cost === undefined) throw new Error('idolCraftingCost has no resource');
  return cost.amount;
}
