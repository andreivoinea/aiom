import { contractCapIncrease, contractUpgrades } from '@aiom/data';
import { Schema } from 'effect';
import { describe, expect, it } from 'vitest';
import { CostSpec, costAt } from '../core/cost';
import { effectAt, statTotal } from '../core/stat';
import { contractBarRequirementFactor, contractMaxLevel } from './upgrades';

// Contracts rev 30728 "W<n> Contract Base Cost": Contract Points per level as Module:CostTable
// rev 30599 renders them (first, middle and last level; the linear table also around its
// overrides).
const RENDERED: Record<string, Record<number, number>> = {
  w1_pickaxe_damage_per_contract_complete: {
    1: 10,
    2: 500,
    3: 1500,
    8: 14000,
    15: 35000,
  },
  w1_triple_craft_chance: { 1: 14, 10: 148, 19: 1574 },
  w1_pickaxe_super_crit_chance: { 1: 18, 10: 191, 19: 2024 },
  w1_bomb_recharge_rate: { 1: 22, 10: 233, 19: 2474 },
  w1_exp_gain: { 1: 26, 10: 276, 19: 2924 },
  w1_pickaxe_crit_damage: { 1: 30, 10: 318, 19: 3374 },
  w1_pickaxe_damage: { 1: 34, 9: 277, 17: 2262 },
  w1_upgrade_bar_cost: { 1: 38, 9: 310, 17: 2529 },
  w1_prestige_point_gain: { 1: 42, 9: 343, 17: 2795 },
  w1_10x_craft_chance: { 1: 150, 8: 4027, 15: 108086 },
  w2_bomb_damage_per_contract_complete: {
    1: 100,
    2: 500,
    3: 1500,
    8: 14000,
    15: 35000,
  },
  w2_ore_sell_price: { 1: 75, 12: 1344, 24: 31315 },
  w2_vein_income_multiplier: { 1: 100, 10: 1060, 19: 11246 },
  w2_pickaxe_and_bomb_ultra_crit_chance: { 1: 125, 10: 1326, 19: 14057 },
  w2_golden_floor_multiplier: { 1: 150, 10: 1591, 19: 16868 },
  w2_golden_vein_chance: { 1: 175, 10: 1856, 19: 19680 },
  w2_super_star_spawn_rate: { 1: 200, 10: 2121, 19: 22491 },
  w2_base_game_speed: { 1: 250, 12: 4480, 24: 104385 },
  w2_rainbow_floor_multi: { 1: 265, 12: 4749, 24: 110648 },
  w2_super_star_supernova_chance: { 1: 280, 12: 5018, 24: 116911 },
  w3_rainbow_floor_chance: { 1: 300, 12: 3492, 24: 50822 },
  w3_golden_ore_chance: { 1: 325, 15: 12796, 29: 503845 },
  w3_pickaxe_and_bomb_omega_crit_chance: { 1: 350, 15: 13781, 29: 542603 },
  w3_pickaxe_and_bomb_damage: { 1: 400, 10: 4242, 19: 44982 },
  w3_star_supergiant_chance: { 1: 520, 10: 5302, 19: 56228 },
  w3_super_star_supergiant_chance: { 1: 750, 10: 7953, 19: 84342 },
  w4_rainbow_vein_multiplier: { 1: 2500, 10: 26511, 19: 281139 },
  w4_prismatic_floor_multi: { 1: 3250, 10: 34465, 19: 365480 },
  w4_all_star_multiplier: { 1: 4000, 10: 42418, 19: 449822 },
  w4_lootfrog_triple_spawn_chance: { 1: 4750, 10: 50371, 19: 534163 },
  w4_golden_void_portal_chance: { 1: 5500, 10: 58325, 19: 618505 },
  w4_all_radiant_multis: { 1: 6000, 10: 63627, 19: 674732 },
  w4_rune_craft_multi: { 1: 6500, 10: 68929, 19: 730960 },
  w4_all_portal_multi: { 1: 885, 10: 9385, 19: 99523 },
};

