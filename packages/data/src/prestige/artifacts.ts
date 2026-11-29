// Extracted from the wiki dump by aiom-wiki/tools/wp-b2/obelisk_prestige.py (outside git).

import type { WikiSource } from '../schema/source';
import type { Artifact, ArtifactCapIncrease } from './schema';

export const sources = [
  {
    page: 'Prestige',
    revid: 29989,
    permalink: 'https://shminer.miraheze.org/w/index.php?oldid=29989',
    fetched: '2026-11-28',
    gameVersion: '2.2.25',
  },
  {
    page: 'Prestige/Costs',
    revid: 29004,
    permalink: 'https://shminer.miraheze.org/w/index.php?oldid=29004',
    fetched: '2026-11-28',
    gameVersion: null,
  },
  {
    page: 'Stats/Prestige',
    revid: 30607,
    permalink: 'https://shminer.miraheze.org/w/index.php?oldid=30607',
    fetched: '2026-11-28',
    gameVersion: null,
  },
  {
    page: 'Stats/Obelisk',
    revid: 27721,
    permalink: 'https://shminer.miraheze.org/w/index.php?oldid=27721',
    fetched: '2026-11-28',
    gameVersion: null,
  },
  {
    page: 'Template:GetArtifactCap',
    revid: 8823,
    permalink: 'https://shminer.miraheze.org/w/index.php?oldid=8823',
    fetched: '2026-11-28',
    gameVersion: null,
  },
  {
    page: 'Template:GetTier4ArtifactCap',
    revid: 8826,
    permalink: 'https://shminer.miraheze.org/w/index.php?oldid=8826',
    fetched: '2026-11-28',
    gameVersion: null,
  },
] as const satisfies readonly WikiSource[];

