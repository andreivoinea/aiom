import type { WikiSource } from '../schema/source';
import type { GoldenItem, Item, ItemUpgrade } from './schema';

// Extracted from the Items article (effect, upgrade and golden-item tables).

/**
 * Items for every table; Archaeology and Arcanist for the Aphrodite Idol factor and its idol cap.
 */
export const sources: readonly WikiSource[] = [
  {
    page: 'Items',
    revid: 32059,
    permalink: 'https://shminer.miraheze.org/w/index.php?oldid=32059',
    fetched: '2026-11-28',
    gameVersion: '2.2.23',
  },
  {
    page: 'Archaeology',
    revid: 32882,
    permalink: 'https://shminer.miraheze.org/w/index.php?oldid=32882',
    fetched: '2026-11-28',
    gameVersion: '2.2.23',
  },
  {
    page: 'Arcanist',
    revid: 32861,
    permalink: 'https://shminer.miraheze.org/w/index.php?oldid=32861',
    fetched: '2026-11-28',
    gameVersion: '2.2.23',
  },
];

/**
 * Items by tier. Effects apply at level 1 while the item is active. Rainbow Lollipop has no
 * `maxGain`: the article's top, 8.16, is 3 × 2.72, the Aphrodite Idol factor at 860 idols. The
 * Arcanist Aphrodite Idol Cap upgrade (+1,000) has since raised the cap to 1,860 (Archaeology), so
 * it is stale.
 */
