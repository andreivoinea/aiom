import type { Ore, OreValueSpec } from '@aiom/data';
import { costTable } from '../core/cost';
import { piecewiseAt } from '../core/piecewise';
import { roundHalfUp } from '../core/round';

export interface OreValues {
  readonly ore: string;
  /** Rock health, including the ore's own `Health +N%` modifier. */
  readonly health: number;
  /** Experience per rock, before Experience Gain. */
  readonly xp: number;
  /** Gold coins per ore, before Ore Sell Price Multiplier. */
  readonly sellPrice: number;
  /** Ores per bar, before Bar Craft Cost. */
  readonly barCost: number;
}

/** Each ore's health step is ×2.5 on the one before, kept to a multiple of 5. */
const HEALTH_GROWTH = 2.5;
const HEALTH_MULTIPLE = 5;

/** XP growth on the ore before: 2.5, falling by 1/15 per ore down to 1, plus any increases. */
function xpGrowth(previousIndex: number, increases: number): number {
  return Math.max(2.5 - previousIndex / 15, 1) + increases;
}

/** Sell price before its multiplier: start + 0.03·i + i(i − 1)/200 at `jsonIndex` i. */
function sellBase(start: number, index: number): number {
  return start + 0.03 * index + (index * (index - 1)) / 200;
}

/** `+N%` from the ore's own `Health` modifier, in percentage points. */
function healthBonus(ore: Ore): number {
  const modifier = ore.modifier;
  if (modifier?.kind !== 'effect') return 0;
  const { stat, operator, unit, value } = modifier.effect;
  return stat === 'Health' && operator === '+' && unit === '%' ? value : 0;
}

/** Spec entries by ore id. Throws on an ore not in `ores` or a second entry for one ore. */
function byOre<T extends { readonly ore: string }>(
  entries: readonly T[],
  ores: readonly Ore[],
): ReadonlyMap<string, T> {
  const ids = new Set(ores.map((ore) => ore.id));
  const map = new Map<string, T>();
  for (const entry of entries) {
    if (!ids.has(entry.ore) || map.has(entry.ore)) {
      throw new RangeError(`unknown or duplicate ore ${entry.ore} in the spec`);
    }
    map.set(entry.ore, entry);
  }
  return map;
}

/**
 * Base health, XP, sell price and bar cost of every ore. Each ore after the first derives from
 * the one before it, so `ores` must be the whole list in `jsonIndex` order (0, 1, 2, …).
 * The health step uses the previous ore's health before its own `Health` modifier.
 */
export function oreValues(
  ores: readonly Ore[],
  spec: OreValueSpec,
): OreValues[] {
  ores.forEach((ore, index) => {
    if (ore.jsonIndex !== index) {
      throw new RangeError(
        `ore ${ore.id} has jsonIndex ${String(ore.jsonIndex)} at position ${String(index)}`,
      );
    }
  });
  const factors = byOre(spec.health.factors, ores);
  const increases = byOre(spec.xp.growthIncreases, ores);
  const barCosts = costTable(spec.barCost);
  let health = spec.health.start;
  let xp = spec.xp.start;
  let growthIncrease = 0;
  return ores.map((ore, index) => {
    if (index > 0) {
      health =
        Math.floor(roundHalfUp(health * HEALTH_GROWTH) / HEALTH_MULTIPLE) *
        HEALTH_MULTIPLE *
        (factors.get(ore.id)?.factor ?? 1);
      xp *= xpGrowth(index - 1, growthIncrease);
    }
    growthIncrease += increases.get(ore.id)?.increase ?? 0;
    const multiplier = piecewiseAt(spec.sellPrice.multiplier, index);
    const barCost = barCosts[index]?.costs[0]?.amount;
    if (multiplier === undefined || barCost === undefined) {
      throw new RangeError(`no sell multiplier or bar cost for ore ${ore.id}`);
    }
    return {
      ore: ore.id,
      health: health * (1 + healthBonus(ore) / 100),
      xp,
      sellPrice: sellBase(spec.sellPrice.start, index) * multiplier,
      barCost,
    };
  });
}
