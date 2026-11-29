import { type Artifact, artifactCapIncrease, artifacts } from '@aiom/data';
import { Schema } from 'effect';
import { describe, expect, it } from 'vitest';
import { CostSpec, costAt } from '../core/cost';
import { effectAt, statTotal } from '../core/stat';
import { artifactMaxLevel } from './artifacts';

// Prestige/Costs rev 29004: [level, Prestige Points] rows as Module:CostTable rev 30599 renders
// them (first, middle and last level of each table).
const RENDERED: Record<string, Record<number, number>> = {
  t1_pickaxe_damage: { 1: 25, 16: 1279, 32: 85149 },
  t1_pickaxe_cost: { 1: 100, 6: 371, 12: 1792 },
  t1_experience_gain_multiplier: { 1: 50, 14: 1514, 27: 45866 },
  t1_free_craft_chance: { 1: 50, 9: 407, 17: 3327 },
  t1_triple_craft_chance: { 1: 70, 9: 571, 17: 4657 },
  t1_pickaxe_radius: { 1: 65, 6: 581, 12: 8064 },
  t1_ore_sell_price_multiplier: { 1: 55, 9: 448, 17: 3659 },
  t1_item_duration_multiplier: { 1: 50, 9: 407, 17: 3327 },
  t1_bomb_damage: { 1: 35, 16: 1791, 32: 119209 },
  t1_obelisk_cooldown: { 1: 50, 9: 407, 17: 3327 },
  t2_pickaxe_damage: { 1: 300, 16: 15355, 32: 1021798 },
  t2_bomb_damage: { 1: 300, 16: 15355, 32: 1021798 },
  t2_prestige_point_gain_multiplier: { 1: 650, 9: 7171, 17: 79114 },
  t2_pickaxe_super_crit_chance: { 1: 650, 9: 7171, 17: 79114 },
  t2_floor_clear_requirement: { 1: 650, 9: 7171, 17: 79114 },
  t3_pickaxe_damage: { 1: 10000, 16: 284217, 32: 10097419 },
  t3_bomb_damage: { 1: 12500, 16: 639823, 32: 42574929 },
  t3_bomb_super_crit_chance: { 1: 200000, 9: 2206480, 17: 24342786 },
  t3_obelisk_armor_reduction: { 1: 200000, 9: 2206480, 17: 24342786 },
  t3_bomb_capacity: { 1: 200000, 9: 2206480, 17: 24342786 },
  t4_pickaxe_damage_per_statue_owned: {
    1: 1500000,
    26: 1058461502,
    52: 970961984809,
  },
  t4_bomb_damage_per_statue_owned: {
    1: 1500000,
    26: 1058461502,
    52: 970961984809,
  },
  t4_pickaxe_omega_crit_chance: {
    1: 7500000,
    19: 1663677320,
    37: 369042963596,
  },
  t4_bar_output_multiplier: { 1: 7500000, 19: 1663677320, 37: 369042963596 },
  t4_vein_spawn_rate_multiplier: {
    1: 7500000,
    19: 1663677320,
    37: 369042963596,
  },
};

describe('artifact costs', () => {
  it('decodes every cost table with the engine CostSpec and renders its rows', () => {
    expect(Object.keys(RENDERED)).toEqual(artifacts.map((a) => a.id));
    for (const artifact of artifacts) {
      const spec = Schema.decodeUnknownSync(CostSpec)(artifact.cost);
      for (const [level, points] of Object.entries(
        RENDERED[artifact.id] ?? {},
      )) {
        expect(costAt(spec, Number(level))).toEqual([
          { resource: 'Prestige Points', amount: points },
        ]);
      }
    }
  });
});

describe('artifact max level', () => {
  const byId = new Map(artifacts.map((a) => [a.id, a] as const));

  it('adds the wiki cap increases (GetArtifactCap 25 → 32, GetTier4ArtifactCap 25 → 52)', () => {
    const t1 = byId.get('t1_pickaxe_damage');
    const t4 = byId.get('t4_pickaxe_damage_per_statue_owned');
    expect(t1 && artifactMaxLevel(t1, artifactCapIncrease)).toBe(32);
    expect(t4 && artifactMaxLevel(t4, artifactCapIncrease)).toBe(52);
    for (const a of artifacts) {
      expect(artifactMaxLevel(a, artifactCapIncrease)).toBe(a.cost.maxLevel);
    }
  });

  it('adds the Tier 4 increase only to Tier 4', () => {
    const t3 = byId.get('t3_bomb_capacity');
    expect(t3 && artifactMaxLevel(t3, { all: 0, tier4: 5 })).toBe(10);
  });
});

describe('artifact stacking', () => {
  it('multiplies the Bomb Damage artifacts with each other (Stats/Bombs rev 30608)', () => {
    // `T1× T2× T3× T4`: at the rendered cap of 32, 10.6 × 17 × 26.6 = ×4793.32.
    const ids = new Set(['t1_bomb_damage', 't2_bomb_damage', 't3_bomb_damage']);
    const all: readonly Artifact[] = artifacts;
    const sources = all
      .filter((a) => ids.has(a.id))
      .flatMap((a) => a.effects)
      .flatMap((e) => effectAt(e, 32) ?? []);
    expect(statTotal('Bomb Damage', 1, sources)).toBeCloseTo(4793.32, 9);
  });
});
