// Generated from the local wiki dump by tools/wp-c (outside the repo); edit the generator, not this file.
import { wikiSource } from '../schema/source';
import type { Skill } from './schema';

/**
 * Costs, obelisk levels and values: Skill-Tree. Ids, json indices, parents, positions, caps and
 * effect lines: User:Painezor/sandbox2 (the Module:SkillTree form, D10). Cost scaling and the
 * skill point's gem price: Module:SkillTree. `since` markers: Update:V2.2.50 (D36).
 */
export const skillTreeSources = [
  wikiSource('Skill-Tree', 32714, '2.2.23'),
  wikiSource('User:Painezor/sandbox2', 32024, '2.2.23'),
  wikiSource('Module:SkillTree', 32018, null),
  wikiSource('Update:V2.2.50', 30526, null),
] as const;

/** Gems one skill point costs in the Store (Skill-Tree; Module:SkillTree prices every level so). */
export const skillPointGemPrice = 125;

/** All 70 skills, in export (`skill_tree_nodes_array`) order. */
export const skills: readonly Skill[] = [
  {
    id: 'lucky_strikes',
    sourceId: 'Lucky Strikes',
    jsonIndex: 0,
    position: { column: 5, row: 1 },
    unlock: {
      mode: 'AND',
      criteria: [{ criteriaId: 'Obelisk Level', operator: '>=', criterion: 4 }],
    },
    cost: {
      maxLevel: 1,
      resources: [{ resource: 'Skill Points', base: 1 }],
      scaling: { type: 'exponential', scaling: 1.25 },
      rounding: 'round',
    },
    effects: [
      { stat: 'Pickaxe Crit Chance', operator: '+', value: 5, unit: '%' },
      { stat: 'Pickaxe Crit Damage', operator: '+', value: 15, unit: '%' },
    ],
  },
  {
    id: 'bigger_blasts',
    sourceId: 'Bigger Blasts',
    jsonIndex: 1,
    position: { column: 3, row: 2 },
    unlock: {
      mode: 'AND',
      criteria: [{ criteriaId: 'Lucky Strikes', operator: '>=', criterion: 1 }],
    },
    cost: {
      maxLevel: 1,
      resources: [{ resource: 'Skill Points', base: 1 }],
      scaling: { type: 'exponential', scaling: 1.25 },
      rounding: 'round',
    },
    effects: [{ stat: 'Bomb Damage', operator: '+', value: 25, unit: '%' }],
  },
  {
    id: 'ore_efficiency',
    sourceId: 'Ore Efficiency',
    jsonIndex: 2,
    position: { column: 7, row: 2 },
    unlock: {
      mode: 'AND',
      criteria: [{ criteriaId: 'Lucky Strikes', operator: '>=', criterion: 1 }],
    },
    cost: {
      maxLevel: 1,
      resources: [{ resource: 'Skill Points', base: 1 }],
      scaling: { type: 'exponential', scaling: 1.25 },
      rounding: 'round',
    },
    effects: [
      { stat: 'Double Craft Chance', operator: '+', value: 5, unit: '%' },
    ],
  },
  {
    id: 'swing_harder',
    sourceId: 'Swing Harder',
    jsonIndex: 3,
    position: { column: 3, row: 4 },
    unlock: {
      mode: 'AND',
      criteria: [{ criteriaId: 'Bigger Blasts', operator: '>=', criterion: 1 }],
    },
    cost: {
      maxLevel: 1,
      resources: [{ resource: 'Skill Points', base: 1 }],
      scaling: { type: 'exponential', scaling: 1.25 },
      rounding: 'round',
    },
    effects: [{ stat: 'Pickaxe Damage', operator: '+', value: 20, unit: '%' }],
  },
  {
    id: 'ingot_intuition',
    sourceId: 'Ingot Intuition',
    jsonIndex: 4,
    position: { column: 7, row: 4 },
    unlock: {
      mode: 'AND',
      criteria: [
        { criteriaId: 'Ore Efficiency', operator: '>=', criterion: 1 },
      ],
    },
    cost: {
      maxLevel: 1,
      resources: [{ resource: 'Skill Points', base: 1 }],
      scaling: { type: 'exponential', scaling: 1.25 },
      rounding: 'round',
    },
    effects: [
      { stat: 'Pickaxe Bar Cost', operator: '+', value: -10, unit: '' },
    ],
  },
  {
    id: 'all_round_bomber',
    sourceId: 'All-Round Bomber',
    jsonIndex: 5,
    position: { column: 2, row: 6 },
    unlock: {
      mode: 'AND',
      criteria: [{ criteriaId: 'Swing Harder', operator: '>=', criterion: 1 }],
    },
    cost: {
      maxLevel: 1,
      resources: [{ resource: 'Skill Points', base: 2 }],
      scaling: { type: 'exponential', scaling: 1.25 },
      rounding: 'round',
    },
    effects: [
      { stat: 'Bomb Damage', operator: '+', value: 40, unit: '%' },
      { stat: 'Bomb Recharge Rate', operator: '+', value: 10, unit: '%' },
      { stat: 'Bomb Crit Chance', operator: '+', value: 5, unit: '%' },
    ],
  },
  {
    id: 'arsenal_advancement',
    sourceId: 'Arsenal Advancement',
    jsonIndex: 6,
    position: { column: 4, row: 6 },
    unlock: {
      mode: 'AND',
      criteria: [{ criteriaId: 'Swing Harder', operator: '>=', criterion: 1 }],
    },
    cost: {
      maxLevel: 1,
      resources: [{ resource: 'Skill Points', base: 3 }],
      scaling: { type: 'exponential', scaling: 1.25 },
      rounding: 'round',
    },
    effects: [
      { stat: 'Increase Bomb Capacity', operator: '+', value: 10, unit: '' },
      { stat: 'Bomb Damage', operator: '+', value: 10, unit: '%' },
      { stat: 'Free Bomb Chance', operator: '+', value: 1, unit: '%' },
    ],
  },
  {
    id: 'easy_progressor',
    sourceId: 'Easy Progressor',
    jsonIndex: 7,
    position: { column: 6, row: 6 },
    unlock: {
      mode: 'AND',
      criteria: [
        { criteriaId: 'Ingot Intuition', operator: '>=', criterion: 1 },
      ],
    },
    cost: {
      maxLevel: 1,
      resources: [{ resource: 'Skill Points', base: 3 }],
      scaling: { type: 'exponential', scaling: 1.25 },
      rounding: 'round',
    },
    effects: [
      { stat: 'Floor Clear Requirement', operator: '+', value: -10, unit: '%' },
      { stat: 'Prestige Point Gain', operator: '', value: 1.2, unit: 'x' },
      { stat: 'Ore Sell Price', operator: '', value: 1.2, unit: 'x' },
    ],
  },
  {
    id: 'wait_my_crits_can_crit',
    sourceId: 'Wait My Crits Can Crit?',
    jsonIndex: 8,
    position: { column: 8, row: 6 },
    unlock: {
      mode: 'AND',
      criteria: [
        { criteriaId: 'Ingot Intuition', operator: '>=', criterion: 1 },
      ],
    },
    cost: {
      maxLevel: 1,
      resources: [{ resource: 'Skill Points', base: 2 }],
      scaling: { type: 'exponential', scaling: 1.25 },
      rounding: 'round',
    },
    effects: [
      {
        stat: 'Pickaxe Super Crit Chance',
        operator: '+',
        value: 10,
        unit: '%',
      },
    ],
  },
  {
    id: 'pp_go_up',
    sourceId: 'PP Go Up',
    jsonIndex: 9,
    position: { column: 2, row: 8 },
    unlock: {
      mode: 'AND',
      criteria: [
        { criteriaId: 'All-Round Bomber', operator: '>=', criterion: 1 },
      ],
    },
    cost: {
      maxLevel: 1,
      resources: [{ resource: 'Skill Points', base: 2 }],
      scaling: { type: 'exponential', scaling: 1.25 },
      rounding: 'round',
    },
    effects: [
      { stat: 'Prestige Point Gain', operator: '+', value: 25, unit: '%' },
      { stat: 'Exp Gain', operator: '+', value: 25, unit: '%' },
    ],
  },
  {
    id: 'gems_chests',
    sourceId: 'Gems & Chests',
    jsonIndex: 10,
    position: { column: 8, row: 8 },
    unlock: {
      mode: 'AND',
      criteria: [
        { criteriaId: 'Wait My Crits Can Crit?', operator: '>=', criterion: 1 },
      ],
    },
    cost: {
      maxLevel: 1,
      resources: [{ resource: 'Skill Points', base: 2 }],
      scaling: { type: 'exponential', scaling: 1.25 },
      rounding: 'round',
    },
    effects: [
      { stat: 'Gems from Freebie', operator: '+', value: 1, unit: '' },
      { stat: 'Freebie Relic Chance', operator: '+', value: 1, unit: '%' },
    ],
  },
  {
    id: 'super_damage',
    sourceId: 'Super Damage',
    jsonIndex: 11,
    position: { column: 2, row: 10 },
    unlock: {
      mode: 'AND',
      criteria: [{ criteriaId: 'PP Go Up', operator: '>=', criterion: 1 }],
    },
    cost: {
      maxLevel: 1,
      resources: [{ resource: 'Skill Points', base: 4 }],
      scaling: { type: 'exponential', scaling: 1.25 },
      rounding: 'round',
    },
    effects: [
      { stat: 'Pickaxe Damage', operator: '+', value: 40, unit: '%' },
      { stat: 'Pickaxe Crit Damage', operator: '+', value: 20, unit: '%' },
      { stat: 'Pickaxe Radius', operator: '+', value: 15, unit: '%' },
    ],
  },
  {
    id: 'just_wait_faster',
    sourceId: 'Just Wait Faster',
    jsonIndex: 12,
    position: { column: 8, row: 10 },
    unlock: {
      mode: 'AND',
      criteria: [{ criteriaId: 'Gems & Chests', operator: '>=', criterion: 1 }],
    },
    cost: {
      maxLevel: 1,
      resources: [{ resource: 'Skill Points', base: 4 }],
      scaling: { type: 'exponential', scaling: 1.25 },
      rounding: 'round',
    },
    effects: [{ stat: 'Freebie Timer', operator: '+', value: -60, unit: 's' }],
  },
  {
    id: 'hefty_hammers',
    sourceId: 'Hefty Hammers',
    jsonIndex: 13,
    position: { column: 3, row: 12 },
    unlock: {
      mode: 'AND',
      criteria: [{ criteriaId: 'PP Go Up', operator: '>=', criterion: 1 }],
    },
    cost: {
      maxLevel: 1,
      resources: [{ resource: 'Skill Points', base: 3 }],
      scaling: { type: 'exponential', scaling: 1.25 },
      rounding: 'round',
    },
    effects: [
      { stat: 'Triple Craft Chance', operator: '+', value: 5, unit: '%' },
      { stat: '10x Craft Chance', operator: '+', value: 1, unit: '%' },
    ],
  },
  {
    id: 'relic_rampage',
    sourceId: 'Relic Rampage',
    jsonIndex: 14,
    position: { column: 7, row: 12 },
    unlock: {
      mode: 'AND',
      criteria: [{ criteriaId: 'Gems & Chests', operator: '>=', criterion: 1 }],
    },
    cost: {
      maxLevel: 1,
      resources: [{ resource: 'Skill Points', base: 3 }],
      scaling: { type: 'exponential', scaling: 1.25 },
      rounding: 'round',
    },
    effects: [
      {
        stat: 'Pickaxe Damage',
        operator: '+',
        value: 0.1,
        unit: '%',
        per: 'Relic Chest Opened',
      },
    ],
  },
  {
    id: 'chronokeeper',
    sourceId: 'Chronokeeper',
    jsonIndex: 15,
    position: { column: 3, row: 15 },
    unlock: {
      mode: 'AND',
      criteria: [{ criteriaId: 'Hefty Hammers', operator: '>=', criterion: 1 }],
    },
    cost: {
      maxLevel: 1,
      resources: [{ resource: 'Skill Points', base: 5 }],
      scaling: { type: 'exponential', scaling: 1.25 },
      rounding: 'round',
    },
    effects: [
      { stat: 'Offline Items And Relics', operator: '', value: 2, unit: 'x' },
      { stat: 'Banked Freebie Cap', operator: '+', value: 1, unit: '' },
      { stat: 'Bomb Capacity', operator: '+', value: 10, unit: '' },
    ],
  },
  {
    id: 'gem_bomb',
    sourceId: 'Gem Bomb',
    jsonIndex: 16,
    position: { column: 7, row: 15 },
    unlock: {
      mode: 'AND',
      criteria: [{ criteriaId: 'Relic Rampage', operator: '>=', criterion: 1 }],
    },
    cost: {
      maxLevel: 1,
      resources: [{ resource: 'Skill Points', base: 5 }],
      scaling: { type: 'exponential', scaling: 1.25 },
      rounding: 'round',
    },
    effects: [],
    unlocks: 'Unlock Gem Bomb',
  },
  {
    id: 'mechanical_evolution',
    sourceId: 'Mechanical Evolution',
    jsonIndex: 17,
    position: { column: 2, row: 17 },
    unlock: {
      mode: 'AND',
      criteria: [{ criteriaId: 'Hefty Hammers', operator: '>=', criterion: 1 }],
    },
    cost: {
      maxLevel: 1,
      resources: [{ resource: 'Skill Points', base: 7 }],
      scaling: { type: 'exponential', scaling: 1.25 },
      rounding: 'round',
    },
    effects: [
      { stat: 'Drone Upgrade Level Cap', operator: '+', value: 3, unit: '' },
    ],
  },
  {
    id: 'treasure_hunter',
    sourceId: 'Treasure Hunter',
    jsonIndex: 18,
    position: { column: 8, row: 17 },
    unlock: {
      mode: 'AND',
      criteria: [{ criteriaId: 'Relic Rampage', operator: '>=', criterion: 1 }],
    },
    cost: {
      maxLevel: 1,
      resources: [{ resource: 'Skill Points', base: 7 }],
      scaling: { type: 'exponential', scaling: 1.25 },
      rounding: 'round',
    },
    effects: [
      { stat: 'Freebie Relic Chance', operator: '+', value: 1, unit: '%' },
      {
        stat: 'Freebie Relic Chance',
        operator: '+',
        value: 1,
        unit: '%',
        per: '250 Relics Opened',
        perAmount: 250,
      },
    ],
  },
  {
    id: 'demolition_expert',
    sourceId: 'Demolition Expert',
    jsonIndex: 19,
    position: { column: 3, row: 19 },
    unlock: {
      mode: 'AND',
      criteria: [{ criteriaId: 'Chronokeeper', operator: '>=', criterion: 1 }],
    },
    cost: {
      maxLevel: 1,
      resources: [{ resource: 'Skill Points', base: 5 }],
      scaling: { type: 'exponential', scaling: 1.25 },
      rounding: 'round',
    },
    effects: [
      {
        stat: 'Bomb Crit Damage',
        operator: '+',
        value: 0.5,
        unit: '%',
        per: 'Bomb Crit Chance',
      },
      { stat: 'Bomb Super Crit Chance', operator: '+', value: 20, unit: '%' },
      { stat: 'Free Bomb Chance', operator: '+', value: 3, unit: '%' },
    ],
  },
  {
    id: 'wait_my_super_crits_can_crit',
    sourceId: 'Wait My Super Crits Can Crit?',
    jsonIndex: 20,
    position: { column: 7, row: 19 },
    unlock: {
      mode: 'AND',
      criteria: [{ criteriaId: 'Gem Bomb', operator: '>=', criterion: 1 }],
    },
    cost: {
      maxLevel: 1,
      resources: [{ resource: 'Skill Points', base: 5 }],
      scaling: { type: 'exponential', scaling: 1.25 },
      rounding: 'round',
    },
    effects: [
      {
        stat: 'Pickaxe Ultra Crit Chance',
        operator: '+',
        value: 20,
        unit: '%',
      },
    ],
  },
  {
    id: 'auto_bomber',
    sourceId: 'Auto-Bomber',
    jsonIndex: 21,
    position: { column: 3, row: 22 },
    unlock: {
      mode: 'AND',
      criteria: [
        { criteriaId: 'Demolition Expert', operator: '>=', criterion: 1 },
      ],
    },
    cost: {
      maxLevel: 1,
      resources: [{ resource: 'Skill Points', base: 10 }],
      scaling: { type: 'exponential', scaling: 1.25 },
      rounding: 'round',
    },
    effects: [],
    unlocks: 'Unlock Auto-Bomber',
  },
  {
    id: 'perfect_gold',
    sourceId: 'Perfect Gold',
    jsonIndex: 22,
    position: { column: 7, row: 22 },
    unlock: {
      mode: 'AND',
      criteria: [
        {
          criteriaId: 'Wait My Super Crits Can Crit?',
          operator: '>=',
          criterion: 1,
        },
      ],
    },
    cost: {
      maxLevel: 1,
      resources: [{ resource: 'Skill Points', base: 10 }],
      scaling: { type: 'exponential', scaling: 1.25 },
      rounding: 'round',
    },
    effects: [
      {
        stat: 'Golden Floor Ore Multiplier',
        operator: '+',
        value: 2,
        unit: 'x',
      },
    ],
  },
  {
    id: 'flamboyant_bombs',
    sourceId: 'Flamboyant Bombs',
    jsonIndex: 23,
    position: { column: 2, row: 25 },
    unlock: {
      mode: 'AND',
      criteria: [{ criteriaId: 'Auto-Bomber', operator: '>=', criterion: 1 }],
    },
    cost: {
      maxLevel: 1,
      resources: [{ resource: 'Skill Points', base: 12 }],
      scaling: { type: 'exponential', scaling: 1.25 },
      rounding: 'round',
    },
    effects: [
      { stat: 'Bomb Damage', operator: '+', value: 150, unit: '%' },
      { stat: 'Bomb Ultra Crit Chance', operator: '+', value: 10, unit: '%' },
      { stat: 'Bomb Capacity', operator: '+', value: 5, unit: '' },
    ],
  },
  {
    id: 'more_ore_more_problems',
    sourceId: 'More Ore More Problems',
    jsonIndex: 24,
    position: { column: 8, row: 25 },
    unlock: {
      mode: 'AND',
      criteria: [{ criteriaId: 'Perfect Gold', operator: '>=', criterion: 1 }],
    },
    cost: {
      maxLevel: 1,
      resources: [{ resource: 'Skill Points', base: 12 }],
      scaling: { type: 'exponential', scaling: 1.25 },
      rounding: 'round',
    },
    effects: [
      { stat: 'Ores Per Floor', operator: '+', value: 2, unit: '' },
      { stat: 'Bar Craft Cost', operator: '+', value: -10, unit: '%' },
    ],
  },
  {
    id: 'free_thats_a_great_price',
    sourceId: "Free? That's A Great Price!",
    jsonIndex: 25,
    position: { column: 1, row: 28 },
    unlock: {
      mode: 'AND',
      criteria: [
        { criteriaId: 'Flamboyant Bombs', operator: '>=', criterion: 1 },
      ],
    },
    cost: {
      maxLevel: 1,
      resources: [{ resource: 'Skill Points', base: 12 }],
      scaling: { type: 'exponential', scaling: 1.25 },
      rounding: 'round',
    },
    effects: [
      { stat: 'Freebie Timer', operator: '+', value: -60, unit: 's' },
      { stat: 'Freebie Relic Chance', operator: '+', value: 2, unit: '%' },
      { stat: 'Freebie Refresh Chance', operator: '+', value: 5, unit: '%' },
    ],
  },
  {
    id: 'wait_my_ultra_crits_can_crit',
    sourceId: 'Wait My Ultra Crits Can Crit?',
    jsonIndex: 26,
    position: { column: 9, row: 28 },
    unlock: {
      mode: 'AND',
      criteria: [
        { criteriaId: 'More Ore More Problems', operator: '>=', criterion: 1 },
      ],
    },
    cost: {
      maxLevel: 1,
      resources: [{ resource: 'Skill Points', base: 12 }],
      scaling: { type: 'exponential', scaling: 1.25 },
      rounding: 'round',
    },
    effects: [
      { stat: 'Pickaxe Damage', operator: '+', value: 200, unit: '%' },
      {
        stat: 'Pickaxe Omega Crit Chance',
        operator: '+',
        value: 10,
        unit: '%',
      },
    ],
  },
  {
    id: 'do_these_upgrades_ever_end',
    sourceId: 'Do These Upgrades Ever End',
    jsonIndex: 27,
    position: { column: 3, row: 31 },
    unlock: {
      mode: 'AND',
      criteria: [
        {
          criteriaId: "Free? That's A Great Price!",
          operator: '>=',
          criterion: 1,
        },
      ],
    },
    cost: {
      maxLevel: 1,
      resources: [{ resource: 'Skill Points', base: 18 }],
      scaling: { type: 'exponential', scaling: 1.25 },
      rounding: 'round',
    },
    effects: [
      { stat: 'All Artifact Caps', operator: '+', value: 1, unit: '' },
      { stat: 'All Workshop Upgrade Caps', operator: '+', value: 1, unit: '' },
    ],
  },
  {
    id: 'optical_phenomenon',
    sourceId: 'Optical Phenomenon',
    jsonIndex: 28,
    position: { column: 7, row: 31 },
    unlock: {
      mode: 'AND',
      criteria: [
        {
          criteriaId: 'Wait My Ultra Crits Can Crit?',
          operator: '>=',
          criterion: 1,
        },
      ],
    },
    cost: {
      maxLevel: 1,
      resources: [{ resource: 'Skill Points', base: 18 }],
      scaling: { type: 'exponential', scaling: 1.25 },
      rounding: 'round',
    },
    effects: [
      { stat: 'Rainbow Floor Chance', operator: '+', value: 1, unit: '%' },
    ],
  },
  {
    id: 'have_you_tried_getting_luckier',
    sourceId: 'Have You Tried Getting Luckier?',
    jsonIndex: 29,
    position: { column: 3, row: 34 },
    unlock: {
      mode: 'AND',
      criteria: [
        {
          criteriaId: 'Do These Upgrades Ever End',
          operator: '>=',
          criterion: 1,
        },
        { criteriaId: 'Obelisk Level', operator: '>=', criterion: 17 },
      ],
    },
    cost: {
      maxLevel: 1,
      resources: [{ resource: 'Skill Points', base: 22 }],
      scaling: { type: 'exponential', scaling: 1.25 },
      rounding: 'round',
    },
    effects: [
      { stat: 'All Pets level up chance', operator: '+', value: 15, unit: '%' },
      { stat: 'Chest Meter Fill Rate', operator: '', value: 15, unit: 'x' },
    ],
  },
  {
    id: 'stonks',
    sourceId: 'Stonks',
    jsonIndex: 30,
    position: { column: 7, row: 34 },
    unlock: {
      mode: 'AND',
      criteria: [
        { criteriaId: 'Optical Phenomenon', operator: '>=', criterion: 1 },
        { criteriaId: 'Obelisk Level', operator: '>=', criterion: 17 },
      ],
    },
    cost: {
      maxLevel: 1,
      resources: [{ resource: 'Skill Points', base: 22 }],
      scaling: { type: 'exponential', scaling: 1.25 },
      rounding: 'round',
    },
    effects: [
      { stat: 'Stonks Chance: 200 Gems', operator: '+', value: 1, unit: '%' },
      {
        stat: 'Stonks Chance: 20 Item Chests',
        operator: '+',
        value: 1,
        unit: '%',
      },
      {
        stat: 'Stonks Chance: 10 Relic Chests',
        operator: '+',
        value: 1,
        unit: '%',
      },
    ],
  },
  {
    id: 'gasoline_guzzler',
    sourceId: 'Gasoline Guzzler',
    jsonIndex: 31,
    position: { column: 1, row: 36 },
    unlock: {
      mode: 'AND',
      criteria: [
        {
          criteriaId: 'Have You Tried Getting Luckier?',
          operator: '>=',
          criterion: 1,
        },
        { criteriaId: 'Obelisk Level', operator: '>=', criterion: 18 },
      ],
    },
    cost: {
      maxLevel: 1,
      resources: [{ resource: 'Skill Points', base: 25 }],
      scaling: { type: 'exponential', scaling: 1.25 },
      rounding: 'round',
    },
    effects: [
      { stat: 'Fuel Duration', operator: '+', value: 20, unit: '%' },
      { stat: 'Coal Production', operator: '+', value: -10, unit: 's' },
      { stat: 'Coal Capacity', operator: '+', value: 25, unit: '%' },
    ],
  },
  {
    id: 'i_have_wares_if_you_have_coin',
    sourceId: 'I Have Wares, If You Have Coin',
    jsonIndex: 32,
    position: { column: 9, row: 36 },
    unlock: {
      mode: 'AND',
      criteria: [
        { criteriaId: 'Stonks', operator: '>=', criterion: 1 },
        { criteriaId: 'Obelisk Level', operator: '>=', criterion: 18 },
      ],
    },
    cost: {
      maxLevel: 1,
      resources: [{ resource: 'Skill Points', base: 25 }],
      scaling: { type: 'exponential', scaling: 1.25 },
      rounding: 'round',
    },
    effects: [
      { stat: 'Ore Sell Price', operator: '', value: 2, unit: 'x' },
      { stat: 'Golden Floor Multiplier', operator: '+', value: 20, unit: '%' },
    ],
  },
  {
    id: 'yall_got_any_more_of_them_veins',
    sourceId: "Y'all Got Any More Of Them Veins?",
    jsonIndex: 33,
    position: { column: 2, row: 40 },
    unlock: {
      mode: 'AND',
      criteria: [
        { criteriaId: 'Gasoline Guzzler', operator: '>=', criterion: 1 },
        { criteriaId: 'Obelisk Level', operator: '>=', criterion: 19 },
      ],
    },
    cost: {
      maxLevel: 1,
      resources: [{ resource: 'Skill Points', base: 28 }],
      scaling: { type: 'exponential', scaling: 1.25 },
      rounding: 'round',
    },
    effects: [],
    unlocks: 'Veinmorpher Bomb Unlock',
  },
  {
    id: 'saving_for_a_rainy_day',
    sourceId: 'Saving For A Rainy Day',
    jsonIndex: 34,
    position: { column: 8, row: 40 },
    unlock: {
      mode: 'AND',
      criteria: [
        {
          criteriaId: 'I Have Wares, If You Have Coin',
          operator: '>=',
          criterion: 1,
        },
        { criteriaId: 'Obelisk Level', operator: '>=', criterion: 19 },
      ],
    },
    cost: {
      maxLevel: 1,
      resources: [{ resource: 'Skill Points', base: 28 }],
      scaling: { type: 'exponential', scaling: 1.25 },
      rounding: 'round',
    },
    effects: [
      { stat: 'Banked Freebie Cap', operator: '+', value: 2, unit: '' },
      { stat: 'Banked Lootbug Cap', operator: '+', value: 2, unit: '' },
      { stat: 'Lootbug Gem Cost', operator: '+', value: -1, unit: '' },
    ],
  },
  {
    id: 'whos_asking_for_all_these_bars',
    sourceId: "Who's Asking For All These Bars?",
    jsonIndex: 35,
    position: { column: 3, row: 37 },
    unlock: {
      mode: 'AND',
      criteria: [
        {
          criteriaId: "Y'all Got Any More Of Them Veins?",
          operator: '>=',
          criterion: 1,
        },
        { criteriaId: 'Obelisk Level', operator: '>=', criterion: 20 },
      ],
    },
    cost: {
      maxLevel: 1,
      resources: [{ resource: 'Skill Points', base: 32 }],
      scaling: { type: 'exponential', scaling: 1.25 },
      rounding: 'round',
    },
    effects: [
      { stat: 'Contract Points Earned', operator: '+', value: 2, unit: '' },
      { stat: 'Triple Contract Chance', operator: '+', value: 8, unit: '%' },
      {
        stat: 'Contract Upgrade Refunds Per Prestige',
        operator: '+',
        value: 1,
        unit: '',
      },
    ],
  },
  {
    id: 'im_running_out_of_creative_names',
    sourceId: "I'm Running Out Of Creative Names",
    jsonIndex: 36,
    position: { column: 7, row: 37 },
    unlock: {
      mode: 'AND',
      criteria: [
        { criteriaId: 'Saving For A Rainy Day', operator: '>=', criterion: 1 },
        { criteriaId: 'Obelisk Level', operator: '>=', criterion: 20 },
      ],
    },
    cost: {
      maxLevel: 1,
      resources: [{ resource: 'Skill Points', base: 32 }],
      scaling: { type: 'exponential', scaling: 1.25 },
      rounding: 'round',
    },
    effects: [
      { stat: 'Rainbow Floor Chance', operator: '+', value: 1, unit: '%' },
      { stat: '10x Craft Chance', operator: '+', value: 2, unit: '%' },
      { stat: 'Bar Craft Cost', operator: '+', value: -10, unit: '%' },
    ],
  },
  {
    id: 'tons_of_damage',
    sourceId: 'Tons Of Damage',
    jsonIndex: 37,
    position: { column: 4, row: 42 },
    unlock: {
      mode: 'AND',
      criteria: [
        {
          criteriaId: "Who's Asking For All These Bars?",
          operator: '>=',
          criterion: 1,
        },
        { criteriaId: 'Obelisk Level', operator: '>=', criterion: 23 },
      ],
    },
    cost: {
      maxLevel: 1,
      resources: [{ resource: 'Skill Points', base: 36 }],
      scaling: { type: 'exponential', scaling: 1.25 },
      rounding: 'round',
    },
    effects: [
      { stat: 'Pickaxe Damage', operator: '', value: 2, unit: 'x' },
      {
        stat: 'Pickaxe Ultra Crit Chance',
        operator: '+',
        value: 15,
        unit: '%',
      },
      { stat: 'Experience Gain', operator: '+', value: 100, unit: '%' },
    ],
  },
  {
    id: 'ctrl_f_stars',
    sourceId: "Ctrl+F 'Stars'",
    jsonIndex: 38,
    position: { column: 6, row: 42 },
    unlock: {
      mode: 'AND',
      criteria: [
        {
          criteriaId: "I'm Running Out Of Creative Names",
          operator: '>=',
          criterion: 1,
        },
        { criteriaId: 'Obelisk Level', operator: '>=', criterion: 23 },
      ],
    },
    cost: {
      maxLevel: 1,
      resources: [{ resource: 'Skill Points', base: 36 }],
      scaling: { type: 'exponential', scaling: 1.25 },
      rounding: 'round',
    },
    effects: [
      { stat: 'Star Supernova Multi', operator: '+', value: 20, unit: '%' },
      {
        stat: 'Super Star Supernova Multi',
        operator: '+',
        value: 20,
        unit: '%',
      },
    ],
    unlocks: 'Unlocks ability to follow Stars',
  },
  {
    id: 'polychrome_power',
    sourceId: 'Polychrome Power',
    jsonIndex: 39,
    position: { column: 5, row: 52 },
    unlock: {
      mode: 'AND',
      criteria: [
        {
          criteriaId: 'This Is Gonna Take A While..',
          operator: '>=',
          criterion: 1,
        },
        { criteriaId: 'Obelisk Level', operator: '>=', criterion: 26 },
      ],
    },
    cost: {
      maxLevel: 1,
      resources: [{ resource: 'Skill Points', base: 50 }],
      scaling: { type: 'exponential', scaling: 1.25 },
      rounding: 'round',
    },
    effects: [
      {
        stat: 'Pickaxe Damage',
        operator: '+',
        value: 0.03,
        unit: 'x',
        per: 'Poly Card',
      },
      {
        stat: 'Ore Sell Price',
        operator: '+',
        value: 0.03,
        unit: 'x',
        per: 'Poly Card',
      },
      {
        stat: 'Exp Gain',
        operator: '+',
        value: 0.03,
        unit: 'x',
        per: 'Poly Card',
      },
    ],
  },
  {
    id: 'threes_a_crowd',
    sourceId: "Three's A Crowd",
    jsonIndex: 40,
    position: { column: 7, row: 46 },
    unlock: {
      mode: 'AND',
      criteria: [
        { criteriaId: "Ctrl+F 'Stars'", operator: '>=', criterion: 1 },
        { criteriaId: 'Obelisk Level', operator: '>=', criterion: 26 },
      ],
    },
    cost: {
      maxLevel: 1,
      resources: [{ resource: 'Skill Points', base: 40 }],
      scaling: { type: 'exponential', scaling: 1.25 },
      rounding: 'round',
    },
    effects: [{ stat: 'Number of Drones', operator: '+', value: 1, unit: '' }],
  },
  {
    id: 'this_is_gonna_take_a_while',
    sourceId: 'This Is Gonna Take A While..',
    jsonIndex: 41,
    position: { column: 3, row: 46 },
    unlock: {
      mode: 'AND',
      criteria: [
        { criteriaId: 'Tons Of Damage', operator: '>=', criterion: 1 },
        { criteriaId: 'Obelisk Level', operator: '>=', criterion: 26 },
      ],
    },
    cost: {
      maxLevel: 1,
      resources: [{ resource: 'Skill Points', base: 40 }],
      scaling: { type: 'exponential', scaling: 1.25 },
      rounding: 'round',
    },
    effects: [],
    unlocks: 'Unlock Polychrome Cards',
  },
  {
    id: 'fishing_with_friends',
    sourceId: 'Fishing With Friends',
    jsonIndex: 42,
    position: { column: 1, row: 48 },
    unlock: {
      mode: 'AND',
      criteria: [
        { criteriaId: 'Gasoline Guzzler', operator: '>=', criterion: 1 },
        { criteriaId: 'Obelisk Level', operator: '>=', criterion: 37 },
      ],
    },
    cost: {
      maxLevel: 3,
      resources: [{ resource: 'Skill Points', base: 40 }],
      scaling: { type: 'exponential', scaling: 1.25 },
      rounding: 'round',
    },
    effects: [
      { stat: 'Fishing Drones', operator: '+', value: 5, unit: '' },
      { stat: 'Fishing Drone Power', operator: '+', value: 10, unit: '%' },
      { stat: 'Fish Multiplier', operator: '+', value: 3, unit: '%' },
    ],
  },
  {
    id: 'friendship_ended_with_tier_1_items',
    sourceId: 'Friendship Ended With Tier 1 Items',
    jsonIndex: 43,
    position: { column: 1, row: 50 },
    unlock: {
      mode: 'AND',
      criteria: [
        { criteriaId: 'Fishing With Friends', operator: '>=', criterion: 1 },
        { criteriaId: 'Obelisk Level', operator: '>=', criterion: 37 },
      ],
    },
    cost: {
      maxLevel: 3,
      resources: [{ resource: 'Skill Points', base: 50 }],
      scaling: { type: 'exponential', scaling: 1.25 },
      rounding: 'round',
    },
    effects: [
      {
        stat: 'Tier 2 Items From Expert Notices',
        operator: '+',
        value: 2,
        unit: '',
      },
      { stat: 'Item Duration', operator: '+', value: 15, unit: '%' },
      { stat: 'Notice Fish Req', operator: '+', value: -10, unit: '%' },
    ],
  },
  {
    id: 'lets_pick_up_the_pace',
    sourceId: "Let's Pick Up The Pace",
    jsonIndex: 44,
    position: { column: 9, row: 48 },
    unlock: {
      mode: 'AND',
      criteria: [
        {
          criteriaId: 'I Have Wares, If You Have Coin',
          operator: '>=',
          criterion: 1,
        },
        { criteriaId: 'Obelisk Level', operator: '>=', criterion: 37 },
      ],
    },
    cost: {
      maxLevel: 3,
      resources: [{ resource: 'Skill Points', base: 40 }],
      scaling: { type: 'exponential', scaling: 1.25 },
      rounding: 'round',
    },
    effects: [
      { stat: 'Tick Speed', operator: '+', value: -2, unit: 's' },
      { stat: 'Double Tick Chance', operator: '+', value: 2, unit: '%' },
      { stat: 'Triple Tick Chance', operator: '+', value: 1, unit: '%' },
    ],
  },
  {
    id: 'with_this_fish_i_summon_two_more_fish',
    sourceId: 'With This Fish I Summon Two More Fish',
    jsonIndex: 45,
    position: { column: 9, row: 50 },
    unlock: {
      mode: 'AND',
      criteria: [
        { criteriaId: "Let's Pick Up The Pace", operator: '>=', criterion: 1 },
        { criteriaId: 'Obelisk Level', operator: '>=', criterion: 37 },
      ],
    },
    cost: {
      maxLevel: 3,
      resources: [{ resource: 'Skill Points', base: 50 }],
      scaling: { type: 'exponential', scaling: 1.25 },
      rounding: 'round',
    },
    effects: [
      {
        stat: 'Fish Multiplier',
        operator: '+',
        value: 1,
        unit: '%',
        per: 'Fish Card',
      },
      {
        stat: 'Shiny Fish Chance',
        operator: '+',
        value: 0.1,
        unit: '%',
        per: 'Fish Card',
      },
    ],
  },
  {
    id: 'block_bonker',
    sourceId: 'Block Bonker',
    jsonIndex: 46,
    position: { column: 4, row: 44 },
    unlock: {
      mode: 'AND',
      criteria: [
        { criteriaId: 'Tons Of Damage', operator: '>=', criterion: 1 },
        { criteriaId: 'Obelisk Level', operator: '>=', criterion: 30 },
      ],
    },
    cost: {
      maxLevel: 1,
      resources: [{ resource: 'Skill Points', base: 50 }],
      scaling: { type: 'exponential', scaling: 1.25 },
      rounding: 'round',
    },
    effects: [
      {
        stat: 'Archaeology Damage',
        operator: '+',
        value: 1,
        unit: '%',
        per: 'Highest Stage',
      },
      {
        stat: 'Archaeology Max Stamina',
        operator: '+',
        value: 1,
        unit: '%',
        per: 'Highest Stage',
      },
      { stat: 'Speed Mod Gain', operator: '+', value: 15, unit: '' },
    ],
    perCap: 100,
  },
  {
    id: 'avada_keda',
    sourceId: "Avada Keda-'",
    jsonIndex: 47,
    position: { column: 6, row: 44 },
    unlock: {
      mode: 'AND',
      criteria: [
        { criteriaId: "Ctrl+F 'Stars'", operator: '>=', criterion: 1 },
        { criteriaId: 'Obelisk Level', operator: '>=', criterion: 30 },
      ],
    },
    cost: {
      maxLevel: 1,
      resources: [{ resource: 'Skill Points', base: 50 }],
      scaling: { type: 'exponential', scaling: 1.25 },
      rounding: 'round',
    },
    effects: [
      { stat: 'Ability Duration', operator: '+', value: 5, unit: 's' },
      { stat: 'Ability Cooldown', operator: '+', value: -10, unit: 's' },
      {
        stat: 'Ability Instacharge Chance',
        operator: '+',
        value: 3,
        unit: '%',
      },
    ],
  },
  {
    id: 'please_sir_dont_make_me_prestige_again',
    sourceId: "Please Sir Don't Make Me Prestige Again",
    jsonIndex: 48,
    position: { column: 3, row: 55 },
    unlock: {
      mode: 'AND',
      criteria: [
        { criteriaId: 'Polychrome Power', operator: '>=', criterion: 1 },
        { criteriaId: 'Obelisk Level', operator: '>=', criterion: 43 },
      ],
    },
    cost: {
      maxLevel: 3,
      resources: [{ resource: 'Skill Points', base: 65 }],
      scaling: { type: 'exponential', scaling: 1.25 },
      rounding: 'round',
    },
    effects: [
      {
        stat: 'Contract Upgrade Refunds Per Prestige',
        operator: '+',
        value: 1,
        unit: '',
      },
      {
        stat: '10x Contract Point Chance',
        operator: '+',
        value: 0.25,
        unit: '%',
      },
    ],
  },
  {
    id: 'insane_in_the_vein_gain',
    sourceId: 'Insane In The Vein Gain',
    jsonIndex: 49,
    position: { column: 5, row: 55 },
    unlock: {
      mode: 'AND',
      criteria: [
        {
          criteriaId: "Please Sir Don't Make Me Prestige Again",
          operator: '>=',
          criterion: 1,
        },
        { criteriaId: 'Obelisk Level', operator: '>=', criterion: 44 },
      ],
    },
    cost: {
      maxLevel: 3,
      resources: [{ resource: 'Skill Points', base: 70 }],
      scaling: { type: 'exponential', scaling: 1.25 },
      rounding: 'round',
    },
    effects: [
      {
        stat: 'Vein Polychrome Card Bonus',
        operator: '+',
        value: 1,
        unit: 'x',
      },
      { stat: 'Rainbow Vein Multi', operator: '+', value: 6, unit: '%' },
    ],
  },
  {
    id: 'ctrl_c_ctrl_v_stars',
    sourceId: 'Ctrl+C Ctrl+V Stars',
    jsonIndex: 50,
    position: { column: 7, row: 55 },
    unlock: {
      mode: 'AND',
      criteria: [
        { criteriaId: 'Insane In The Vein Gain', operator: '>=', criterion: 1 },
        { criteriaId: 'Obelisk Level', operator: '>=', criterion: 45 },
      ],
    },
    cost: {
      maxLevel: 3,
      resources: [{ resource: 'Skill Points', base: 75 }],
      scaling: { type: 'exponential', scaling: 1.25 },
      rounding: 'round',
    },
    effects: [
      { stat: 'Orion Star Cap', operator: '+', value: 2, unit: '' },
      { stat: 'Star Supernova Multi', operator: '+', value: 6, unit: '%' },
      { stat: 'Super Star 10x Chance', operator: '+', value: 1, unit: '%' },
    ],
  },
  {
    id: 'motley_school',
    sourceId: 'Motley School',
    jsonIndex: 51,
    position: { column: 1, row: 53 },
    unlock: {
      mode: 'AND',
      criteria: [
        {
          criteriaId: 'Friendship Ended With Tier 1 Items',
          operator: '>=',
          criterion: 1,
        },
        { criteriaId: 'Obelisk Level', operator: '>=', criterion: 50 },
      ],
    },
    cost: {
      maxLevel: 3,
      resources: [{ resource: 'Skill Points', base: 100 }],
      scaling: { type: 'exponential', scaling: 1.25 },
      rounding: 'round',
    },
    effects: [
      { stat: 'Rod Multiplier', operator: '+', value: 10, unit: '%' },
      { stat: 'Abyss Dock Tick Req', operator: '+', value: -2, unit: '' },
      { stat: 'Tier 2 Dock Tick Req', operator: '+', value: -1, unit: '' },
      { stat: 'Fishing Drones', operator: '+', value: 5, unit: '' },
    ],
  },
  {
    id: 'completionist_gatekeeper',
    sourceId: 'Completionist Gatekeeper',
    jsonIndex: 52,
    position: { column: 9, row: 53 },
    unlock: {
      mode: 'AND',
      criteria: [
        {
          criteriaId: 'With This Fish I Summon Two More Fish',
          operator: '>=',
          criterion: 1,
        },
        { criteriaId: 'Obelisk Level', operator: '>=', criterion: 50 },
      ],
    },
    cost: {
      maxLevel: 3,
      resources: [{ resource: 'Skill Points', base: 100 }],
      scaling: { type: 'exponential', scaling: 1.25 },
      rounding: 'round',
    },
    effects: [
      {
        stat: 'Tier 2 Dock Power',
        operator: '+',
        value: 3,
        unit: '%',
        per: 'Legendary Fish Owned',
      },
      {
        stat: 'Fishing Drone Power',
        operator: '+',
        value: 2,
        unit: '%',
        per: 'Legendary Fish Owned',
      },
      {
        stat: 'Super Shiny Fish Chance',
        operator: '+',
        value: 1,
        unit: '%',
        per: 'Legendary Fish Owned',
      },
    ],
  },
  {
    id: 'flaming_veins',
    sourceId: 'Flaming Veins',
    jsonIndex: 53,
    position: { column: 5, row: 57 },
    unlock: {
      mode: 'AND',
      criteria: [
        { criteriaId: 'Insane In The Vein Gain', operator: '>=', criterion: 1 },
        { criteriaId: 'Obelisk Level', operator: '>=', criterion: 60 },
      ],
    },
    cost: {
      maxLevel: 1,
      resources: [{ resource: 'Skill Points', base: 500 }],
      scaling: { type: 'exponential', scaling: 1.25 },
      rounding: 'round',
    },
    effects: [],
    unlocks: 'Unlocks Infernal Vein Cards',
  },
  {
    id: 'astral_forge',
    sourceId: 'Astral Forge',
    jsonIndex: 54,
    position: { column: 7, row: 57 },
    unlock: {
      mode: 'AND',
      criteria: [
        { criteriaId: 'Ctrl+C Ctrl+V Stars', operator: '>=', criterion: 1 },
        { criteriaId: 'Obelisk Level', operator: '>=', criterion: 60 },
      ],
    },
    cost: {
      maxLevel: 1,
      resources: [{ resource: 'Skill Points', base: 500 }],
      scaling: { type: 'exponential', scaling: 1.25 },
      rounding: 'round',
    },
    effects: [],
    unlocks: 'Unlocks Infernal Star Cards',
  },
  {
    id: 'leprechauns_legacy',
    sourceId: "Leprechaun's Legacy",
    jsonIndex: 55,
    position: { column: 7, row: 51 },
    unlock: {
      mode: 'AND',
      criteria: [
        { criteriaId: 'Polychrome Power', operator: '>=', criterion: 1 },
        { criteriaId: 'Obelisk Level', operator: '>=', criterion: 26 },
      ],
    },
    cost: {
      maxLevel: 1,
      resources: [{ resource: 'Skill Points', base: 45 }],
      scaling: { type: 'exponential', scaling: 1.25 },
      rounding: 'round',
    },
    effects: [
      { stat: 'All Star Multi', operator: '', value: 1.1, unit: 'x' },
      { stat: 'Vein Income Multi', operator: '', value: 1.1, unit: 'x' },
      { stat: 'Golden Floor Multi', operator: '', value: 1.1, unit: 'x' },
      { stat: 'Bomb Recharge Rate', operator: '', value: 1.1, unit: 'x' },
    ],
  },
  {
    id: 'anyone_up_lootin_they_bugs',
    sourceId: "Anyone Up Lootin' They Bugs",
    jsonIndex: 56,
    position: { column: 3, row: 59 },
    unlock: {
      mode: 'AND',
      criteria: [
        {
          criteriaId: "Please Sir Don't Make Me Prestige Again",
          operator: '>=',
          criterion: 1,
        },
        { criteriaId: 'Obelisk Level', operator: '>=', criterion: 60 },
      ],
    },
    cost: {
      maxLevel: 3,
      resources: [{ resource: 'Skill Points', base: 225 }],
      scaling: { type: 'exponential', scaling: 1.25 },
      rounding: 'round',
    },
    effects: [
      { stat: 'Banked Lootbug Cap', operator: '+', value: 3, unit: '' },
      { stat: 'Lootbug Loot Multi', operator: '+', value: 4, unit: '%' },
    ],
  },
  {
    id: 'call_of_the_void',
    sourceId: 'Call Of The Void',
    jsonIndex: 57,
    position: { column: 5, row: 59 },
    unlock: {
      mode: 'AND',
      criteria: [
        {
          criteriaId: "Anyone Up Lootin' They Bugs",
          operator: '>=',
          criterion: 1,
        },
        { criteriaId: 'Obelisk Level', operator: '>=', criterion: 60 },
      ],
    },
    cost: {
      maxLevel: 3,
      resources: [{ resource: 'Skill Points', base: 250 }],
      scaling: { type: 'exponential', scaling: 1.25 },
      rounding: 'round',
    },
    effects: [
      { stat: 'Void Portal Multi', operator: '+', value: 5, unit: '%' },
      { stat: 'Void Drone Grade Cap', operator: '+', value: 4, unit: '' },
    ],
  },
  {
    id: 'pond_yield',
    sourceId: 'Pond Yield',
    jsonIndex: 58,
    position: { column: 7, row: 59 },
    unlock: {
      mode: 'AND',
      criteria: [
        { criteriaId: 'Call Of The Void', operator: '>=', criterion: 1 },
        { criteriaId: 'Obelisk Level', operator: '>=', criterion: 60 },
      ],
    },
    cost: {
      maxLevel: 1,
      resources: [{ resource: 'Skill Points', base: 750 }],
      scaling: { type: 'exponential', scaling: 1.25 },
      rounding: 'round',
    },
    effects: [
      {
        stat: 'Golden Frog Multiplier',
        operator: '+',
        value: 0.001,
        unit: 'x',
        per: 'Golden Frog Caught',
      },
    ],
    perCap: 5000,
  },
  {
    id: 'frog_frenzy',
    sourceId: 'Frog Frenzy',
    jsonIndex: 59,
    position: { column: 5, row: 61 },
    unlock: {
      mode: 'AND',
      criteria: [
        { criteriaId: 'Call Of The Void', operator: '>=', criterion: 1 },
        { criteriaId: 'Obelisk Level', operator: '>=', criterion: 62 },
      ],
    },
    cost: {
      maxLevel: 3,
      resources: [{ resource: 'Skill Points', base: 750 }],
      scaling: { type: 'exponential', scaling: 1.25 },
      rounding: 'round',
    },
    effects: [
      { stat: 'Frogger Drone Grade Cap', operator: '+', value: 2, unit: '' },
      { stat: 'Triple Lootfrog Chance', operator: '+', value: 1, unit: '%' },
      { stat: 'Frog Capacity', operator: '+', value: 1, unit: '' },
    ],
  },
  {
    id: 'idle_obelisk_mincer',
    sourceId: 'Idle Obelisk Mincer',
    jsonIndex: 60,
    position: { column: 5, row: 63 },
    unlock: {
      mode: 'AND',
      criteria: [
        { criteriaId: 'Frog Frenzy', operator: '>=', criterion: 1 },
        { criteriaId: 'Obelisk Level', operator: '>=', criterion: 64 },
      ],
    },
    cost: {
      maxLevel: 1,
      resources: [{ resource: 'Skill Points', base: 2000 }],
      scaling: { type: 'exponential', scaling: 1.25 },
      rounding: 'round',
    },
    effects: [
      { stat: 'Pickaxe Damage', operator: '', value: 2.5, unit: 'x' },
      { stat: 'Scorpio Cap', operator: '+', value: 5, unit: '' },
      { stat: 'Contract Upgrade Cap', operator: '+', value: 2, unit: '' },
      { stat: 'Workshop Upgrade Cap', operator: '+', value: 1, unit: '' },
    ],
  },
  {
    id: 'why_are_there_stars_in_my_mining_game',
    sourceId: 'Why Are There Stars In My Mining Game',
    jsonIndex: 61,
    position: { column: 3, row: 61 },
    unlock: {
      mode: 'AND',
      criteria: [
        { criteriaId: 'Frog Frenzy', operator: '>=', criterion: 1 },
        { criteriaId: 'Obelisk Level', operator: '>=', criterion: 64 },
      ],
    },
    cost: {
      maxLevel: 3,
      resources: [{ resource: 'Skill Points', base: 950 }],
      scaling: { type: 'exponential', scaling: 1.25 },
      rounding: 'round',
    },
    effects: [
      { stat: 'Novagiant Combo Multi', operator: '+', value: 5, unit: '%' },
      { stat: 'Star Supergiant Chance', operator: '+', value: 1, unit: '%' },
      { stat: 'Capricorn Cap', operator: '+', value: 3, unit: '' },
      { stat: 'Gemini Cap', operator: '+', value: 2, unit: '' },
    ],
  },
  {
    id: 'i_buried_it_here',
    sourceId: 'I Buried It Here (55.251920, -6.483423)',
    jsonIndex: 62,
    position: { column: 7, row: 61 },
    unlock: {
      mode: 'AND',
      criteria: [
        { criteriaId: 'Frog Frenzy', operator: '>=', criterion: 1 },
        { criteriaId: 'Obelisk Level', operator: '>=', criterion: 64 },
      ],
    },
    cost: {
      maxLevel: 3,
      resources: [{ resource: 'Skill Points', base: 950 }],
      scaling: { type: 'exponential', scaling: 1.25 },
      rounding: 'round',
    },
    effects: [
      { stat: 'Golden Void Portal Chance', operator: '+', value: 2, unit: '%' },
      { stat: 'Galactic Floor Chance', operator: '+', value: 2, unit: '%' },
      { stat: 'Golden Ore Chance', operator: '+', value: 1, unit: '%' },
      { stat: 'Chain Drone Grade Cap', operator: '+', value: 5, unit: '' },
    ],
  },
  {
    id: 'take_it_back_now_yall',
    sourceId: "Take It Back Now Y'all",
    jsonIndex: 63,
    position: { column: 3, row: 49 },
    unlock: {
      mode: 'AND',
      criteria: [
        {
          criteriaId: 'This Is Gonna Take A While..',
          operator: '>=',
          criterion: 1,
        },
        { criteriaId: 'Obelisk Level', operator: '>=', criterion: 30 },
      ],
    },
    cost: {
      maxLevel: 1,
      resources: [{ resource: 'Skill Points', base: 65 }],
      scaling: { type: 'exponential', scaling: 1.25 },
      rounding: 'round',
    },
    effects: [],
    unlocks: 'Unlock Auto Prestige',
    onlineOnly: true,
  },
  {
    id: 'portal_schmortal',
    sourceId: 'Portal Schmortal',
    jsonIndex: 64,
    position: { column: 3, row: 64 },
    unlock: {
      mode: 'AND',
      criteria: [
        {
          criteriaId: 'Why Are There Stars In My Mining Game',
          operator: '>=',
          criterion: 1,
        },
        { criteriaId: 'Obelisk Level', operator: '>=', criterion: 70 },
      ],
    },
    cost: {
      maxLevel: 1,
      resources: [{ resource: 'Skill Points', base: 12345 }],
      scaling: { type: 'exponential', scaling: 1.25 },
      rounding: 'round',
    },
    effects: [
      { stat: 'Galactic Portal Chance', operator: '+', value: 1, unit: '%' },
      { stat: 'Void Portal Chance', operator: '+', value: 5, unit: '%' },
      { stat: 'Void Drone Grade Cap', operator: '+', value: 20, unit: '' },
    ],
  },
  {
    id: 'mess_with_the_bull',
    sourceId: 'Mess With The Bull',
    jsonIndex: 65,
    position: { column: 7, row: 64 },
    unlock: {
      mode: 'AND',
      criteria: [
        {
          criteriaId: 'I Buried It Here (55.251920, -6.483423)',
          operator: '>=',
          criterion: 1,
        },
        { criteriaId: 'Obelisk Level', operator: '>=', criterion: 70 },
      ],
    },
    cost: {
      maxLevel: 1,
      resources: [{ resource: 'Skill Points', base: 23456 }],
      scaling: { type: 'exponential', scaling: 1.25 },
      rounding: 'round',
    },
    effects: [
      { stat: 'Minotaur Drone Grade Cap', operator: '+', value: 3, unit: '' },
      { stat: 'Galactic Portal Multi', operator: '+', value: 10, unit: '%' },
      { stat: 'Prismatic Floor Chance', operator: '+', value: 3, unit: '%' },
    ],
  },
  {
    id: 'straight_outta_yanille',
    sourceId: 'Straight Outta Yanille',
    jsonIndex: 66,
    position: { column: 5, row: 65 },
    unlock: {
      mode: 'AND',
      criteria: [
        { criteriaId: 'Idle Obelisk Mincer', operator: '>=', criterion: 1 },
        { criteriaId: 'Obelisk Level', operator: '>=', criterion: 71 },
      ],
    },
    cost: {
      maxLevel: 1,
      resources: [{ resource: 'Skill Points', base: 34567 }],
      scaling: { type: 'exponential', scaling: 1.25 },
      rounding: 'round',
    },
    effects: [
      { stat: 'Arcanist Mana Regen', operator: '+', value: 10, unit: '%' },
      { stat: 'Essence Shiny Chance', operator: '+', value: 1, unit: '%' },
      { stat: 'Essence Brittle Chance', operator: '+', value: 1, unit: '%' },
    ],
  },
  {
    id: 'fronks',
    sourceId: 'Fronks',
    jsonIndex: 67,
    position: { column: 5, row: 67 },
    unlock: {
      mode: 'AND',
      criteria: [
        { criteriaId: 'Straight Outta Yanille', operator: '>=', criterion: 1 },
        { criteriaId: 'Obelisk Level', operator: '>=', criterion: 72 },
      ],
    },
    cost: {
      maxLevel: 1,
      resources: [{ resource: 'Skill Points', base: 99999 }],
      scaling: { type: 'exponential', scaling: 1.25 },
      rounding: 'round',
    },
    effects: [
      { stat: 'Massive Lootfrog Chance', operator: '+', value: 2, unit: '%' },
    ],
  },
  {
    id: 'ctrl_s_stars',
    sourceId: 'Ctrl+S Stars',
    jsonIndex: 68,
    position: { column: 1, row: 57 },
    unlock: {
      mode: 'AND',
      criteria: [
        {
          criteriaId: "Please Sir Don't Make Me Prestige Again",
          operator: '>=',
          criterion: 1,
        },
        { criteriaId: 'Obelisk Level', operator: '>=', criterion: 55 },
      ],
    },
    cost: {
      maxLevel: 1,
      resources: [{ resource: 'Skill Points', base: 100 }],
      scaling: { type: 'exponential', scaling: 1.25 },
      rounding: 'round',
    },
    effects: [],
    unlocks: 'Unlocks the ability to Wish for a Star',
  },
  {
    id: 'look_mom_no_hands',
    sourceId: 'Look Mom, No Hands!',
    jsonIndex: 69,
    position: { column: 3, row: 65 },
    unlock: {
      mode: 'AND',
      criteria: [
        { criteriaId: 'Straight Outta Yanille', operator: '>=', criterion: 1 },
        { criteriaId: 'Obelisk Level', operator: '>=', criterion: 72 },
      ],
    },
    cost: {
      maxLevel: 1,
      resources: [{ resource: 'Skill Points', base: 44444 }],
      scaling: { type: 'exponential', scaling: 1.25 },
      rounding: 'round',
    },
    effects: [],
    unlocks: 'Unlocks Spell Auto-Casting',
    onlineOnly: true,
    since: '2.2.50',
  },
];
