import {
  altarUpgradeCosts,
  essenceUpgradeCosts,
  exchangeUpgradeCosts,
  spellPotencyCosts,
} from '@aiom/data';
import { Schema } from 'effect';
import { describe, expect, it } from 'vitest';
import { CostSpec, costAt, cumulativeCost } from '../core/cost';
import {
  spellEffectMultiplier,
  spellLevelUpOdds,
  spellPotencyMultiplier,
} from './arcanist';

const exchange = (id: string): CostSpec => {
  const entry = exchangeUpgradeCosts.find((c) => c.for === id);
  if (entry === undefined) throw new Error(id);
  return entry.cost;
};

describe('arcanist cost data', () => {
  it('decodes every series with the engine CostSpec', () => {
    const all = [
      ...essenceUpgradeCosts,
      ...exchangeUpgradeCosts,
      ...altarUpgradeCosts,
      ...spellPotencyCosts,
    ];
    for (const { cost } of all) {
      expect(() => Schema.decodeUnknownSync(CostSpec)(cost)).not.toThrow();
    }
  });

  it('adds up to the totals the article states before the next upgrade unlocks', () => {
    // Arcanist rev 32861, Exchange Upgrades "Next Unlock Cost" column.
    expect(cumulativeCost(exchange('exchange_upgrade_3'), 0, 5)).toEqual({
      'Ash Rune': 2261,
    });
    // 39.9sp: compounding 10sp at ×1.3 leaves float noise at this size.
    const pp = cumulativeCost(exchange('exchange_upgrade_4'), 0, 3)[
      'Prestige Point'
    ];
    expect((pp ?? 0) / 39.9e24).toBeCloseTo(1, 12);
    expect(cumulativeCost(exchange('exchange_upgrade_14'), 0, 3)).toEqual({
      'Divine Fragment': 79800,
    });
    expect(cumulativeCost(exchange('exchange_upgrade_32'), 0, 5)).toEqual({
      'Dense Essence': 12520,
    });
  });

  it('switches resources where the wiki overrides them', () => {
    // Arcanist/Essence Upgrade Costs rev 27164 and Arcanist/Exchange Upgrade Costs rev 26548.
    const mines = essenceUpgradeCosts[0]?.cost;
    if (mines === undefined) throw new Error('no essence upgrade costs');
    expect(costAt(mines, 2)).toEqual([
      { resource: 'Brine Rune', amount: 5000 },
    ]);
    expect(costAt(exchange('exchange_upgrade_0'), 3)).toEqual([
      { resource: 'Chasm Rune', amount: 2500 },
    ]);
  });
});

describe('spell scaling', () => {
  // Arcanist rev 32861: each spell level and potency rank adds 5%, multiplicatively.
  it('multiplies the level and potency factors', () => {
    expect(spellEffectMultiplier(0, 0)).toBe(1);
    expect(spellEffectMultiplier(10, 10)).toBeCloseTo(2.25, 12);
    expect(spellEffectMultiplier(50, 0)).toBeCloseTo(3.5, 12);
    expect(spellPotencyMultiplier(10)).toBeCloseTo(1.5, 12);
  });

  it('gives the level-up odds as 1 in (level + 1) × 50 ÷ potency ÷ multiplier', () => {
    expect(spellLevelUpOdds(0, 0)).toBe(50);
    expect(spellLevelUpOdds(9, 10)).toBeCloseTo(500 / 1.5, 9);
    expect(spellLevelUpOdds(9, 0, 2)).toBe(250);
  });

  it('rejects ranks outside the caps', () => {
    expect(() => spellEffectMultiplier(51, 0)).toThrow(RangeError);
    expect(() => spellPotencyMultiplier(11)).toThrow(RangeError);
    expect(() => spellLevelUpOdds(50, 0)).toThrow(RangeError);
    expect(() => spellLevelUpOdds(1, 0, 0)).toThrow(RangeError);
  });

  it('rejects a non-finite level-up multiplier', () => {
    expect(() => spellLevelUpOdds(1, 0, Infinity)).toThrow(RangeError);
    expect(() => spellLevelUpOdds(1, 0, NaN)).toThrow(RangeError);
  });
});
