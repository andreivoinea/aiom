import type { WikiSource } from '../schema/source';
import type { SkinConstants, SkinReward } from './schema';

// Extracted from the Skins article (skin rewards, roll chances).

export const source = {
  page: 'Skins',
  revid: 32935,
  permalink: 'https://shminer.miraheze.org/w/index.php?oldid=32935',
  fetched: '2026-11-28',
  gameVersion: '2.2.23',
} as const satisfies WikiSource;

/** Rewards for owning `skins` miner skins (default and Easter Egg skins excluded). */
export const skinRewards = [
  { skins: 1, mythicRelicChance: 0.01020408163265306 },
  {
    skins: 2,
    effects: [{ stat: 'Prestige Point Gain', value: 20, unit: '%' }],
  },
  { skins: 3, effects: [{ stat: 'Experience Gain', value: 25, unit: '%' }] },
  {
    skins: 4,
    effects: [{ stat: 'Floor Clear Requirement', value: -8, unit: '%' }],
  },
  { skins: 5, effects: [{ stat: 'Ore Sell Price', value: 30, unit: '%' }] },
  { skins: 6, effects: [{ stat: 'Lootbug Gem Price', value: -1, unit: '' }] },
  { skins: 7, mythicRelicChance: 0.010752688172043012 },
  {
    skins: 8,
    effects: [{ stat: 'Bomb of Plenty Multi', value: 4, unit: 'x' }],
  },
  {
    skins: 9,
    effects: [{ stat: 'Triple Contract Chance', value: 3, unit: '%' }],
  },
  { skins: 10, effects: [{ stat: 'Game Speed', value: 3, unit: '%' }] },
  {
    skins: 11,
    effects: [{ stat: 'Triple Lootbug Chance', value: 5, unit: '%' }],
  },
  {
    skins: 12,
    effects: [{ stat: 'Pet Level Up Chance', value: 4, unit: '%' }],
  },
  { skins: 13, effects: [{ stat: 'Bomb Capacity', value: 10, unit: '%' }] },
  { skins: 14, effects: [{ stat: 'Banked Freebies', value: 2, unit: '' }] },
  {
    skins: 15,
    effects: [{ stat: 'Bomb of Plenty Multi', value: 6, unit: 'x' }],
  },
  {
    skins: 16,
    effects: [{ stat: 'Drone Grade Exp Gain', value: 1.35, unit: 'x' }],
  },
  {
    skins: 17,
    effects: [{ stat: 'All Floor Multipliers', value: 1.15, unit: 'x' }],
  },
  { skins: 18, effects: [{ stat: 'Game Speed', value: 5, unit: '%' }] },
  {
    skins: 19,
    effects: [{ stat: 'Gem Bomb Gem Chance', value: 1, unit: '%' }],
  },
  { skins: 20, effects: [{ stat: 'Stonks Multiplier', value: 12, unit: '%' }] },
  {
    skins: 21,
    effects: [
      { stat: 'Banked Freebies', value: 10, unit: '%' },
      { stat: 'Banked Lootbugs', value: 10, unit: '%' },
    ],
  },
  { skins: 22, unlockItem: 'golden_chaos_totem' },
] satisfies readonly SkinReward[];

export const skinConstants = {
  surnameChance: 0.125,
  numberPlateChance: 0.004,
  easterEggSkinChance: 0.0001,
  giftSkinChance: 0.005,
  gildedSkinChance: 0.0005,
  skinsWithRewards: 33,
  bagSetItemDurationPercent: 3,
  bagSetBombCapacityPercent: 3,
  bagSets: 7,
} satisfies SkinConstants;