export const items = [
  {
    id: 'apple',
    name: 'Apple',
    tier: 1,
    effects: [
      { effect: { stat: 'Pickaxe Crit Chance', operation: 'add', gain: 10 } },
    ],
    duration: 90,
    chestChance: 16,
    grants: [],
  },
  {
    id: 'bread',
    name: 'Bread',
    tier: 1,
    effects: [
      { effect: { stat: 'Pickaxe Radius', operation: 'multiply', gain: 0.25 } },
    ],
    duration: 90,
    chestChance: 16,
    grants: [],
  },
  {
    id: 'drone_juice',
    name: 'Drone Juice',
    tier: 1,
    effects: [
      { effect: { stat: 'Drone Radius', operation: 'add', gain: 50 } },
      { effect: { stat: 'Drone Move Speed', operation: 'add', gain: 50 } },
    ],
    duration: 90,
    chestChance: 16,
    grants: [],
  },
  {
    id: 'banana_coffee',
    name: 'Banana Coffee',
    tier: 1,
    effects: [
      { effect: { stat: 'Mining Speed', operation: 'multiply', gain: 0.2 } },
    ],
    duration: 120,
    chestChance: 10,
    grants: [],
  },
  {
    id: 'pike',
    name: 'Pike',
    tier: 1,
    effects: [
      {
        effect: {
          stat: 'Pickaxe Crit Damage',
          operation: 'multiply',
          group: 'Items',
          gain: 0.3,
        },
      },
    ],
    duration: 120,
    chestChance: 10,
    grants: [],
  },
  {
    id: 'eye_of_newt',
    name: 'Eye of Newt',
    tier: 1,
    effects: [
      { effect: { stat: 'Triple Rock Chance', operation: 'add', gain: 25 } },
    ],
    duration: 120,
    chestChance: 10,
    grants: [],
  },
  {
    id: 'rock_cake',
    name: 'Rock Cake',
    tier: 1,
    effects: [
      {
        effect: {
          stat: 'Pickaxe Damage',
          operation: 'multiply',
          group: 'Items',
          gain: 0.3,
        },
      },
    ],
    duration: 150,
    chestChance: 5,
    grants: [],
  },
  {
    id: 'juicy_plums',
    name: 'Juicy Plums',
    tier: 1,
    effects: [
      { effect: { stat: 'Pickaxe Crit Chance', operation: 'add', gain: 25 } },
      {
        effect: {
          stat: 'Pickaxe Crit Damage',
          operation: 'multiply',
          group: 'Items',
          gain: 0.25,
        },
      },
    ],
    duration: 150,
    chestChance: 5,
    grants: [],
  },
  {
    id: 'chaos_totem',
    name: 'Chaos Totem',
    tier: 1,
    effects: [
      { effect: { stat: 'Bomb Damage', operation: 'multiply', gain: 2 } },
      {
        effect: { stat: 'Bomb Recharge Speed', operation: 'multiply', gain: 1 },
      },
    ],
    duration: 150,
    chestChance: 5,
    grants: [],
  },
  {
    id: 'primal_meat',
    name: 'Primal Meat',
    tier: 1,
    effects: [
      {
        effect: {
          stat: 'Pickaxe Damage',
          operation: 'multiply',
          group: 'Items',
          gain: 1,
        },
      },
    ],
    duration: 180,
    chestChance: 2.33,
    grants: [],
  },
  {
    id: 'strawberries',
    name: 'Strawberries',
    tier: 1,
    effects: [
      { effect: { stat: 'Experience Gain', operation: 'multiply', gain: 2 } },
    ],
    duration: 180,
    chestChance: 2.33,
    grants: [],
  },
  {
    id: 'charge_magnet',
    name: 'Charge Magnet',
    tier: 1,
    effects: [],
    grants: [{ resource: 'Bomb Charges', amount: 20, perBomb: true }],
    duration: null,
    chestChance: 2.33,
  },
  {
    id: 'skill_bit',
    name: 'Skill Bit',
    tier: 1,
    effects: [],
    special: 'combine_into_skill_point',
    duration: null,
    grants: [],
  },
  {
    id: 'blue_cow',
    name: 'Blue Cow',
    tier: 1,
    effects: [
      {
        effect: {
          stat: 'Game Speed Multiplier',
          operation: 'multiply',
          gain: 1,
        },
      },
    ],
    duration: 600,
    chestChance: 0.2,
    grants: [],
  },
  {
    id: 'starfruit',
    name: 'Starfruit',
    tier: 2,
    effects: [
      {
        effect: {
          stat: 'All Star Multiplier',
          operation: 'multiply',
          group: 'Items',
          gain: 0.3,
        },
        maxGain: 0.56,
      },
      { effect: { stat: 'Star Supernova Chance', operation: 'add', gain: 10 } },
    ],
    duration: 800,
    grants: [],
  },
  {
    id: 'sushi',
    name: 'Sushi',
    tier: 2,
    effects: [],
    grants: [{ resource: 'Fishing Ticks', amount: 90, maxAmount: 179 }],
    duration: null,
  },
  {
    id: 'lasagna',
    name: 'Lasagna',
    tier: 2,
    effects: [
      { effect: { stat: 'Golden Ore Chance', operation: 'add', gain: 10 } },
      {
        effect: {
          stat: 'Golden Ore Multiplier',
          operation: 'multiply',
          gain: 1,
        },
        maxGain: 5.5,
      },
    ],
    duration: 800,
    grants: [],
  },
  {
    id: 'ice_cream',
    name: 'Ice Cream',
    tier: 2,
    effects: [
      {
        effect: {
          stat: 'Super Star Spawn Multiplier',
          operation: 'multiply',
          gain: 1.5,
        },
      },
      {
        effect: {
          stat: 'Vein Income Multiplier',
          operation: 'multiply',
          group: 'Items',
          gain: 0,
        },
        maxGain: 0.9,
      },
    ],
    duration: 800,
    grants: [],
  },
  {
    id: 'rainbow_lollipop',
    name: 'Rainbow Lollipop',
    tier: 2,
    effects: [
      { effect: { stat: 'Rainbow Floor Chance', operation: 'add', gain: 3 } },
      {
        effect: {
          stat: 'Rainbow Floor Multiplier',
          operation: 'multiply',
          gain: 2,
        },
      },
    ],
    duration: 1500,
    grants: [],
  },
  {
    id: 'hamburger',
    name: 'Hamburger',
    tier: 2,
    effects: [
      {
        effect: { stat: 'Pickaxe Damage', operation: 'multiply', gain: 2 },
        maxGain: 7.64,
      },
      {
        effect: { stat: 'Bomb Damage', operation: 'multiply', gain: 2 },
        maxGain: 7.64,
      },
    ],
    duration: 600,
    grants: [],
  },
  {
    id: 'yummy_pizza',
    name: 'Yummy Pizza',
    tier: 2,
    effects: [
      {
        effect: {
          stat: 'Golden Floor Multiplier',
          operation: 'multiply',
          gain: 0.15,
        },
      },
      {
        effect: {
          stat: 'All Floor Multipliers',
          operation: 'multiply',
          group: 'Items',
          gain: 0.01,
        },
        permanentCap: 2,
      },
    ],
    duration: 800,
    grants: [],
  },
  {
    id: 'lootbug_lantern',
    name: 'Lootbug Lantern',
    tier: 3,
    effects: [
      {
        effect: { stat: 'Lootbug Spawn Rate', operation: 'multiply', gain: 2 },
      },
      {
        effect: { stat: 'Lootbug Bank Cap', operation: 'add', gain: 1 },
        permanentCap: 25,
      },
    ],
    duration: 900,
    grants: [],
  },
  {
    id: 'frogspawn',
    name: 'Frogspawn',
    tier: 3,
    effects: [],
    special: 'spawn_lootfrogs_to_capacity',
    duration: null,
    grants: [],
  },
  {
    id: 'time_turner',
    name: 'Time-Turner',
    tier: 3,
    effects: [],
    grants: [{ resource: 'Gifts', amount: 5, since: '2.2.29' }],
    duration: null,
  },
  {
    id: 'frogurt',
    name: 'Frogurt',
    tier: 3,
    effects: [],
    grants: [
      { resource: 'Mana', amount: 300 },
      { resource: 'Free Spell Casts', amount: 15 },
    ],
    useRequirement: {
      mode: 'AND',
      criteria: [
        {
          criteriaMenu: 'Obelisk',
          criteriaId: 'Level',
          operator: '>=',
          criterion: 70,
        },
      ],
    },
    duration: null,
  },
  {
    id: 'forbidden_sushi',
    name: 'Forbidden Sushi',
    tier: 4,
    effects: [
      {
        effect: {
          stat: 'Sushi Fishing Ticks',
          operation: 'add',
          gain: 1,
          itemUpgrade: true,
        },
        permanentCap: 10,
      },
    ],
    grants: [{ resource: 'Fishing Ticks', amount: 25000 }],
    duration: null,
  },
  {
    id: 'gold_flake_steak',
    name: 'Gold Flake Steak',
    tier: 4,
    effects: [
      {
        effect: {
          stat: 'Golden Ore Multiplier',
          operation: 'multiply',
          gain: 2,
        },
      },
      {
        effect: {
          stat: 'Golden Ore Multiplier',
          operation: 'multiply',
          group: 'Items',
          gain: 0.001,
        },
        permanentCap: 0.5,
      },
    ],
    duration: 500,
    grants: [],
  },
  {
    id: 'cosmic_candy',
    name: 'Cosmic Candy',
    tier: 4,
    effects: [
      {
        effect: { stat: 'All Star Multiplier', operation: 'multiply', gain: 2 },
      },
      {
        effect: {
          stat: 'All Star Multiplier',
          operation: 'multiply',
          group: 'Items',
          gain: 0.001,
        },
        permanentCap: 0.25,
      },
    ],
    duration: 1200,
    grants: [],
  },
  {
    id: 'buttery_lobster',
    name: 'Buttery Lobster',
    tier: 4,
    effects: [],
    special: 'fill_freebie_pack',
    duration: null,
    grants: [],
  },
] satisfies readonly Item[];

