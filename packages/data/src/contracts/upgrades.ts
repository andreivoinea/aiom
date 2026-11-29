// Extracted from the wiki dump by aiom-wiki/tools/wp-b2/contracts.py (outside git).

import type { WikiSource } from '../schema/source';
import type { ContractUpgrade } from './schema';

export const sources = [
  {
    page: 'Contracts',
    revid: 30728,
    permalink: 'https://shminer.miraheze.org/w/index.php?oldid=30728',
    fetched: '2026-11-28',
    gameVersion: '2.2.23',
  },
  {
    page: 'Stats/Contracts',
    revid: 30955,
    permalink: 'https://shminer.miraheze.org/w/index.php?oldid=30955',
    fetched: '2026-11-28',
    gameVersion: null,
  },
] as const satisfies readonly WikiSource[];

/**
 * The 34 Contract upgrades in Contracts order (W1 10, W2 10, W3 6, W4 8); costs in Contract Points
 * from the "W<n> Contract Base Cost" tables.
 */
export const contractUpgrades = [
  {
    id: 'w1_pickaxe_damage_per_contract_complete',
    jsonIndex: 0,
    world: 1,
    name: 'Pickaxe Damage Per Contract Complete',
    baseMaxLevel: 1,
    effects: [
      {
        stat: 'Pickaxe Damage',
        operation: 'multiply',
        group: 'Contracts',
        gain: 0.01,
      },
    ],
    per: 'Contract Complete',
    cost: {
      maxLevel: 15,
      resources: [
        {
          resource: 'Contract Points',
          base: 10,
          costOverrides: [
            { level: 3, cost: 1500 },
            { level: 5, cost: 5000 },
            { level: 7, cost: 12500 },
            { level: 8, cost: 14000 },
          ],
        },
      ],
      scaling: {
        type: 'linear',
        scaling: 490,
        scalingOverrides: [
          { level: 3, scaling: 1500 },
          { level: 5, scaling: 3500 },
          { level: 8, scaling: 3000 },
        ],
      },
      rounding: 'floor',
    },
  },
  {
    id: 'w1_triple_craft_chance',
    jsonIndex: 1,
    world: 1,
    name: 'Triple Craft Chance',
    baseMaxLevel: 5,
    effects: [{ stat: 'Triple Craft Chance', operation: 'add', gain: 1 }],
    cost: {
      maxLevel: 19,
      resources: [{ resource: 'Contract Points', base: 14 }],
      scaling: { type: 'exponential', scaling: 1.3 },
      rounding: 'round',
    },
  },
  {
    id: 'w1_pickaxe_super_crit_chance',
    jsonIndex: 2,
    world: 1,
    name: 'Pickaxe Super Crit Chance',
    baseMaxLevel: 5,
    effects: [{ stat: 'Pickaxe Super Crit Chance', operation: 'add', gain: 2 }],
    cost: {
      maxLevel: 19,
      resources: [{ resource: 'Contract Points', base: 18 }],
      scaling: { type: 'exponential', scaling: 1.3 },
      rounding: 'round',
    },
  },
  {
    id: 'w1_bomb_recharge_rate',
    jsonIndex: 3,
    world: 1,
    name: 'Bomb Recharge Rate',
    baseMaxLevel: 5,
    effects: [
      {
        stat: 'Bomb Recharge Speed',
        operation: 'multiply',
        group: 'Contracts',
        gain: 0.03,
      },
    ],
    cost: {
      maxLevel: 19,
      resources: [{ resource: 'Contract Points', base: 22 }],
      scaling: { type: 'exponential', scaling: 1.3 },
      rounding: 'round',
    },
  },
  {
    id: 'w1_exp_gain',
    jsonIndex: 4,
    world: 1,
    name: 'EXP Gain',
    baseMaxLevel: 5,
    effects: [
      {
        stat: 'Experience Gain',
        operation: 'multiply',
        group: 'Contracts',
        gain: 0.1,
      },
    ],
    cost: {
      maxLevel: 19,
      resources: [{ resource: 'Contract Points', base: 26 }],
      scaling: { type: 'exponential', scaling: 1.3 },
      rounding: 'round',
    },
  },
  {
    id: 'w1_pickaxe_crit_damage',
    jsonIndex: 5,
    world: 1,
    name: 'Pickaxe Crit Damage',
    baseMaxLevel: 5,
    effects: [
      { stat: 'Pickaxe Crit Damage', operation: 'multiply', gain: 0.08 },
    ],
    cost: {
      maxLevel: 19,
      resources: [{ resource: 'Contract Points', base: 30 }],
      scaling: { type: 'exponential', scaling: 1.3 },
      rounding: 'round',
    },
  },
  {
    id: 'w1_pickaxe_damage',
    jsonIndex: 6,
    world: 1,
    name: 'Pickaxe Damage',
    baseMaxLevel: 3,
    effects: [
      {
        stat: 'Pickaxe Damage',
        operation: 'multiply',
        group: 'Contracts',
        gain: 0.15,
      },
    ],
    cost: {
      maxLevel: 17,
      resources: [{ resource: 'Contract Points', base: 34 }],
      scaling: { type: 'exponential', scaling: 1.3 },
      rounding: 'round',
    },
  },
  {
    id: 'w1_upgrade_bar_cost',
    jsonIndex: 7,
    world: 1,
    name: 'Upgrade Bar Cost',
    baseMaxLevel: 3,
    effects: [
      {
        stat: 'Bar Upgrade Cost Reduction',
        operation: 'multiply',
        group: 'Contracts',
        gain: -0.05,
      },
    ],
    cost: {
      maxLevel: 17,
      resources: [{ resource: 'Contract Points', base: 38 }],
      scaling: { type: 'exponential', scaling: 1.3 },
      rounding: 'round',
    },
  },
  {
    id: 'w1_prestige_point_gain',
    jsonIndex: 8,
    world: 1,
    name: 'Prestige Point Gain',
    baseMaxLevel: 3,
    effects: [
      {
        stat: 'Prestige Point Gain',
        operation: 'multiply',
        group: 'Contracts',
        gain: 0.1,
      },
    ],
    cost: {
      maxLevel: 17,
      resources: [{ resource: 'Contract Points', base: 42 }],
      scaling: { type: 'exponential', scaling: 1.3 },
      rounding: 'round',
    },
  },
  {
    id: 'w1_10x_craft_chance',
    jsonIndex: 9,
    world: 1,
    name: '10x Craft Chance',
    baseMaxLevel: 1,
    effects: [{ stat: 'Craft 10x Chance', operation: 'add', gain: 1 }],
    cost: {
      maxLevel: 15,
      resources: [{ resource: 'Contract Points', base: 150 }],
      scaling: { type: 'exponential', scaling: 1.6 },
      rounding: 'round',
    },
  },
  {
    id: 'w2_bomb_damage_per_contract_complete',
    jsonIndex: 10,
    world: 2,
    name: 'Bomb Damage Per Contract Complete',
    baseMaxLevel: 1,
    effects: [{ stat: 'Bomb Damage', operation: 'multiply', gain: 0.01 }],
    per: 'Contract Complete',
    cost: {
      maxLevel: 15,
      resources: [
        {
          resource: 'Contract Points',
          base: 100,
          costOverrides: [
            { level: 3, cost: 1500 },
            { level: 5, cost: 5000 },
            { level: 7, cost: 12500 },
            { level: 8, cost: 14000 },
          ],
        },
      ],
      scaling: {
        type: 'linear',
        scaling: 400,
        scalingOverrides: [
          { level: 3, scaling: 1500 },
          { level: 5, scaling: 3500 },
          { level: 8, scaling: 3000 },
        ],
      },
      rounding: 'floor',
    },
  },
  {
    id: 'w2_ore_sell_price',
    jsonIndex: 11,
    world: 2,
    name: 'Ore Sell Price',
    baseMaxLevel: 10,
    effects: [
      {
        stat: 'Ore Sell Price Multiplier',
        operation: 'multiply',
        group: 'Contracts',
        gain: 0.15,
      },
    ],
    cost: {
      maxLevel: 24,
      resources: [{ resource: 'Contract Points', base: 75 }],
      scaling: { type: 'exponential', scaling: 1.3 },
      rounding: 'round',
    },
  },
  {
    id: 'w2_vein_income_multiplier',
    jsonIndex: 12,
    world: 2,
    name: 'Vein Income Multiplier',
    baseMaxLevel: 5,
    effects: [
      {
        stat: 'Vein Income Multiplier',
        operation: 'multiply',
        group: 'Contracts',
        gain: 0.04,
      },
    ],
    cost: {
      maxLevel: 19,
      resources: [{ resource: 'Contract Points', base: 100 }],
      scaling: { type: 'exponential', scaling: 1.3 },
      rounding: 'round',
    },
  },
  {
    id: 'w2_pickaxe_and_bomb_ultra_crit_chance',
    jsonIndex: 13,
    world: 2,
    name: 'Pickaxe and Bomb Ultra Crit Chance',
    baseMaxLevel: 5,
    effects: [
      { stat: 'Pickaxe Ultra Crit Chance', operation: 'add', gain: 1 },
      { stat: 'Bomb Ultra Crit Chance', operation: 'add', gain: 1 },
    ],
    cost: {
      maxLevel: 19,
      resources: [{ resource: 'Contract Points', base: 125 }],
      scaling: { type: 'exponential', scaling: 1.3 },
      rounding: 'round',
    },
  },
  {
    id: 'w2_golden_floor_multiplier',
    jsonIndex: 14,
    world: 2,
    name: 'Golden Floor Multiplier',
    baseMaxLevel: 5,
    minObelisk: 20,
    effects: [
      {
        stat: 'Golden Floor Multiplier',
        operation: 'multiply',
        group: 'Contracts',
        gain: 0.03,
      },
    ],
    cost: {
      maxLevel: 19,
      resources: [{ resource: 'Contract Points', base: 150 }],
      scaling: { type: 'exponential', scaling: 1.3 },
      rounding: 'round',
    },
  },
  {
    id: 'w2_golden_vein_chance',
    jsonIndex: 15,
    world: 2,
    name: 'Golden Vein Chance',
    baseMaxLevel: 5,
    minObelisk: 20,
    effects: [{ stat: 'Golden Vein Chance', operation: 'add', gain: 1 }],
    cost: {
      maxLevel: 19,
      resources: [{ resource: 'Contract Points', base: 175 }],
      scaling: { type: 'exponential', scaling: 1.3 },
      rounding: 'round',
    },
  },
  {
    id: 'w2_super_star_spawn_rate',
    jsonIndex: 16,
    world: 2,
    name: 'Super Star Spawn Rate',
    baseMaxLevel: 5,
    minObelisk: 23,
    effects: [
      {
        stat: 'Super Star Spawn Multiplier',
        operation: 'multiply',
        group: 'Contracts',
        gain: 0.03,
      },
    ],
    cost: {
      maxLevel: 19,
      resources: [{ resource: 'Contract Points', base: 200 }],
      scaling: { type: 'exponential', scaling: 1.3 },
      rounding: 'round',
    },
  },
  {
    id: 'w2_base_game_speed',
    jsonIndex: 17,
    world: 2,
    name: 'Base Game Speed',
    baseMaxLevel: 10,
    minObelisk: 23,
    effects: [
      {
        stat: 'Game Speed Multiplier',
        operation: 'multiply',
        group: 'Contracts',
        gain: 0.01,
      },
    ],
    cost: {
      maxLevel: 24,
      resources: [{ resource: 'Contract Points', base: 250 }],
      scaling: { type: 'exponential', scaling: 1.3 },
      rounding: 'round',
    },
  },
  {
    id: 'w2_rainbow_floor_multi',
    jsonIndex: 18,
    world: 2,
    name: 'Rainbow Floor Multi',
    baseMaxLevel: 10,
    minObelisk: 28,
    effects: [
      {
        stat: 'Rainbow Floor Multiplier',
        operation: 'multiply',
        group: 'Contracts',
        gain: 0.02,
      },
    ],
    cost: {
      maxLevel: 24,
      resources: [{ resource: 'Contract Points', base: 265 }],
      scaling: { type: 'exponential', scaling: 1.3 },
      rounding: 'round',
    },
  },
  {
    id: 'w2_super_star_supernova_chance',
    jsonIndex: 19,
    world: 2,
    name: 'Super Star Supernova Chance',
    baseMaxLevel: 10,
    minObelisk: 28,
    effects: [
      { stat: 'Super Star Supernova Chance', operation: 'add', gain: 0.15 },
    ],
    cost: {
      maxLevel: 24,
      resources: [{ resource: 'Contract Points', base: 280 }],
      scaling: { type: 'exponential', scaling: 1.3 },
      rounding: 'round',
    },
  },
  {
    id: 'w3_rainbow_floor_chance',
    jsonIndex: 20,
    world: 3,
    name: 'Rainbow Floor Chance',
    baseMaxLevel: 10,
    minObelisk: 42,
    effects: [{ stat: 'Rainbow Floor Chance', operation: 'add', gain: 0.3 }],
    cost: {
      maxLevel: 24,
      resources: [{ resource: 'Contract Points', base: 300 }],
      scaling: { type: 'exponential', scaling: 1.25 },
      rounding: 'round',
    },
  },
  {
    id: 'w3_golden_ore_chance',
    jsonIndex: 21,
    world: 3,
    name: 'Golden Ore Chance',
    baseMaxLevel: 15,
    minObelisk: 42,
    effects: [{ stat: 'Golden Ore Chance', operation: 'add', gain: 0.2 }],
    cost: {
      maxLevel: 29,
      resources: [{ resource: 'Contract Points', base: 325 }],
      scaling: { type: 'exponential', scaling: 1.3 },
      rounding: 'round',
    },
  },
  {
    id: 'w3_pickaxe_and_bomb_omega_crit_chance',
    jsonIndex: 22,
    world: 3,
    name: 'Pickaxe & Bomb Omega Crit Chance',
    baseMaxLevel: 15,
    minObelisk: 42,
    effects: [
      { stat: 'Pickaxe Omega Crit Chance', operation: 'add', gain: 2 },
      { stat: 'Bomb Omega Crit Chance', operation: 'add', gain: 2 },
    ],
    cost: {
      maxLevel: 29,
      resources: [{ resource: 'Contract Points', base: 350 }],
      scaling: { type: 'exponential', scaling: 1.3 },
      rounding: 'round',
    },
  },
  {
    id: 'w3_pickaxe_and_bomb_damage',
    jsonIndex: 23,
    world: 3,
    name: 'Pickaxe & Bomb Damage',
    baseMaxLevel: 5,
    minObelisk: 45,
    effects: [
      { stat: 'Pickaxe Damage', operation: 'multiply', gain: 0.08 },
      { stat: 'Bomb Damage', operation: 'multiply', gain: 0.08 },
    ],
    cost: {
      maxLevel: 19,
      resources: [{ resource: 'Contract Points', base: 400 }],
      scaling: { type: 'exponential', scaling: 1.3 },
      rounding: 'round',
    },
  },
  {
    id: 'w3_star_supergiant_chance',
    jsonIndex: 24,
    world: 3,
    name: 'Star Supergiant Chance',
    baseMaxLevel: 5,
    minObelisk: 50,
    effects: [{ stat: 'Star Supergiant Chance', operation: 'add', gain: 0.2 }],
    cost: {
      maxLevel: 19,
      resources: [{ resource: 'Contract Points', base: 520 }],
      scaling: {
        type: 'exponential',
        scaling: 1.25,
        scalingOverrides: [{ level: 3, scaling: 1.3 }],
      },
      rounding: 'round',
    },
  },
  {
    id: 'w3_super_star_supergiant_chance',
    jsonIndex: 25,
    world: 3,
    name: 'Super Star Supergiant Chance',
    baseMaxLevel: 5,
    minObelisk: 52,
    effects: [
      { stat: 'Super Star Supergiant Chance', operation: 'add', gain: 0.1 },
    ],
    cost: {
      maxLevel: 19,
      resources: [{ resource: 'Contract Points', base: 750 }],
      scaling: { type: 'exponential', scaling: 1.3 },
      rounding: 'round',
    },
  },
  {
    id: 'w4_rainbow_vein_multiplier',
    jsonIndex: 26,
    world: 4,
    name: 'Rainbow Vein Multiplier',
    baseMaxLevel: 5,
    minObelisk: 62,
    effects: [
      {
        stat: 'Rainbow Vein Multiplier',
        operation: 'multiply',
        group: 'Contracts',
        gain: 0.01,
      },
    ],
    cost: {
      maxLevel: 19,
      resources: [{ resource: 'Contract Points', base: 2500 }],
      scaling: { type: 'exponential', scaling: 1.3 },
      rounding: 'round',
    },
  },
  {
    id: 'w4_prismatic_floor_multi',
    jsonIndex: 27,
    world: 4,
    name: 'Prismatic Floor Multi',
    baseMaxLevel: 5,
    minObelisk: 64,
    effects: [
      {
        stat: 'Prismatic Floor Multiplier',
        operation: 'multiply',
        group: 'Contracts',
        gain: 0.005,
      },
    ],
    cost: {
      maxLevel: 19,
      resources: [{ resource: 'Contract Points', base: 3250 }],
      scaling: { type: 'exponential', scaling: 1.3 },
      rounding: 'round',
    },
  },
  {
    id: 'w4_all_star_multiplier',
    jsonIndex: 28,
    world: 4,
    name: 'All Star Multiplier',
    baseMaxLevel: 5,
    minObelisk: 65,
    effects: [
      {
        stat: 'All Star Multiplier',
        operation: 'multiply',
        group: 'Contracts',
        gain: 0.0065,
      },
    ],
    cost: {
      maxLevel: 19,
      resources: [{ resource: 'Contract Points', base: 4000 }],
      scaling: { type: 'exponential', scaling: 1.3 },
      rounding: 'round',
    },
  },
  {
    id: 'w4_lootfrog_triple_spawn_chance',
    jsonIndex: 29,
    world: 4,
    name: 'Lootfrog Triple Spawn Chance',
    baseMaxLevel: 5,
    minObelisk: 66,
    effects: [
      { stat: 'Lootfrog Triple Spawn Chance', operation: 'add', gain: 0.1 },
    ],
    cost: {
      maxLevel: 19,
      resources: [{ resource: 'Contract Points', base: 4750 }],
      scaling: { type: 'exponential', scaling: 1.3 },
      rounding: 'round',
    },
  },
  {
    id: 'w4_golden_void_portal_chance',
    jsonIndex: 30,
    world: 4,
    name: 'Golden Void Portal Chance',
    baseMaxLevel: 5,
    minObelisk: 67,
    effects: [
      { stat: 'Golden Void Portal Chance', operation: 'add', gain: 0.1 },
    ],
    cost: {
      maxLevel: 19,
      resources: [{ resource: 'Contract Points', base: 5500 }],
      scaling: { type: 'exponential', scaling: 1.3 },
      rounding: 'round',
    },
  },
  {
    id: 'w4_all_radiant_multis',
    jsonIndex: 31,
    world: 4,
    name: 'All Radiant Multis',
    baseMaxLevel: 5,
    minObelisk: 70,
    effects: [
      {
        stat: 'Star Radiant Multiplier',
        operation: 'multiply',
        group: 'Contracts',
        gain: 0.01,
      },
      {
        stat: 'Super Star Radiant Multiplier',
        operation: 'multiply',
        group: 'Contracts',
        gain: 0.01,
      },
    ],
    cost: {
      maxLevel: 19,
      resources: [{ resource: 'Contract Points', base: 6000 }],
      scaling: { type: 'exponential', scaling: 1.3 },
      rounding: 'round',
    },
  },
  {
    id: 'w4_rune_craft_multi',
    jsonIndex: 32,
    world: 4,
    name: 'Rune Craft Multi',
    baseMaxLevel: 5,
    minObelisk: 71,
    effects: [
      {
        stat: 'Rune Craft Multiplier',
        operation: 'multiply',
        group: 'Contracts',
        gain: 0.005,
      },
    ],
    cost: {
      maxLevel: 19,
      resources: [{ resource: 'Contract Points', base: 6500 }],
      scaling: { type: 'exponential', scaling: 1.3 },
      rounding: 'round',
    },
  },
  {
    id: 'w4_all_portal_multi',
    jsonIndex: 33,
    world: 4,
    name: 'All Portal Multi',
    baseMaxLevel: 5,
    minObelisk: 73,
    effects: [
      {
        stat: 'All Portal Multi',
        operation: 'multiply',
        group: 'Contracts',
        gain: 0.004,
      },
    ],
    cost: {
      maxLevel: 19,
      resources: [{ resource: 'Contract Points', base: 885 }],
      scaling: { type: 'exponential', scaling: 1.3 },
      rounding: 'round',
    },
  },
] as const satisfies readonly ContractUpgrade[];

/** Levels above the base max level that the wiki renders in every Contracts cost table. */
export const contractCapIncrease = 14 as const satisfies number;

/** Contract Points a contract awards before multipliers (Stats/Contracts "Base"). */
export const contractPointsBase = 10 as const satisfies number;

/** Obelisk level that unlocks Contracts. */
export const contractsUnlockObelisk = 12 as const satisfies number;

/** Highest Contract Cost Reduction in percent; it leaves ~0.2% of the base bar requirement. */
export const contractCostReductionMax = 50000 as const satisfies number;

/** Completed contracts after which contracts ask for bars of `world`. */
export const contractBarWorlds = [
  { world: 2, completed: 2500 },
  { world: 3, completed: 5000 },
] as const satisfies readonly {
  readonly world: number;
  readonly completed: number;
}[];