describe('contract costs', () => {
  it('decodes every cost table with the engine CostSpec and renders its rows', () => {
    expect(Object.keys(RENDERED)).toEqual(contractUpgrades.map((u) => u.id));
    for (const upgrade of contractUpgrades) {
      const spec = Schema.decodeUnknownSync(CostSpec)(upgrade.cost);
      for (const [level, points] of Object.entries(
        RENDERED[upgrade.id] ?? {},
      )) {
        expect(costAt(spec, Number(level))).toEqual([
          { resource: 'Contract Points', amount: points },
        ]);
      }
    }
  });
});

describe('contract max level', () => {
  it('adds the cap increase the wiki renders (base 5 → 19)', () => {
    const triple = contractUpgrades.find(
      (u) => u.id === 'w1_triple_craft_chance',
    );
    expect(triple && contractMaxLevel(triple, contractCapIncrease)).toBe(19);
    for (const u of contractUpgrades) {
      expect(contractMaxLevel(u, contractCapIncrease)).toBe(u.cost.maxLevel);
    }
  });

  it('rejects a fractional increase', () => {
    expect(() => contractMaxLevel({ baseMaxLevel: 5 }, 0.5)).toThrow(
      RangeError,
    );
  });
});

describe('contract cost reduction (Stats/Contracts rev 30955, Contracts rev 30728)', () => {
  it('adds the reduction to the denominator: 50 % → ×100/150', () => {
    expect(contractBarRequirementFactor(50)).toBeCloseTo(2 / 3, 12);
  });

  it('leaves ~0.2 % of the requirement at 50,000 %', () => {
    expect(contractBarRequirementFactor(50_000)).toBeCloseTo(0.002, 4);
    expect(contractBarRequirementFactor(0)).toBe(1);
  });

  it('stops at the 50,000 % maximum', () => {
    expect(contractBarRequirementFactor(100_000)).toBe(
      contractBarRequirementFactor(50_000),
    );
  });

  it('rejects a negative reduction', () => {
    expect(() => contractBarRequirementFactor(-1)).toThrow(RangeError);
  });
});

describe('contract effects', () => {
  it('Pickaxe Crit Damage gives ×1.40 at level 5', () => {
    // Owner in-game, 2026-11-29 (D38): +8% per level.
    const critDamage = contractUpgrades.find(
      (u) => u.id === 'w1_pickaxe_crit_damage',
    );
    const sources = (critDamage?.effects ?? []).flatMap(
      (e) => effectAt(e, 5) ?? [],
    );
    expect(sources).toHaveLength(1);
    expect(statTotal('Pickaxe Crit Damage', 1, sources)).toBeCloseTo(1.4, 12);
  });

  it('Pickaxe Crit Damage multiplies its base: 2 becomes 2.80 at level 5', () => {
    // Owner in-game, 2026-11-29 (D38): +8% per level is a factor, ×1.40 at level 5. On a base of 1
    // adding +0.40 looks the same; on 2 it would give 2.40.
    const critDamage = contractUpgrades.find(
      (u) => u.id === 'w1_pickaxe_crit_damage',
    );
    const sources = (critDamage?.effects ?? []).flatMap(
      (e) => effectAt(e, 5) ?? [],
    );
    expect(statTotal('Pickaxe Crit Damage', 2, sources)).toBeCloseTo(2.8, 12);
  });
});

describe('contract bar upgrade cost', () => {
  it('multiplies the remaining bar cost (example export rev 26131)', () => {
    // Slot 7 (Upgrade Bar Cost) at level 12 leaves ×0.4; with the Challenge reward at level 3
    // (×0.85) the export reports `bar_upgrade_cost_reduction: 0.34`.
    const barCost = contractUpgrades.find(
      (u) => u.id === 'w1_upgrade_bar_cost',
    );
    const sources = (barCost?.effects ?? []).flatMap(
      (e) => effectAt(e, 12) ?? [],
    );
    expect(statTotal('Bar Upgrade Cost Reduction', 1, sources)).toBeCloseTo(
      0.4,
      12,
    );
  });
});