/** Golden variants; each replaces `item` once unlocked. */
export const goldenItems = [
  {
    id: 'golden_bread',
    name: 'Golden Bread',
    item: 'bread',
    unlockMenu: 'Floors',
    unlockSource: 'World Quest 30',
    effects: [
      { effect: { stat: 'Pickaxe Radius', operation: 'multiply', gain: 0.5 } },
      {
        effect: {
          stat: 'Lootbug Spawn Rate',
          operation: 'multiply',
          group: 'Items',
          gain: 0.4,
        },
      },
    ],
  },
  {
    id: 'golden_eye_of_newt',
    name: 'Golden Eye of Newt',
    item: 'eye_of_newt',
    unlockMenu: 'Fishing',
    unlockSource: 'Tier 2 Storm Serpent Tribute',
    effects: [
      { effect: { stat: 'Triple Rock Chance', operation: 'add', gain: 50 } },
      {
        effect: {
          stat: 'Golden Floor Multiplier',
          operation: 'multiply',
          group: 'Items',
          gain: 0.5,
        },
      },
    ],
  },
  {
    id: 'golden_chaos_totem',
    name: 'Golden Chaos Totem',
    item: 'chaos_totem',
    unlockMenu: 'Skins',
    unlockSource: 'Miner Skin Rewards',
    effects: [
      { effect: { stat: 'Bomb Damage', operation: 'multiply', gain: 8 } },
      {
        effect: {
          stat: 'Bomb Recharge Speed',
          operation: 'multiply',
          gain: 1.3,
        },
      },
    ],
  },
  {
    id: 'golden_primal_meat',
    name: 'Golden Primal Meat',
    item: 'primal_meat',
    unlockMenu: 'Stargazing',
    unlockSource: 'Black Hole 13',
    effects: [
      {
        effect: {
          stat: 'Pickaxe Damage',
          operation: 'multiply',
          group: 'Items',
          gain: 2,
        },
      },
      {
        effect: {
          stat: 'Super Star Spawn Multiplier',
          operation: 'multiply',
          group: 'Items',
          gain: 0.5,
        },
      },
    ],
  },
  {
    id: 'golden_strawberries',
    name: 'Golden Strawberries',
    item: 'strawberries',
    unlockMenu: 'Stargazing',
    unlockSource: 'Black Hole 4',
    effects: [
      { effect: { stat: 'Experience Gain', operation: 'multiply', gain: 5 } },
      {
        effect: {
          stat: 'Golden Vein Multiplier',
          operation: 'multiply',
          group: 'Items',
          gain: 4,
        },
      },
    ],
  },
  {
    id: 'golden_hamburger',
    name: 'Golden Hamburger',
    item: 'hamburger',
    unlockMenu: 'Fishing',
    unlockSource: 'Tier 1 Blackened Basker Tribute',
    effects: [
      {
        effect: { stat: 'Pickaxe Damage', operation: 'multiply', gain: 5 },
        maxGain: 16.28,
      },
      {
        effect: { stat: 'Bomb Damage', operation: 'multiply', gain: 5 },
        maxGain: 16.28,
      },
    ],
  },
  {
    id: 'golden_starfruit',
    name: 'Golden Starfruit',
    item: 'starfruit',
    unlockMenu: 'Challenges',
    unlockSource: 'Divine Challenges reward',
    effects: [
      {
        effect: {
          stat: 'All Star Multiplier',
          operation: 'multiply',
          group: 'Items',
          gain: 0.6,
        },
        maxGain: 1.12,
      },
      { effect: { stat: 'Star Supernova Chance', operation: 'add', gain: 20 } },
    ],
  },
  {
    id: 'golden_lasagna',
    name: 'Golden Lasagna',
    item: 'lasagna',
    unlockMenu: 'Stargazing',
    unlockSource: 'Black Hole 23',
    effects: [
      { effect: { stat: 'Golden Ore Chance', operation: 'add', gain: 20 } },
      {
        effect: {
          stat: 'Golden Ore Multiplier',
          operation: 'multiply',
          gain: 3,
        },
        maxGain: 12,
      },
    ],
  },
  {
    id: 'golden_lollipop',
    name: 'Golden Lollipop',
    item: 'rainbow_lollipop',
    unlockMenu: 'Stargazing',
    unlockSource: 'Black Hole 18',
    effects: [
      {
        effect: { stat: 'Rainbow Floor Chance', operation: 'add', gain: 6 },
        maxGain: 28.32,
      },
      {
        effect: {
          stat: 'Rainbow Floor Multiplier',
          operation: 'multiply',
          gain: 5,
        },
        maxGain: 27.32,
      },
    ],
  },
  {
    id: 'golden_yummy_pizza',
    name: 'Golden Yummy Pizza',
    item: 'yummy_pizza',
    unlockMenu: 'Floors',
    unlockSource: 'World Quest 14',
    effects: [
      {
        effect: {
          stat: 'Golden Floor Multiplier',
          operation: 'multiply',
          gain: 0.3,
        },
      },
      {
        effect: {
          stat: 'All Floor Multipliers',
          operation: 'multiply',
          group: 'Items',
          gain: 0.01,
        },
        permanentCap: 2.5,
      },
    ],
  },
  {
    id: 'golden_lootbug_lantern',
    name: 'Golden Lootbug Lantern',
    item: 'lootbug_lantern',
    unlockMenu: 'Fishing',
    unlockSource: 'Tier 2 Melting Gibbous Tribute',
    effects: [
      {
        effect: { stat: 'Lootbug Spawn Rate', operation: 'multiply', gain: 5 },
      },
      {
        effect: { stat: 'Lootbug Bank Cap', operation: 'add', gain: 1 },
        permanentCap: 50,
      },
    ],
  },
  {
    id: 'golden_cosmic_candy',
    name: 'Golden Cosmic Candy',
    item: 'cosmic_candy',
    unlockMenu: 'Floors',
    unlockSource: 'World Quest 20',
    effects: [
      {
        effect: { stat: 'All Star Multiplier', operation: 'multiply', gain: 4 },
      },
      {
        effect: {
          stat: 'All Star Multiplier',
          operation: 'multiply',
          group: 'Items',
          gain: 0.001,
        },
        permanentCap: 0.5,
      },
    ],
  },
] satisfies readonly GoldenItem[];