/** The 25 artifacts in Prestige order (T1 10, T2–T4 5 each); costs from Prestige/Costs. */
export const artifacts = [
  {
    id: 't1_pickaxe_damage',
    tier: 1,
    name: 'Pickaxe Damage',
    baseMaxLevel: 25,
    effects: [
      {
        stat: 'Pickaxe Damage',
        operation: 'multiply',
        group: 'Prestige',
        gain: 0.1,
      },
    ],
    cost: {
      maxLevel: 32,
      resources: [{ resource: 'Prestige Points', base: 25 }],
      scaling: { type: 'exponential', scaling: 1.3 },
      rounding: 'floor',
    },
  },
  {
    id: 't1_pickaxe_cost',
    tier: 1,
    name: 'Pickaxe Cost',
    baseMaxLevel: 5,
    effects: [{ stat: 'Pickaxe Bar Cost', operation: 'add', gain: -3 }],
    cost: {
      maxLevel: 12,
      resources: [{ resource: 'Prestige Points', base: 100 }],
      scaling: { type: 'exponential', scaling: 1.3 },
      rounding: 'floor',
    },
  },
  {
    id: 't1_experience_gain_multiplier',
    tier: 1,
    name: 'Experience Gain Multiplier',
    baseMaxLevel: 20,
    effects: [
      {
        stat: 'Experience Gain',
        operation: 'multiply',
        group: 'Prestige',
        gain: 0.1,
      },
    ],
    cost: {
      maxLevel: 27,
      resources: [{ resource: 'Prestige Points', base: 50 }],
      scaling: { type: 'exponential', scaling: 1.3 },
      rounding: 'floor',
    },
  },
  {
    id: 't1_free_craft_chance',
    tier: 1,
    name: 'Free Craft Chance',
    baseMaxLevel: 10,
    effects: [{ stat: 'Free Craft Chance', operation: 'add', gain: 2 }],
    cost: {
      maxLevel: 17,
      resources: [{ resource: 'Prestige Points', base: 50 }],
      scaling: { type: 'exponential', scaling: 1.3 },
      rounding: 'floor',
    },
  },
  {
    id: 't1_triple_craft_chance',
    tier: 1,
    name: 'Triple Craft Chance',
    baseMaxLevel: 10,
    effects: [{ stat: 'Triple Craft Chance', operation: 'add', gain: 2 }],
    cost: {
      maxLevel: 17,
      resources: [{ resource: 'Prestige Points', base: 70 }],
      scaling: { type: 'exponential', scaling: 1.3 },
      rounding: 'floor',
    },
  },
  {
    id: 't1_pickaxe_radius',
    tier: 1,
    name: 'Pickaxe Radius',
    baseMaxLevel: 5,
    effects: [{ stat: 'Pickaxe Radius', operation: 'add', gain: 12 }],
    cost: {
      maxLevel: 12,
      resources: [{ resource: 'Prestige Points', base: 65 }],
      scaling: { type: 'exponential', scaling: 1.55 },
      rounding: 'floor',
    },
  },
  {
    id: 't1_ore_sell_price_multiplier',
    tier: 1,
    name: 'Ore Sell Price Multiplier',
    baseMaxLevel: 10,
    effects: [
      {
        stat: 'Ore Sell Price Multiplier',
        operation: 'multiply',
        group: 'Prestige',
        gain: 0.12,
      },
    ],
    cost: {
      maxLevel: 17,
      resources: [{ resource: 'Prestige Points', base: 55 }],
      scaling: { type: 'exponential', scaling: 1.3 },
      rounding: 'floor',
    },
  },
  {
    id: 't1_item_duration_multiplier',
    tier: 1,
    name: 'Item Duration Multiplier',
    baseMaxLevel: 10,
    effects: [
      {
        stat: 'Item Duration Multiplier',
        operation: 'multiply',
        group: 'Prestige',
        gain: 0.06,
      },
    ],
    cost: {
      maxLevel: 17,
      resources: [{ resource: 'Prestige Points', base: 50 }],
      scaling: { type: 'exponential', scaling: 1.3 },
      rounding: 'floor',
    },
  },
  {
    id: 't1_bomb_damage',
    tier: 1,
    name: 'Bomb Damage',
    baseMaxLevel: 25,
    effects: [
      {
        stat: 'Bomb Damage',
        operation: 'multiply',
        group: 'Prestige',
        gain: 0.3,
      },
    ],
    cost: {
      maxLevel: 32,
      resources: [{ resource: 'Prestige Points', base: 35 }],
      scaling: { type: 'exponential', scaling: 1.3 },
      rounding: 'floor',
    },
  },
  {
    id: 't1_obelisk_cooldown',
    tier: 1,
    name: 'Obelisk Cooldown',
    baseMaxLevel: 10,
    effects: [
      {
        stat: 'Obelisk Cooldown Multiplier',
        operation: 'multiply',
        group: 'Prestige',
        gain: -0.03,
      },
    ],
    cost: {
      maxLevel: 17,
      resources: [{ resource: 'Prestige Points', base: 50 }],
      scaling: { type: 'exponential', scaling: 1.3 },
      rounding: 'floor',
    },
  },
  {
    id: 't2_pickaxe_damage',
    tier: 2,
    name: 'Pickaxe Damage',
    baseMaxLevel: 25,
    effects: [
      {
        stat: 'Pickaxe Damage',
        operation: 'multiply',
        group: 'Prestige',
        gain: 0.25,
      },
    ],
    cost: {
      maxLevel: 32,
      resources: [{ resource: 'Prestige Points', base: 300 }],
      scaling: { type: 'exponential', scaling: 1.3 },
      rounding: 'floor',
    },
  },
  {
    id: 't2_bomb_damage',
    tier: 2,
    name: 'Bomb Damage',
    baseMaxLevel: 25,
    effects: [
      {
        stat: 'Bomb Damage',
        operation: 'multiply',
        group: 'Prestige',
        gain: 0.5,
      },
    ],
    cost: {
      maxLevel: 32,
      resources: [{ resource: 'Prestige Points', base: 300 }],
      scaling: { type: 'exponential', scaling: 1.3 },
      rounding: 'floor',
    },
  },
  {
    id: 't2_prestige_point_gain_multiplier',
    tier: 2,
    name: 'Prestige Point Gain Multiplier',
    baseMaxLevel: 10,
    effects: [
      {
        stat: 'Prestige Point Gain',
        operation: 'multiply',
        group: 'Prestige',
        gain: 0.05,
      },
    ],
    cost: {
      maxLevel: 17,
      resources: [{ resource: 'Prestige Points', base: 650 }],
      scaling: { type: 'exponential', scaling: 1.35 },
      rounding: 'floor',
    },
  },
  {
    id: 't2_pickaxe_super_crit_chance',
    tier: 2,
    name: 'Pickaxe Super Crit Chance',
    baseMaxLevel: 10,
    effects: [{ stat: 'Pickaxe Super Crit Chance', operation: 'add', gain: 1 }],
    cost: {
      maxLevel: 17,
      resources: [{ resource: 'Prestige Points', base: 650 }],
      scaling: { type: 'exponential', scaling: 1.35 },
      rounding: 'floor',
    },
  },
  {
    id: 't2_floor_clear_requirement',
    tier: 2,
    name: 'Floor Clear Requirement',
    baseMaxLevel: 10,
    effects: [
      {
        stat: 'Floor Clear Requirement Multiplier',
        operation: 'multiply',
        group: 'Prestige',
        gain: -0.05,
      },
    ],
    cost: {
      maxLevel: 17,
      resources: [{ resource: 'Prestige Points', base: 650 }],
      scaling: { type: 'exponential', scaling: 1.35 },
      rounding: 'floor',
    },
  },
  {
    id: 't3_pickaxe_damage',
    tier: 3,
    name: 'Pickaxe Damage',
    baseMaxLevel: 25,
    effects: [
      {
        stat: 'Pickaxe Damage',
        operation: 'multiply',
        group: 'Prestige',
        gain: 0.6,
      },
    ],
    cost: {
      maxLevel: 32,
      resources: [{ resource: 'Prestige Points', base: 10000 }],
      scaling: { type: 'exponential', scaling: 1.25 },
      rounding: 'floor',
    },
  },
  {
    id: 't3_bomb_damage',
    tier: 3,
    name: 'Bomb Damage',
    baseMaxLevel: 25,
    effects: [
      {
        stat: 'Bomb Damage',
        operation: 'multiply',
        group: 'Prestige',
        gain: 0.8,
      },
    ],
    cost: {
      maxLevel: 32,
      resources: [{ resource: 'Prestige Points', base: 12500 }],
      scaling: { type: 'exponential', scaling: 1.3 },
      rounding: 'floor',
    },
  },
  {
    id: 't3_bomb_super_crit_chance',
    tier: 3,
    name: 'Bomb Super Crit Chance',
    baseMaxLevel: 10,
    effects: [{ stat: 'Bomb Super Crit Chance', operation: 'add', gain: 2 }],
    cost: {
      maxLevel: 17,
      resources: [{ resource: 'Prestige Points', base: 200000 }],
      scaling: { type: 'exponential', scaling: 1.35 },
      rounding: 'floor',
    },
  },
  {
    id: 't3_obelisk_armor_reduction',
    tier: 3,
    name: 'Obelisk Armor Reduction',
    baseMaxLevel: 10,
    effects: [{ stat: 'Obelisk Armor Reduction', operation: 'add', gain: -2 }],
    cost: {
      maxLevel: 17,
      resources: [{ resource: 'Prestige Points', base: 200000 }],
      scaling: { type: 'exponential', scaling: 1.35 },
      rounding: 'floor',
    },
  },
  {
    id: 't3_bomb_capacity',
    tier: 3,
    name: 'Bomb Capacity',
    baseMaxLevel: 10,
    effects: [{ stat: 'Bomb Capacity', operation: 'add', gain: 3 }],
    cost: {
      maxLevel: 17,
      resources: [{ resource: 'Prestige Points', base: 200000 }],
      scaling: { type: 'exponential', scaling: 1.35 },
      rounding: 'floor',
    },
  },
  {
    id: 't4_pickaxe_damage_per_statue_owned',
    tier: 4,
    name: 'Pickaxe Damage Per Statue Owned',
    baseMaxLevel: 25,
    effects: [
      {
        stat: 'Pickaxe Damage',
        operation: 'multiply',
        group: 'Prestige',
        gain: 0.1,
      },
    ],
    per: 'Statue Owned',
    cost: {
      maxLevel: 52,
      resources: [{ resource: 'Prestige Points', base: 1500000 }],
      scaling: { type: 'exponential', scaling: 1.3 },
      rounding: 'floor',
    },
  },
  {
    id: 't4_bomb_damage_per_statue_owned',
    tier: 4,
    name: 'Bomb Damage Per Statue Owned',
    baseMaxLevel: 25,
    effects: [
      {
        stat: 'Bomb Damage',
        operation: 'multiply',
        group: 'Prestige',
        gain: 0.15,
      },
    ],
    per: 'Statue Owned',
    cost: {
      maxLevel: 52,
      resources: [{ resource: 'Prestige Points', base: 1500000 }],
      scaling: { type: 'exponential', scaling: 1.3 },
      rounding: 'floor',
    },
  },
  {
    id: 't4_pickaxe_omega_crit_chance',
    tier: 4,
    name: 'Pickaxe Omega Crit Chance',
    baseMaxLevel: 10,
    effects: [{ stat: 'Pickaxe Omega Crit Chance', operation: 'add', gain: 1 }],
    cost: {
      maxLevel: 37,
      resources: [{ resource: 'Prestige Points', base: 7500000 }],
      scaling: { type: 'exponential', scaling: 1.35 },
      rounding: 'floor',
    },
  },
  {
    id: 't4_bar_output_multiplier',
    tier: 4,
    name: 'Bar Output Multiplier',
    baseMaxLevel: 10,
    effects: [
      {
        stat: 'Bar Output Multiplier',
        operation: 'multiply',
        group: 'Prestige',
        gain: 0.004,
      },
    ],
    cost: {
      maxLevel: 37,
      resources: [{ resource: 'Prestige Points', base: 7500000 }],
      scaling: { type: 'exponential', scaling: 1.35 },
      rounding: 'floor',
    },
  },
  {
    id: 't4_vein_spawn_rate_multiplier',
    tier: 4,
    name: 'Vein Spawn Rate Multiplier',
    baseMaxLevel: 10,
    effects: [
      {
        stat: 'Vein Spawn Rate',
        operation: 'multiply',
        group: 'Prestige',
        gain: 0.04,
      },
    ],
    cost: {
      maxLevel: 37,
      resources: [{ resource: 'Prestige Points', base: 7500000 }],
      scaling: { type: 'exponential', scaling: 1.35 },
      rounding: 'floor',
    },
  },
] as const satisfies readonly Artifact[];

/**
 * Cap increases the wiki assumes when it renders artifact cost tables: GetArtifactCap adds `all`,
 * GetTier4ArtifactCap adds `tier4` on top.
 */
export const artifactCapIncrease = {
  all: 7,
  tier4: 20,
} as const satisfies ArtifactCapIncrease;

/** Obelisk level that unlocks each artifact tier (Tier 1 unlocks in the tutorial). */
export const artifactTierObelisk = [
  { tier: 1, obelisk: 0 },
  { tier: 2, obelisk: 8 },
  { tier: 3, obelisk: 14 },
  { tier: 4, obelisk: 19 },
] as const satisfies readonly {
  readonly tier: Artifact['tier'];
  readonly obelisk: number;
}[];
