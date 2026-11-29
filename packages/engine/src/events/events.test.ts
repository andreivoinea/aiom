import { eventCosts, eventData } from '@aiom/data';
import { Schema } from 'effect';
import { describe, expect, it } from 'vitest';
import { CostSpec, costAt, cumulativeCost } from '../core/cost';
import {
  eventMonsterStats,
  eventPlayerStat,
  eventPrestigeRank,
  eventPrestigeStep,
  eventRewardMultiplier,
  eventSpeedMultiplier,
  eventWaveCurrencies,
} from './events';

const decode = Schema.decodeUnknownSync(CostSpec);

describe('event cost specs (Events/Costs rev 32653, Events rev 32654)', () => {
  it('all decode with the engine CostSpec', () => {
    for (const spec of [
      ...Object.values(eventCosts.eventUpgradeCosts),
      ...Object.values(eventData.emporiumCosts),
    ]) {
      expect(() => decode(spec)).not.toThrow();
    }
  });

  it('non-gem levels cost round(base × 1.25^(L − 1))', () => {
    const damage = decode(eventCosts.eventUpgradeCosts.t1_1_attack_damage);
    expect([1, 2, 3, 10].map((l) => costAt(damage, l)[0]?.amount)).toEqual([
      5, 6, 8, 37,
    ]); // 5, 6.25, 7.8125, 37.25
    const gem = decode(eventCosts.eventUpgradeCosts.gem_10_percent_damage);
    expect(costAt(gem, 3)[0]?.amount).toBe(100); // 50 + 25 per level
  });

  it('the 25 Emporium Sushi buys cost 1941 Blue Cows', () => {
    const sushi = decode(eventData.emporiumCosts.sushi);
    expect(cumulativeCost(sushi, 0, 25)).toEqual({ 'Blue Cow': 1941 });
  });
});

describe('event formulas (Guides/Events Guide rev 32652)', () => {
  it('monster HP: 11 at wave 1, 179 at wave 25, 389 at wave 55', () => {
    expect([1, 25, 55].map((w) => eventMonsterStats(w).maxHp)).toEqual([
      11, 179, 389,
    ]);
    expect(eventMonsterStats(2)).toEqual({
      maxHp: 18,
      attackDamage: 4, // 3.6 rounded
      attackSpeed: 0.84,
      critChance: 2,
      critDamage: 1.1,
    });
    expect(() => eventMonsterStats(0)).toThrow(RangeError);
  });

  it('debuffs subtract down to the stated minimums', () => {
    const debuffed = eventMonsterStats(1, {
      attackDamage: 10,
      attackSpeed: 5,
      critDamage: 5,
    });
    expect(debuffed).toMatchObject({
      attackDamage: 1,
      attackSpeed: 0.01,
      critDamage: 1,
    });
  });

  it('prestige tier 20 → 21 multiplies health by (100 % + 210 %) / (100 % + 200 %)', () => {
    expect(eventPlayerStat(100, 0, 0, 20)).toBe(300);
    expect(eventPlayerStat(100, 0, 0, 21)).toBe(310);
    // step 0.10 + 5 × 0.01 + 15 × 0.02 = 0.45: 120 × 1.5 × 1.45
    expect(eventPlayerStat(100, 20, 5, 1, eventPrestigeStep(5, 15))).toBe(261);
  });

  it('event speed bonuses add', () => {
    expect(eventSpeedMultiplier(1, 25, 20)).toBeCloseTo(4, 12); // 1 + 1.25 + 0.75 + 1
  });

  it('currencies: wave 10 gives 10 A, 2 B, 1 C; wave 30 gives 30, 6, 3, 2', () => {
    expect(eventWaveCurrencies(10)).toEqual([10, 2, 1, 0]);
    expect(eventWaveCurrencies(30)).toEqual([30, 6, 3, 2]);
  });
});

describe('event prestige and rewards (Events rev 32654)', () => {
  it('P1/W10, P2/W15, P5/W30, P10/W55, P20/W105, P40/W205', () => {
    expect([9, 10, 15, 30, 55, 105, 205].map(eventPrestigeRank)).toEqual([
      0, 1, 2, 5, 10, 20, 40,
    ]);
  });

  it('World Monuments double rewards except Gifts and Mythic Chests', () => {
    const res = (resource: string) =>
      ({ kind: 'resource', resource, amount: 1 }) as const;
    expect(eventRewardMultiplier(3, res('Gems'))).toBe(8);
    expect(eventRewardMultiplier(1, res('Skill Bits'))).toBe(2);
    expect(eventRewardMultiplier(3, res('Gifts'))).toBe(1);
  });

  it('World Monuments never multiply the wave 40 and 80 skins', () => {
    const skins = eventData.eventWaveRewards.filter(
      (r) => r.reward.kind === 'skin',
    );
    expect(skins.map((r) => r.wave)).toEqual([40, 80]);
    for (const { reward } of skins) {
      expect(eventRewardMultiplier(3, reward)).toBe(1);
    }
  });
});
