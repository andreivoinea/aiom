// Extracted from the wiki dump by aiom-wiki/tools/wp-b2/obelisk_prestige.py (outside git).

import type { WikiSource } from '../schema/source';
import type { ObeliskReward } from './schema';

export const sources = [
  {
    page: 'Obelisk',
    revid: 32644,
    permalink: 'https://shminer.miraheze.org/w/index.php?oldid=32644',
    fetched: '2026-11-28',
    gameVersion: '2.2.23',
  },
] as const satisfies readonly WikiSource[];

/** One row per Obelisk level: gems plus two rewards (Obelisk "Obelisk Rewards"). */
export const obeliskRewards = [
  {
    obelisk: 1,
    gems: 100,
    rewards: [
      { kind: 'item', item: 'Item Chest', amount: 5 },
      { kind: 'item', item: 'Relic Chest', amount: 5 },
    ],
  },
  {
    obelisk: 2,
    gems: 105,
    rewards: [
      { kind: 'item', item: 'Item Chest', amount: 10 },
      { kind: 'item', item: 'Relic Chest', amount: 10 },
    ],
  },
  {
    obelisk: 3,
    gems: 110,
    rewards: [
      { kind: 'item', item: 'Item Chest', amount: 20 },
      { kind: 'item', item: 'Relic Chest', amount: 20 },
    ],
  },
  {
    obelisk: 4,
    gems: 115,
    rewards: [
      { kind: 'item', item: 'Skill Point', amount: 1 },
      {
        kind: 'stat',
        effect: {
          stat: 'Prestige Point Gain',
          operation: 'multiply',
          gain: 0.1,
        },
      },
    ],
  },
  {
    obelisk: 5,
    gems: 120,
    rewards: [
      { kind: 'item', item: 'Gift', amount: 5 },
      { kind: 'item', item: 'Primal Meat', amount: 5 },
    ],
  },
  {
    obelisk: 6,
    gems: 125,
    rewards: [
      { kind: 'item', item: 'Relic Chest', amount: 25 },
      { kind: 'item', item: 'Blue Cow', amount: 10 },
    ],
  },
  {
    obelisk: 7,
    gems: 130,
    rewards: [
      { kind: 'item', item: 'Chaos Totem', amount: 15 },
      {
        kind: 'stat',
        effect: { stat: 'Bomb Capacity', operation: 'add', gain: 25 },
      },
    ],
  },
  {
    obelisk: 8,
    gems: 140,
    rewards: [
      { kind: 'item', item: 'Relic Chest', amount: 25 },
      { kind: 'item', item: 'Skill Point', amount: 2 },
    ],
  },
  {
    obelisk: 9,
    gems: 150,
    rewards: [
      { kind: 'item', item: 'Mythic Chest', amount: 1 },
      { kind: 'item', item: 'Eye of Newt', amount: 50 },
    ],
  },
  {
    obelisk: 10,
    gems: 160,
    rewards: [
      { kind: 'item', item: 'Gift', amount: 10 },
      { kind: 'item', item: 'Lootbug Sticker', amount: 1 },
    ],
  },
  {
    obelisk: 11,
    gems: 170,
    rewards: [
      { kind: 'item', item: 'Relic Chest', amount: 50 },
      { kind: 'item', item: 'Blue Cow', amount: 20 },
    ],
  },
  {
    obelisk: 12,
    gems: 180,
    rewards: [
      { kind: 'item', item: 'Skill Point', amount: 4 },
      {
        kind: 'stat',
        effect: {
          stat: 'Prestige Point Gain',
          operation: 'multiply',
          gain: 0.25,
        },
      },
    ],
  },
  {
    obelisk: 13,
    gems: 190,
    rewards: [
      { kind: 'item', item: 'Mythic Chest', amount: 1 },
      {
        kind: 'stat',
        effect: {
          stat: 'Contract Upgrade Refunds Per Prestige',
          operation: 'add',
          gain: 1,
        },
      },
    ],
  },
  {
    obelisk: 14,
    gems: 200,
    rewards: [
      { kind: 'item', item: 'Strawberries', amount: 25 },
      {
        kind: 'stat',
        effect: { stat: 'Experience Gain', operation: 'multiply', gain: 0.15 },
      },
    ],
  },
  {
    obelisk: 15,
    gems: 210,
    rewards: [
      { kind: 'item', item: 'Gift', amount: 15 },
      { kind: 'item', item: 'Gem Sticker', amount: 2 },
    ],
  },
  {
    obelisk: 16,
    gems: 220,
    rewards: [
      { kind: 'item', item: 'Relic Chest', amount: 60 },
      { kind: 'item', item: 'Skill Point', amount: 6 },
    ],
  },
  {
    obelisk: 17,
    gems: 230,
    rewards: [
      { kind: 'item', item: 'Charge Magnet', amount: 50 },
      {
        kind: 'stat',
        effect: { stat: 'Bomb Capacity', operation: 'add', gain: 50 },
      },
    ],
  },
  {
    obelisk: 18,
    gems: 240,
    rewards: [
      { kind: 'item', item: 'Fuel', amount: 100 },
      { kind: 'item', item: 'Blue Cow', amount: 30 },
    ],
  },
  {
    obelisk: 19,
    gems: 250,
    rewards: [
      { kind: 'item', item: 'Divine Chest', amount: 1 },
      { kind: 'item', item: 'Freebie Sticker', amount: 1 },
    ],
  },
  {
    obelisk: 20,
    gems: 275,
    rewards: [
      { kind: 'item', item: 'Gift', amount: 20 },
      { kind: 'buff', buff: 'Ore Income 2x', hours: 4 },
    ],
  },
  {
    obelisk: 21,
    gems: 300,
    rewards: [
      { kind: 'item', item: 'Relic Chest', amount: 80 },
      {
        kind: 'stat',
        effect: {
          stat: 'Bar Output Multiplier',
          operation: 'multiply',
          gain: 0.05,
        },
      },
    ],
  },
  {
    obelisk: 22,
    gems: 325,
    rewards: [
      { kind: 'item', item: 'Item Chest', amount: 200 },
      { kind: 'item', item: 'Skill Point', amount: 10 },
    ],
  },
  {
    obelisk: 23,
    gems: 350,
    rewards: [
      { kind: 'item', item: 'Relic Chest', amount: 100 },
      { kind: 'item', item: 'Blue Cow', amount: 40 },
    ],
  },
  {
    obelisk: 24,
    gems: 375,
    rewards: [
      { kind: 'item', item: 'Charge Magnet', amount: 30 },
      {
        kind: 'stat',
        effect: { stat: 'Star Auto Catch Chance', operation: 'add', gain: 15 },
      },
    ],
  },
  {
    obelisk: 25,
    gems: 400,
    rewards: [
      { kind: 'item', item: 'Gift', amount: 25 },
      { kind: 'item', item: 'Freebie Sticker', amount: 1 },
    ],
  },
  {
    obelisk: 26,
    gems: 425,
    rewards: [
      { kind: 'item', item: 'Lootbug Sticker', amount: 2 },
      {
        kind: 'stat',
        effect: {
          stat: 'Lootbug Loot Multiplier',
          operation: 'multiply',
          gain: 0.1,
        },
      },
    ],
  },
  {
    obelisk: 27,
    gems: 450,
    rewards: [
      { kind: 'item', item: 'Relic Chest', amount: 125 },
      { kind: 'item', item: 'Charge Magnet', amount: 50 },
    ],
  },
  {
    obelisk: 28,
    gems: 475,
    rewards: [
      { kind: 'item', item: 'Item Chest', amount: 250 },
      { kind: 'buff', buff: 'Ore Income 2x', hours: 6 },
    ],
  },
  {
    obelisk: 29,
    gems: 500,
    rewards: [
      { kind: 'item', item: 'Skill Point', amount: 15 },
      {
        kind: 'stat',
        effect: {
          stat: 'Coal Drone Exp Multiplier',
          operation: 'multiply',
          gain: 0.15,
        },
      },
    ],
  },
  {
    obelisk: 30,
    gems: 550,
    rewards: [
      { kind: 'item', item: 'Gift', amount: 30 },
      { kind: 'item', item: 'Idol Token', amount: 10 },
    ],
  },
  {
    obelisk: 31,
    gems: 600,
    rewards: [
      { kind: 'item', item: 'Mythic Chest', amount: 2 },
      { kind: 'buff', buff: 'Star Spawn Rate 2x', hours: 8 },
    ],
  },
  {
    obelisk: 32,
    gems: 650,
    rewards: [
      { kind: 'item', item: 'Item Chest', amount: 300 },
      { kind: 'item', item: 'Lootbug Sticker', amount: 1 },
    ],
  },
  {
    obelisk: 33,
    gems: 700,
    rewards: [
      { kind: 'item', item: 'Fuel', amount: 150 },
      {
        kind: 'stat',
        effect: {
          stat: 'All Star Multiplier',
          operation: 'multiply',
          gain: 0.05,
        },
      },
    ],
  },
  {
    obelisk: 34,
    gems: 800,
    rewards: [
      { kind: 'item', item: 'Relic Chest', amount: 225 },
      { kind: 'item', item: 'Chaos Totem', amount: 250 },
    ],
  },
  {
    obelisk: 35,
    gems: 900,
    rewards: [
      { kind: 'item', item: 'Gift', amount: 35 },
      {
        kind: 'stat',
        effect: {
          stat: 'Bomb Recharge Speed',
          operation: 'multiply',
          gain: 0.05,
        },
      },
    ],
  },
  {
    obelisk: 36,
    gems: 1000,
    rewards: [
      { kind: 'item', item: 'Item Chest', amount: 400 },
      { kind: 'item', item: 'Skill Point', amount: 20 },
    ],
  },
  {
    obelisk: 37,
    gems: 1250,
    rewards: [
      { kind: 'item', item: 'Sushi', amount: 50 },
      { kind: 'item', item: 'Sushi Sticker', amount: 2 },
    ],
  },
  {
    obelisk: 38,
    gems: 1500,
    rewards: [
      { kind: 'item', item: 'Relic Chest', amount: 250 },
      {
        kind: 'stat',
        effect: {
          stat: 'Archaeology Fragment Gain',
          operation: 'multiply',
          gain: 0.05,
        },
      },
    ],
  },
  {
    obelisk: 39,
    gems: 1750,
    rewards: [
      { kind: 'item', item: 'Rainbow Lollipop', amount: 5 },
      { kind: 'buff', buff: '5x Tick Chance +25%', hours: 4 },
    ],
  },
  {
    obelisk: 40,
    gems: 2000,
    rewards: [
      { kind: 'item', item: 'Gift', amount: 40 },
      { kind: 'item', item: 'Gem Sticker', amount: 3 },
    ],
  },
  {
    obelisk: 41,
    gems: 2250,
    rewards: [
      { kind: 'item', item: 'Starfruit', amount: 20 },
      { kind: 'item', item: 'Fuel', amount: 400 },
    ],
  },
  {
    obelisk: 42,
    gems: 2500,
    rewards: [
      { kind: 'item', item: 'Relic Chest', amount: 300 },
      {
        kind: 'stat',
        effect: {
          stat: 'Fish Income Multiplier',
          operation: 'multiply',
          gain: 0.05,
        },
      },
    ],
  },
  {
    obelisk: 43,
    gems: 2750,
    rewards: [
      { kind: 'item', item: 'Ice Cream', amount: 30 },
      { kind: 'buff', buff: '3x Super Star Spawn Rate', hours: 1 },
    ],
  },
  {
    obelisk: 44,
    gems: 3000,
    rewards: [
      { kind: 'item', item: 'Item Chest', amount: 600 },
      {
        kind: 'stat',
        effect: { stat: 'Star Triple Spawn Chance', operation: 'add', gain: 5 },
      },
    ],
  },
  {
    obelisk: 45,
    gems: 3250,
    rewards: [
      { kind: 'item', item: 'Gift', amount: 45 },
      { kind: 'item', item: 'Relic Sticker', amount: 4 },
    ],
  },
  {
    obelisk: 46,
    gems: 3500,
    rewards: [
      { kind: 'item', item: 'Yummy Pizza', amount: 5 },
      { kind: 'item', item: 'Skill Point', amount: 25 },
    ],
  },
  {
    obelisk: 47,
    gems: 3750,
    rewards: [
      { kind: 'item', item: 'Relic Chest', amount: 500 },
      { kind: 'buff', buff: '5x Fragment Gain', hours: 4 },
    ],
  },
  {
    obelisk: 48,
    gems: 4000,
    rewards: [
      { kind: 'item', item: 'Item Chest', amount: 800 },
      {
        kind: 'stat',
        effect: { stat: 'Freebie Gems Bonus', operation: 'add', gain: 3 },
      },
    ],
  },
  {
    obelisk: 49,
    gems: 4250,
    rewards: [
      { kind: 'item', item: 'Rainbow Lollipop', amount: 10 },
      { kind: 'item', item: 'Fuel', amount: 600 },
    ],
  },
  {
    obelisk: 50,
    gems: 4500,
    rewards: [
      { kind: 'item', item: 'Gift', amount: 50 },
      {
        kind: 'stat',
        effect: { stat: 'Drone Multiplier', operation: 'multiply', gain: 0.05 },
      },
    ],
  },
  {
    obelisk: 51,
    gems: 5000,
    rewards: [
      { kind: 'item', item: 'Relic Chest', amount: 750 },
      { kind: 'item', item: 'Freebie Sticker', amount: 2 },
    ],
  },
  {
    obelisk: 52,
    gems: 5500,
    rewards: [
      { kind: 'item', item: 'Yummy Pizza', amount: 10 },
      { kind: 'item', item: 'Skill Point', amount: 35 },
    ],
  },
  {
    obelisk: 53,
    gems: 6000,
    rewards: [
      { kind: 'item', item: 'Sushi', amount: 200 },
      {
        kind: 'stat',
        effect: { stat: 'Star Supergiant Chance', operation: 'add', gain: 2 },
      },
    ],
  },
  {
    obelisk: 54,
    gems: 7000,
    rewards: [
      { kind: 'item', item: 'Starfruit', amount: 50 },
      { kind: 'item', item: 'Fuel', amount: 2000 },
    ],
  },
  {
    obelisk: 55,
    gems: 8000,
    rewards: [
      { kind: 'item', item: 'Gift', amount: 55 },
      { kind: 'item', item: 'Idol Token', amount: 25 },
    ],
  },
  {
    obelisk: 56,
    gems: 10000,
    rewards: [
      { kind: 'item', item: 'Relic Chest', amount: 900 },
      { kind: 'item', item: 'Cherry Sticker', amount: 4 },
    ],
  },
  {
    obelisk: 57,
    gems: 12500,
    rewards: [
      { kind: 'item', item: 'Item Chest', amount: 1500 },
      {
        kind: 'stat',
        effect: { stat: 'Double Tick Chance', operation: 'add', gain: 5 },
      },
    ],
  },
  {
    obelisk: 58,
    gems: 15000,
    rewards: [
      { kind: 'item', item: 'Ice Cream', amount: 75 },
      { kind: 'item', item: 'Skill Point', amount: 60 },
    ],
  },
  {
    obelisk: 59,
    gems: 20000,
    rewards: [
      { kind: 'item', item: 'Relic Chest', amount: 1100 },
      { kind: 'item', item: 'Fuel', amount: 5000 },
    ],
  },
  {
    obelisk: 60,
    gems: 30000,
    rewards: [
      { kind: 'item', item: 'Gift', amount: 60 },
      { kind: 'item', item: 'Divine Chest', amount: 1 },
    ],
  },
  {
    obelisk: 61,
    gems: 60000,
    rewards: [
      { kind: 'item', item: 'Cosmic Candy', amount: 5 },
      {
        kind: 'stat',
        effect: {
          stat: 'Void Portal Base Multi',
          operation: 'multiply',
          gain: 0.05,
        },
      },
    ],
  },
  {
    obelisk: 62,
    gems: 90000,
    rewards: [
      { kind: 'item', item: 'Gold Flake Steak', amount: 15 },
      { kind: 'item', item: 'Steak Sticker', amount: 3 },
    ],
  },
  {
    obelisk: 63,
    gems: 120000,
    rewards: [
      { kind: 'item', item: 'Cosmic Candy', amount: 10 },
      {
        kind: 'stat',
        effect: {
          stat: 'Star Supernova Multiplier',
          operation: 'multiply',
          gain: 0.1,
        },
      },
    ],
  },
  {
    obelisk: 64,
    gems: 150000,
    rewards: [
      { kind: 'item', item: 'Relic Chest', amount: 10000 },
      { kind: 'item', item: 'Skill Point', amount: 500 },
    ],
  },
  {
    obelisk: 65,
    gems: 180000,
    rewards: [
      { kind: 'item', item: 'Gift', amount: 65 },
      { kind: 'item', item: 'Gem Sticker', amount: 5 },
    ],
  },
  {
    obelisk: 66,
    gems: 210000,
    rewards: [
      { kind: 'item', item: 'Frogspawn', amount: 25 },
      {
        kind: 'stat',
        effect: {
          stat: 'Archaeology Loot Mod Chance',
          operation: 'add',
          gain: 2,
        },
      },
    ],
  },
  {
    obelisk: 67,
    gems: 240000,
    rewards: [
      { kind: 'item', item: 'Lootbug Lantern', amount: 15 },
      { kind: 'item', item: 'Frogspawn Sticker', amount: 3 },
    ],
  },
  {
    obelisk: 68,
    gems: 270000,
    rewards: [
      { kind: 'item', item: 'Relic Chest', amount: 50000 },
      {
        kind: 'stat',
        effect: {
          stat: 'Bomb Recharge Speed',
          operation: 'multiply',
          gain: 0.05,
        },
      },
    ],
  },
  {
    obelisk: 69,
    gems: 300000,
    rewards: [
      { kind: 'item', item: 'Cosmic Candy', amount: 25 },
      { kind: 'item', item: 'Candy Sticker', amount: 4 },
    ],
  },
  {
    obelisk: 70,
    gems: 1000000,
    rewards: [
      { kind: 'item', item: 'Gift', amount: 70 },
      {
        kind: 'stat',
        effect: {
          stat: 'Star Supergiant Multiplier',
          operation: 'multiply',
          gain: 0.05,
        },
      },
    ],
  },
  {
    obelisk: 71,
    gems: 2500000,
    rewards: [
      { kind: 'item', item: 'Relic Chest', amount: 100000 },
      { kind: 'item', item: 'Lootbug Sticker', amount: 5 },
    ],
  },
  {
    obelisk: 72,
    gems: 4000000,
    rewards: [
      { kind: 'item', item: 'Frogspawn', amount: 50 },
      {
        kind: 'stat',
        effect: {
          stat: 'Spell Power Multi',
          operation: 'multiply',
          gain: 0.05,
        },
      },
    ],
  },
  {
    obelisk: 73,
    gems: 5500000,
    rewards: [
      { kind: 'item', item: 'Lootbug Lantern', amount: 25 },
      { kind: 'item', item: 'Steak Sticker', amount: 5 },
    ],
  },
  {
    obelisk: 74,
    gems: 7000000,
    rewards: [
      { kind: 'item', item: 'Relic Chest', amount: 250000 },
      {
        kind: 'stat',
        effect: {
          stat: 'Novagiant Combo Multiplier',
          operation: 'multiply',
          gain: 0.1,
        },
      },
    ],
  },
  {
    obelisk: 75,
    gems: 8500000,
    rewards: [
      { kind: 'item', item: 'Gift', amount: 75 },
      {
        kind: 'stat',
        effect: { stat: 'Stonks Multiplier', operation: 'multiply', gain: 0.1 },
      },
    ],
  },
] as const satisfies readonly ObeliskReward[];
