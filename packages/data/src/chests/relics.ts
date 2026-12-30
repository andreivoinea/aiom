import { type WikiSource, wikiSource } from '../schema/source';
import type { Relic, RelicConstants, RelicTierChance } from './schema';

// Extracted from the Chests article (relic list and rerolling).

export const source = {
  page: 'Chests',
  revid: 32677,
  permalink: 'https://shminer.miraheze.org/w/index.php?oldid=32677',
  fetched: '2026-11-28',
  gameVersion: '2.2.23',
} as const satisfies WikiSource;

export const relicIndexSource = wikiSource(
  'Guides/Working With ExportStats',
  32685,
  null,
);

/**
 * Relics; the effect's level is the number owned, up to `cap`. `jsonIndex` is from
 * `relicIndexSource`, which lists 29 of the 31: Polychrome Vein Card Multi and Rainbow Portal
 * Chance have none.
 */
export const relics = [
  {
    id: 'common_relic_pickaxe_damage',
    jsonIndex: 0,
    tier: 'common',
    name: 'Pickaxe Damage',
    effect: {
      stat: 'Pickaxe Damage',
      operation: 'multiply',
      group: 'Relics',
      gain: 0.03,
    },
    cap: null,
  },
  {
    id: 'common_relic_ore_sell_price',
    jsonIndex: 2,
    tier: 'common',
    name: 'Ore Sell Price',
    effect: {
      stat: 'Ore Sell Price Multiplier',
      operation: 'multiply',
      group: 'Relics',
      gain: 0.03,
    },
    cap: null,
  },
  {
    id: 'common_relic_bomb_crit_chance',
    jsonIndex: 1,
    tier: 'common',
    name: 'Bomb Crit Chance',
    effect: { stat: 'Bomb Crit Chance', operation: 'add', gain: 1 },
    cap: 100,
  },
  {
    id: 'common_relic_experience_gain',
    jsonIndex: 16,
    tier: 'common',
    name: 'Experience Gain',
    effect: {
      stat: 'Experience Gain',
      operation: 'multiply',
      group: 'Relics',
      gain: 0.01,
    },
    cap: 10000,
    requirement: {
      mode: 'AND',
      criteria: [
        {
          criteriaMenu: 'Relics',
          criteriaId: 'Common Relics',
          operator: '>=',
          criterion: 100,
        },
      ],
    },
  },
  {
    id: 'common_relic_bomb_crit_damage',
    jsonIndex: 17,
    tier: 'common',
    name: 'Bomb Crit Damage',
    effect: {
      stat: 'Bomb Crit Damage',
      operation: 'multiply',
      group: 'Relics',
      gain: 0.01,
    },
    cap: 10000,
    requirement: {
      mode: 'AND',
      criteria: [
        {
          criteriaMenu: 'Relics',
          criteriaId: 'Common Relics',
          operator: '>=',
          criterion: 500,
        },
      ],
    },
  },
  {
    id: 'rare_relic_bomb_damage',
    jsonIndex: 7,
    tier: 'rare',
    name: 'Bomb Damage',
    effect: {
      stat: 'Bomb Damage',
      operation: 'multiply',
      group: 'Relics',
      gain: 0.2,
    },
    cap: null,
  },
  {
    id: 'rare_relic_experience_gain',
    jsonIndex: 5,
    tier: 'rare',
    name: 'Experience Gain',
    effect: {
      stat: 'Experience Gain',
      operation: 'multiply',
      group: 'Relics',
      gain: 0.03,
    },
    cap: null,
  },
  {
    id: 'rare_relic_triple_rock_chance',
    jsonIndex: 4,
    tier: 'rare',
    name: 'Triple Rock Chance',
    effect: { stat: 'Triple Rock Chance', operation: 'add', gain: 1 },
    cap: 100,
  },
  {
    id: 'rare_relic_contract_cost_reduction',
    jsonIndex: 18,
    tier: 'rare',
    name: 'Contract Bar Reduction',
    effect: { stat: 'Contract Bar Reduction', operation: 'add', gain: 2 },
    cap: 25000,
    requirement: {
      mode: 'AND',
      criteria: [
        {
          criteriaMenu: 'Obelisk',
          criteriaId: 'Level',
          operator: '>=',
          criterion: 12,
        },
        {
          criteriaMenu: 'Relics',
          criteriaId: 'Rare Relics',
          operator: '>=',
          criterion: 500,
        },
      ],
    },
  },
  {
    id: 'rare_relic_drone_fuel_duration',
    jsonIndex: 19,
    tier: 'rare',
    name: 'Fuel Duration',
    effect: {
      stat: 'Coal Fuel Duration Multiplier',
      operation: 'multiply',
      group: 'Relics',
      gain: 0.0001,
    },
    cap: 2500,
    requirement: {
      mode: 'AND',
      criteria: [
        {
          criteriaMenu: 'Obelisk',
          criteriaId: 'Level',
          operator: '>=',
          criterion: 18,
        },
        {
          criteriaMenu: 'Relics',
          criteriaId: 'Rare Relics',
          operator: '>=',
          criterion: 1500,
        },
      ],
    },
  },
  {
    id: 'epic_relic_pickaxe_damage',
    jsonIndex: 6,
    tier: 'epic',
    name: 'Pickaxe Damage',
    effect: {
      stat: 'Pickaxe Damage',
      operation: 'multiply',
      group: 'Relics',
      gain: 0.1,
    },
    cap: null,
  },
  {
    id: 'epic_relic_bomb_recharge_speed',
    jsonIndex: 10,
    tier: 'epic',
    name: 'Bomb Recharge Speed',
    effect: {
      stat: 'Bomb Recharge Speed',
      operation: 'multiply',
      group: 'Relics',
      gain: 0.02,
    },
    cap: 250,
  },
  {
    id: 'epic_relic_multi_chest_chance',
    jsonIndex: 3,
    tier: 'epic',
    name: 'Multi Chest Chance',
    effect: { stat: 'Multi Chest Chance', operation: 'add', gain: 2 },
    cap: 50,
  },
  {
    id: 'epic_relic_bomb_capacity',
    jsonIndex: 20,
    tier: 'epic',
    name: 'Bomb Capacity',
    effect: { stat: 'Bomb Capacity', operation: 'add', gain: 1 },
    cap: 2500,
    requirement: {
      mode: 'AND',
      criteria: [
        {
          criteriaMenu: 'Relics',
          criteriaId: 'Epic Relics',
          operator: '>=',
          criterion: 100,
        },
      ],
    },
  },
  {
    id: 'epic_relic_golden_floor_multi',
    jsonIndex: 21,
    tier: 'epic',
    name: 'Golden Floor Multi',
    effect: {
      stat: 'Golden Floor Multiplier',
      operation: 'multiply',
      group: 'Relics',
      gain: 0.001,
    },
    cap: 500,
    requirement: {
      mode: 'AND',
      criteria: [
        {
          criteriaMenu: 'Relics',
          criteriaId: 'Epic Relics',
          operator: '>=',
          criterion: 500,
        },
      ],
    },
  },
  {
    id: 'legendary_relic_5x_craft_chance',
    jsonIndex: 8,
    tier: 'legendary',
    name: '5x Craft Chance',
    effect: { stat: 'Craft 5x Chance', operation: 'add', gain: 1 },
    cap: 100,
  },
  {
    id: 'legendary_relic_prestige_point_gain',
    jsonIndex: 9,
    tier: 'legendary',
    name: 'Prestige Point Gain',
    effect: {
      stat: 'Prestige Point Gain',
      operation: 'multiply',
      group: 'Relics',
      gain: 0.15,
    },
    cap: null,
  },
  {
    id: 'legendary_relic_obelisk_fight_length',
    jsonIndex: 11,
    tier: 'legendary',
    name: 'Obelisk Fight Length',
    effect: { stat: 'Obelisk Fight Length', operation: 'add', gain: 12 },
    cap: 100,
  },
  {
    id: 'legendary_relic_vein_income_multiplier',
    jsonIndex: 22,
    tier: 'legendary',
    name: 'Vein Income Multiplier',
    effect: {
      stat: 'Vein Income Multiplier',
      operation: 'multiply',
      group: 'Relics',
      gain: 0.001,
    },
    cap: 500,
    requirement: {
      mode: 'AND',
      criteria: [
        {
          criteriaMenu: 'Obelisk',
          criteriaId: 'Level',
          operator: '>=',
          criterion: 19,
        },
        {
          criteriaMenu: 'Relics',
          criteriaId: 'Legendary Relics',
          operator: '>=',
          criterion: 150,
        },
      ],
    },
  },
  {
    id: 'legendary_relic_star_spawn_rate',
    jsonIndex: 23,
    tier: 'legendary',
    name: 'Star Spawn Rate',
    effect: {
      stat: 'Star Spawn Rate',
      operation: 'multiply',
      group: 'Relics',
      gain: 0.001,
    },
    cap: 300,
    requirement: {
      mode: 'AND',
      criteria: [
        {
          criteriaMenu: 'Obelisk',
          criteriaId: 'Level',
          operator: '>=',
          criterion: 23,
        },
        {
          criteriaMenu: 'Relics',
          criteriaId: 'Legendary Relics',
          operator: '>=',
          criterion: 300,
        },
      ],
    },
  },
  {
    id: 'mythic_relic_20x_craft_chance',
    jsonIndex: 12,
    tier: 'mythic',
    name: '20x Craft Chance',
    effect: { stat: 'Craft 20x Chance', operation: 'add', gain: 1 },
    cap: 100,
  },
  {
    id: 'mythic_relic_all_bomb_multipliers',
    jsonIndex: 13,
    tier: 'mythic',
    name: 'All Bomb Multipliers',
    effect: { stat: 'All Bomb Multipliers', operation: 'add', gain: 5 },
    cap: null,
  },
  {
    id: 'mythic_relic_golden_floor_chance',
    jsonIndex: 14,
    tier: 'mythic',
    name: 'Golden Floor Chance',
    effect: { stat: 'Golden Floor Chance', operation: 'add', gain: 5 },
    cap: 20,
  },
  {
    id: 'mythic_relic_pet_level_up_chance',
    jsonIndex: 24,
    tier: 'mythic',
    name: 'Pet Level Up Chance',
    effect: { stat: 'Pet Level Up Chance', operation: 'add', gain: 0.5 },
    cap: 50,
    requirement: {
      mode: 'AND',
      criteria: [
        {
          criteriaMenu: 'Obelisk',
          criteriaId: 'Level',
          operator: '>=',
          criterion: 17,
        },
        {
          criteriaMenu: 'Relics',
          criteriaId: 'Mythic Relics',
          operator: '>=',
          criterion: 75,
        },
      ],
    },
  },
  {
    id: 'mythic_relic_star_supernova_chance',
    jsonIndex: 25,
    tier: 'mythic',
    name: 'Star Supernova Chance',
    effect: { stat: 'Star Supernova Chance', operation: 'add', gain: 0.1 },
    cap: 100,
    requirement: {
      mode: 'AND',
      criteria: [
        {
          criteriaMenu: 'Obelisk',
          criteriaId: 'Level',
          operator: '>=',
          criterion: 23,
        },
        {
          criteriaMenu: 'Relics',
          criteriaId: 'Mythic Relics',
          operator: '>=',
          criterion: 125,
        },
      ],
    },
  },
  {
    id: 'mythic_relic_polychrome_vein_card_multi',
    tier: 'mythic',
    name: 'Polychrome Vein Card Multi',
    effect: {
      stat: 'Polychrome Vein Card Multi',
      operation: 'add',
      gain: 0.05,
    },
    cap: 500,
    requirement: {
      mode: 'AND',
      criteria: [
        {
          criteriaMenu: 'Obelisk',
          criteriaId: 'Level',
          operator: '>=',
          criterion: 50,
        },
        {
          criteriaMenu: 'Relics',
          criteriaId: 'Mythic Relics',
          operator: '>=',
          criterion: 250,
        },
      ],
    },
  },
  {
    id: 'divine_relic_rainbow_floor_chance',
    jsonIndex: 15,
    tier: 'divine',
    name: 'Rainbow Floor Chance',
    effect: { stat: 'Rainbow Floor Chance', operation: 'add', gain: 1 },
    cap: null,
  },
  {
    id: 'divine_relic_supernova_multipliers',
    jsonIndex: 26,
    tier: 'divine',
    name: 'Supernova Multipliers',
    effect: { stat: 'Supernova Multipliers', operation: 'add', gain: 2 },
    cap: 5,
    requirement: {
      mode: 'AND',
      criteria: [
        {
          criteriaMenu: 'Obelisk',
          criteriaId: 'Level',
          operator: '>=',
          criterion: 23,
        },
        {
          criteriaMenu: 'Relics',
          criteriaId: 'Divine Relics',
          operator: '>=',
          criterion: 3,
        },
      ],
    },
  },
  {
    id: 'divine_relic_rainbow_floor_multi',
    jsonIndex: 27,
    tier: 'divine',
    name: 'Rainbow Floor Multi',
    effect: {
      stat: 'Rainbow Floor Multiplier',
      operation: 'multiply',
      group: 'Relics',
      gain: 0.2,
    },
    cap: 5,
    requirement: {
      mode: 'AND',
      criteria: [
        {
          criteriaMenu: 'Obelisk',
          criteriaId: 'Level',
          operator: '>=',
          criterion: 25,
        },
        {
          criteriaMenu: 'Relics',
          criteriaId: 'Divine Relics',
          operator: '>=',
          criterion: 6,
        },
      ],
    },
  },
  {
    id: 'divine_relic_fishing_ticks5x_chance',
    jsonIndex: 28,
    tier: 'divine',
    name: 'Fishing Ticks 5x Chance',
    effect: { stat: '5x Tick Chance', operation: 'add', gain: 2 },
    cap: 5,
    requirement: {
      mode: 'AND',
      criteria: [
        {
          criteriaMenu: 'Obelisk',
          criteriaId: 'Level',
          operator: '>=',
          criterion: 37,
        },
        {
          criteriaMenu: 'Relics',
          criteriaId: 'Divine Relics',
          operator: '>=',
          criterion: 10,
        },
      ],
    },
  },
  {
    id: 'divine_relic_rainbow_portal_chance',
    tier: 'divine',
    name: 'Rainbow Portal Chance',
    effect: { stat: 'Rainbow Void Portal Chance', operation: 'add', gain: 0.5 },
    cap: 5,
    requirement: {
      mode: 'AND',
      criteria: [
        {
          criteriaMenu: 'Obelisk',
          criteriaId: 'Level',
          operator: '>=',
          criterion: 64,
        },
        {
          criteriaMenu: 'Relics',
          criteriaId: 'Divine Relics',
          operator: '>=',
          criterion: 30,
        },
      ],
    },
  },
] satisfies readonly Relic[];

/** Chance (%) of each tier per relic chest or reroll. */
export const relicTierChances = [
  { tier: 'common', chance: 48 },
  { tier: 'rare', chance: 30 },
  { tier: 'epic', chance: 14 },
  { tier: 'legendary', chance: 7 },
  { tier: 'mythic', chance: 1 },
  { tier: 'divine', chance: 0.004 },
] satisfies readonly RelicTierChance[];

export const relicConstants = {
  divineCapBase: 5,
  divineCapMax: 35,
  rerollGemCost: 200,
  mythicChanceWithSkinRewards: [
    { skinReward: 1, chance: 0.01020408163265306 },
    { skinReward: 7, chance: 0.010752688172043012 },
  ],
} satisfies RelicConstants;