/**
 * Upgrades that add to an item's effect, up to `cap`. The Aphrodite Idol's Rainbow Lollipop Effect
 * multiplies the lollipop's effects by 1 + its bonus instead (Archaeology "1.002x" per idol). Its
 * `cap` 3.72 is that bonus at the 1,860 idol cap; the article's "+4.72x" is the factor, 1 + 3.72.
 */
export const itemUpgrades = [
  {
    item: 'apple',
    source: 'Athena Idol',
    target: 'EXP Gain',
    gain: [1],
    unit: '%',
    cap: 500,
  },
  {
    item: 'bread',
    source: 'Eros Idol',
    target: 'Lootbug Spawn Rate',
    gain: [0.4],
    unit: '%',
    cap: 20,
  },
  {
    item: 'banana_coffee',
    source: 'Cephalus Idol',
    target: 'Game Speed',
    gain: [0.1],
    unit: '%',
    cap: 10,
  },
  {
    item: 'pike',
    source: 'Poseidon Idol',
    target: 'Base Fishing Drone Power',
    gain: [0.25],
    unit: '',
    cap: 5,
  },
  {
    item: 'eye_of_newt',
    source: 'Iris Idol',
    target: 'Golden Floor Multi',
    gain: [0.25],
    unit: '%',
    cap: 25,
  },
  {
    item: 'rock_cake',
    source: 'Cassandra Idol',
    target: 'Bomb Super and Ultra Crit Chance',
    gain: [0.1],
    unit: '%',
    cap: 15,
  },
  {
    item: 'primal_meat',
    source: 'Athena Idol',
    target: 'Super Star Chance',
    gain: [0.05],
    unit: '%',
    cap: 25,
  },
  {
    item: 'strawberries',
    source: 'Demeter Idol',
    target: 'Golden Vein Multi',
    gain: [2],
    unit: '%',
    cap: 200,
  },
  {
    item: 'drone_juice',
    source: 'Hephaestus Idol',
    target: 'Coal Production',
    gain: [0.015],
    unit: '%',
    cap: 45,
  },
  {
    item: 'hamburger',
    source: 'World 3 Workshop Upgrade',
    target: 'Damage Multi',
    gain: [0.12],
    unit: 'x',
    cap: 5.64,
  },
  {
    item: 'sushi',
    source: 'World 3 Workshop Upgrade',
    target: 'Sushi Ticks',
    gain: [1],
    unit: '',
    cap: 42,
  },
  {
    item: 'sushi',
    source: 'Sushi Misc Card',
    target: 'Sushi Ticks',
    gain: [5, 10, 20, 37],
    unit: '',
    cap: 37,
  },
  {
    item: 'sushi',
    source: 'Forbidden Sushi',
    target: 'Sushi Ticks',
    gain: [1],
    unit: '',
    cap: 10,
  },
  {
    item: 'lasagna',
    source: 'Tier 2 Notice Upgrade',
    target: 'Golden Ore Multi',
    gain: [0.15],
    unit: 'x',
    cap: 4.5,
  },
  {
    item: 'ice_cream',
    source: 'Chione Idol',
    target: 'Vein Income Multi',
    gain: [0.1],
    unit: '%',
    cap: 90,
  },
  {
    item: 'rainbow_lollipop',
    source: 'Aphrodite Idol',
    target: 'Rainbow Lollipop Effect',
    gain: [0.002],
    unit: 'x',
    cap: 3.72,
  },
  {
    item: 'starfruit',
    source: 'World 4 Workshop Upgrade',
    target: 'All Star Multi',
    gain: [0.5],
    unit: '%',
    cap: 26,
  },
] satisfies readonly ItemUpgrade[];
