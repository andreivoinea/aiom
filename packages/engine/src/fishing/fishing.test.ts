import {
  enhancementCosts,
  fishingUpgradeCosts,
  fishingUpgrades,
  noticeUpgradeCosts,
} from '@aiom/data';
import { Schema } from 'effect';
import { describe, expect, it } from 'vitest';
import { CostSpec, costAt } from '../core/cost';
import { piecewiseAt } from '../core/piecewise';
import {
  catchChance,
  legendaryCatchChance,
  noticeCostCapMultiplier,
  noticeRareItemChances,
} from './fishing';

describe('fishing cost data', () => {
  it('decodes every series with the engine CostSpec', () => {
    for (const { cost } of [
      ...fishingUpgradeCosts,
      ...enhancementCosts,
      ...noticeUpgradeCosts,
    ]) {
      expect(() => Schema.decodeUnknownSync(CostSpec)(cost)).not.toThrow();
    }
  });

  it('applies the overrides and the enhancement cap', () => {
    // Fishing/Fishing Upgrade Costs rev 29898: Fishing Rod level 51 is 1564000 Sturgem.
    const rod = fishingUpgradeCosts[0]?.cost;
    if (rod === undefined) throw new Error('no fishing upgrade costs');
    expect(costAt(rod, 51)).toEqual([{ resource: 'Sturgem', amount: 1564000 }]);
    expect(costAt(rod, 3)[0]?.resource).toBe('Bass');
    // Fishing/Enhance Upgrade Costs rev 29896: Fish Multiplier 500 + 500 per level, at most 99999.
    const fishMultiplier = enhancementCosts[0]?.cost;
    if (fishMultiplier === undefined) throw new Error('no enhancement costs');
    expect(costAt(fishMultiplier, 2)).toEqual([
      { resource: 'Gems', amount: 1000 },
    ]);
    expect(costAt(fishMultiplier, 255)).toEqual([
      { resource: 'Gems', amount: 99999 },
    ]);
  });
});

describe('fishing rod power', () => {
  it('reads level L at index L: 125 at level 17, 145 at 18', () => {
    // Owner in-game, 2026-11-29 (D38): base rod power goes from 125 to 145 at levels 17 → 18.
    const rod = fishingUpgrades.find((u) => u.id === 'fish_upgrade_0');
    const values = rod?.levelValues;
    if (values === undefined) throw new Error('no rod level values');
    const power = (level: number) =>
      Math.round((piecewiseAt(values.values, level) ?? NaN) / values.roundTo) *
      values.roundTo;
    expect(power(17)).toBe(125);
    expect(power(18)).toBe(145);
  });
});

describe('catchChance', () => {
  // Fishing rev 32306: 100 × dock power ÷ fish power, up to 999%.
  it('scales with dock power and stops at 999%', () => {
    expect(catchChance(342, 100)).toBe(342);
    expect(catchChance(50, 200)).toBe(25);
    expect(catchChance(1e6, 100)).toBe(999);
  });

  it('rejects a fish without power', () => {
    expect(() => catchChance(1, 0)).toThrow(RangeError);
  });

  it('rejects an infinite fish power', () => {
    expect(() => catchChance(100, Infinity)).toThrow(RangeError);
  });
});

describe('legendaryCatchChance', () => {
  // Fishing rev 32306: 1/150k per 100% on the last fish, at most 9/150k (about 0.006%), 81k
  // with the Angler Drone.
  it('counts full hundreds of catch chance, up to nine', () => {
    expect(legendaryCatchChance(99)).toBe(0);
    expect(legendaryCatchChance(342)).toBe(3 / 150_000);
    expect(legendaryCatchChance(999) * 100).toBeCloseTo(0.006, 6);
    expect(legendaryCatchChance(999, 81_000)).toBe(9 / 81_000);
  });

  it('rejects an infinite denominator', () => {
    expect(() => legendaryCatchChance(500, Infinity)).toThrow(RangeError);
  });
});

describe('noticeCostCapMultiplier', () => {
  // Fishing rev 32306, Notice Cost Caps: +1 base cap every 20k (tier 1) or 50k (tier 2)
  // notices, times ⌊notices ÷ 1m⌋ from 1m on.
  it('steps at exactly 20k, 50k and 1m notices', () => {
    expect(noticeCostCapMultiplier(1, 19_999)).toBe(1);
    expect(noticeCostCapMultiplier(1, 20_000)).toBe(2);
    expect(noticeCostCapMultiplier(2, 49_999)).toBe(1);
    expect(noticeCostCapMultiplier(2, 50_000)).toBe(2);
    expect(noticeCostCapMultiplier(1, 1_000_000)).toBe(51);
    expect(noticeCostCapMultiplier(2, 2_000_000)).toBe(41 * 2);
  });
});

describe('noticeRareItemChances', () => {
  // Fishing rev 32306, Notice Rewards footnote: the stated chances are the two rolls.
  it.each([
    [0, 0, 0.1, 0.05],
    [20_000, 11, 0.0476, 0.0323],
    [50_000, 28, 0.0263, 0.0208],
    [175_000, 100, 0.0091, 0.0083],
  ])('at %i notices R is %i', (completed, rarity, sushi, pizzaOrLollipop) => {
    const chances = noticeRareItemChances(completed);
    expect(chances.rarity).toBe(rarity);
    expect(chances.sushiRoll).toBeCloseTo(sushi, 4);
    expect(chances.pizzaOrLollipopRoll).toBeCloseTo(pizzaOrLollipop, 4);
  });

  it('caps R at 100 and lets the second roll win', () => {
    const chances = noticeRareItemChances(1e9);
    expect(chances.rarity).toBe(100);
    expect(chances.pizza + chances.lollipop).toBeCloseTo(1 / 120, 12);
    expect(chances.sushi).toBeCloseTo((1 / 110) * (1 - 1 / 120), 12);
  });
});
