import type { WikiSource } from '../schema/source';
import type { LootbugBuff, LootbugConstants } from './schema';

// Extracted from the Lootbugs article (buff tables and footnotes).

export const source = {
  page: 'Lootbugs',
  revid: 31651,
  permalink: 'https://shminer.miraheze.org/w/index.php?oldid=31651',
  fetched: '2026-11-28',
  gameVersion: '2.2.23',
} as const satisfies WikiSource;

export const lootbugConstants = {
  spawnIntervalSeconds: 1200,
} satisfies LootbugConstants;

/**
 * Free and gem buffs. A claim picks one buff per kind by weight among those whose requirement is
 * met; amounts and durations are then multiplied by the Lootbug Loot Multiplier.
 */
export const lootbugBuffs = [
  {
    id: 'free_gems',
    kind: 'free',
    name: 'Gems',
    reward: { kind: 'resource', resource: 'Gems', amount: 2 },
    weight: 30,
  },
  {
    id: 'free_item_chest',
    kind: 'free',
    name: 'Item Chest',
    reward: { kind: 'resource', resource: 'Item Chests', amount: 1 },
    weight: 35,
  },
  {
    id: 'free_relic_chest',
    kind: 'free',
    name: 'Relic Chest',
    reward: { kind: 'resource', resource: 'Relic Chests', amount: 1 },
    weight: 5,
  },
  {
    id: 'free_cherry_charges',
    kind: 'free',
    name: 'Cherry Charges',
    reward: { kind: 'resource', resource: 'Cherry Bomb Charges', amount: 10 },
    weight: 20,
    requirement: {
      mode: 'AND',
      criteria: [
        {
          criteriaMenu: 'Bombs',
          criteriaId: 'Cherry Bomb',
          operator: '>=',
          criterion: 1,
        },
        {
          criteriaMenu: 'Obelisk',
          criteriaId: 'Level',
          operator: '>=',
          criterion: 10,
        },
      ],
    },
  },
  {
    id: 'free_2x_ore_income',
    kind: 'free',
    name: '2x Ore Income',
    reward: {
      kind: 'buff',
      duration: 120,
      effects: [
        { stat: 'Ore Income Multiplier', operation: 'multiply', gain: 1 },
      ],
    },
    weight: 15,
  },
  {
    id: 'free_3x_vein_spawn_rate',
    kind: 'free',
    name: '3x Vein Spawn Rate',
    reward: {
      kind: 'buff',
      duration: 120,
      effects: [{ stat: 'Vein Spawn Rate', operation: 'multiply', gain: 2 }],
    },
    weight: 20,
    requirement: {
      mode: 'AND',
      criteria: [
        {
          criteriaMenu: 'Construct',
          criteriaId: 'Stone Vein Research',
          operator: '>=',
          criterion: 1,
        },
      ],
    },
  },
  {
    id: 'free_2x_game_speed',
    kind: 'free',
    name: '2x Game Speed',
    reward: {
      kind: 'buff',
      duration: 120,
      effects: [
        { stat: 'Game Speed Multiplier', operation: 'multiply', gain: 1 },
      ],
    },
    weight: 15,
  },
  {
    id: 'free_2x_star_spawn_rate',
    kind: 'free',
    name: '2x Star Spawn Rate',
    reward: {
      kind: 'buff',
      duration: 120,
      effects: [{ stat: 'Star Spawn Rate', operation: 'multiply', gain: 1 }],
    },
    weight: 16,
    weightChanges: [
      {
        weight: 26,
        requirement: {
          mode: 'AND',
          criteria: [
            {
              criteriaMenu: 'Stargazing',
              criteriaId: 'Star Auto Catch Chance',
              operator: '>=',
              criterion: 75,
            },
          ],
        },
      },
    ],
    requirement: {
      mode: 'AND',
      criteria: [
        {
          criteriaMenu: 'Stargazing',
          criteriaId: 'Telescope',
          operator: '>=',
          criterion: 1,
        },
      ],
    },
  },
  {
    id: 'free_100_percent_auto_catch',
    kind: 'free',
    name: '100% Auto-Catch',
    reward: {
      kind: 'buff',
      duration: 240,
      effects: [
        { stat: 'Star Auto Catch Chance', operation: 'add', gain: 100 },
      ],
    },
    weight: 20,
    weightChanges: [
      {
        weight: 0,
        requirement: {
          mode: 'AND',
          criteria: [
            {
              criteriaMenu: 'Stargazing',
              criteriaId: 'Star Auto Catch Chance',
              operator: '>=',
              criterion: 75,
            },
          ],
        },
      },
    ],
    requirement: {
      mode: 'AND',
      criteria: [
        {
          criteriaMenu: 'Stargazing',
          criteriaId: 'Telescope',
          operator: '>=',
          criterion: 1,
        },
      ],
    },
  },
  {
    id: 'gem_item_chest',
    kind: 'gem',
    name: 'Item Chests',
    reward: { kind: 'resource', resource: 'Item Chests', amount: 3 },
    gemCost: 15,
    weight: 18,
    weightChanges: [
      {
        weight: 14,
        requirement: {
          mode: 'AND',
          criteria: [
            {
              criteriaMenu: 'Obelisk',
              criteriaId: 'Level',
              operator: '>=',
              criterion: 37,
            },
          ],
        },
      },
    ],
  },
  {
    id: 'gem_relic_chest',
    kind: 'gem',
    name: 'Relic Chest',
    reward: { kind: 'resource', resource: 'Relic Chests', amount: 1 },
    gemCost: 15,
    weight: 10,
  },
  {
    id: 'gem_cherry_bomb',
    kind: 'gem',
    name: 'Cherry Charges',
    reward: { kind: 'resource', resource: 'Cherry Bomb Charges', amount: 100 },
    gemCost: 15,
    weight: 20,
    weightChanges: [
      {
        weight: 0,
        requirement: {
          mode: 'AND',
          criteria: [
            {
              criteriaMenu: 'Fishing',
              criteriaId: 'Unlocked',
              operator: '>=',
              criterion: 1,
            },
          ],
        },
      },
    ],
    requirement: {
      mode: 'AND',
      criteria: [
        {
          criteriaMenu: 'Bombs',
          criteriaId: 'Cherry Bomb',
          operator: '>=',
          criterion: 1,
        },
        {
          criteriaMenu: 'Obelisk',
          criteriaId: 'Level',
          operator: '>=',
          criterion: 10,
        },
      ],
    },
  },
  {
    id: 'gem_2x_ore_income',
    kind: 'gem',
    name: '2x Ore Income',
    reward: {
      kind: 'buff',
      duration: 600,
      effects: [
        { stat: 'Ore Income Multiplier', operation: 'multiply', gain: 1 },
      ],
    },
    gemCost: 15,
    weight: 24,
  },
  {
    id: 'gem_3x_vein_spawn_rate',
    kind: 'gem',
    name: '3x Vein Spawn Rate',
    reward: {
      kind: 'buff',
      duration: 600,
      effects: [{ stat: 'Vein Spawn Rate', operation: 'multiply', gain: 2 }],
    },
    gemCost: 15,
    weight: 20,
    requirement: {
      mode: 'AND',
      criteria: [
        {
          criteriaMenu: 'Construct',
          criteriaId: 'Stone Vein Research',
          operator: '>=',
          criterion: 1,
        },
      ],
    },
  },
  {
    id: 'gem_2x_game_speed',
    kind: 'gem',
    name: '2x Game Speed',
    reward: {
      kind: 'buff',
      duration: 600,
      effects: [
        { stat: 'Game Speed Multiplier', operation: 'multiply', gain: 1 },
      ],
    },
    gemCost: 15,
    weight: 24,
  },
  {
    id: 'gem_10x_bomb_recharge',
    kind: 'gem',
    name: '10x Bomb Recharge',
    reward: {
      kind: 'buff',
      duration: 120,
      effects: [
        { stat: 'Bomb Recharge Speed', operation: 'multiply', gain: 9 },
      ],
    },
    gemCost: 15,
    weight: 3,
  },
  {
    id: 'gem_2x_star_spawn_rate',
    kind: 'gem',
    name: '2x Star Spawn Rate',
    reward: {
      kind: 'buff',
      duration: 600,
      effects: [{ stat: 'Star Spawn Rate', operation: 'multiply', gain: 1 }],
    },
    gemCost: 25,
    weight: 16,
    weightChanges: [
      {
        weight: 26,
        requirement: {
          mode: 'AND',
          criteria: [
            {
              criteriaMenu: 'Stargazing',
              criteriaId: 'Star Auto Catch Chance',
              operator: '>=',
              criterion: 75,
            },
          ],
        },
      },
    ],
    requirement: {
      mode: 'AND',
      criteria: [
        {
          criteriaMenu: 'Stargazing',
          criteriaId: 'Telescope',
          operator: '>=',
          criterion: 1,
        },
      ],
    },
  },
  {
    id: 'gem_100_percent_auto_catch',
    kind: 'gem',
    name: '100% Auto-Catch',
    reward: {
      kind: 'buff',
      duration: 1200,
      effects: [
        { stat: 'Star Auto Catch Chance', operation: 'add', gain: 100 },
      ],
    },
    gemCost: 25,
    weight: 20,
    weightChanges: [
      {
        weight: 0,
        requirement: {
          mode: 'AND',
          criteria: [
            {
              criteriaMenu: 'Stargazing',
              criteriaId: 'Star Auto Catch Chance',
              operator: '>=',
              criterion: 75,
            },
          ],
        },
      },
    ],
    requirement: {
      mode: 'AND',
      criteria: [
        {
          criteriaMenu: 'Stargazing',
          criteriaId: 'Telescope',
          operator: '>=',
          criterion: 1,
        },
      ],
    },
  },
  {
    id: 'gem_archaeology_banked_seconds',
    kind: 'gem',
    name: 'Archaeology Banked Seconds',
    reward: {
      kind: 'resource',
      resource: 'Archaeology Banked Seconds',
      amount: 600,
    },
    gemCost: 25,
    weight: 8,
    requirement: {
      mode: 'AND',
      criteria: [
        {
          criteriaMenu: 'Obelisk',
          criteriaId: 'Level',
          operator: '>=',
          criterion: 30,
        },
      ],
    },
  },
  {
    id: 'gem_archaeology_banked_seconds_ascended',
    kind: 'gem',
    name: 'Archaeology Banked Seconds',
    reward: {
      kind: 'resource',
      resource: 'Archaeology Banked Seconds',
      perHighestStage: 2,
      amount: 6,
      maxHighestStage: 200,
    },
    gemCost: 25,
    weight: 8,
    requirement: {
      mode: 'AND',
      criteria: [
        {
          criteriaMenu: 'Archaeology',
          criteriaId: 'Ascension',
          operator: '>=',
          criterion: 1,
        },
      ],
    },
  },
  {
    id: 'gem_fishing_ticks',
    kind: 'gem',
    name: 'Fishing Ticks',
    reward: { kind: 'resource', resource: 'Fishing Ticks', amount: 12 },
    gemCost: 35,
    weight: 11,
    requirement: {
      mode: 'AND',
      criteria: [
        {
          criteriaMenu: 'Obelisk',
          criteriaId: 'Level',
          operator: '>=',
          criterion: 37,
        },
      ],
    },
  },
] satisfies readonly LootbugBuff[];
