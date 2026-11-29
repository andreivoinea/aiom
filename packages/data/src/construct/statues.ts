// Extracted from the wiki dump by aiom-wiki/tools/wp-b2/construct.py (outside git).

import type { WikiSource } from '../schema/source';
import type { Statue, StatueCost } from './schema';

export const sources = [
  {
    page: 'Construct',
    revid: 32710,
    permalink: 'https://shminer.miraheze.org/w/index.php?oldid=32710',
    fetched: '2026-11-28',
    gameVersion: '2.2.23',
  },
  {
    page: 'Guides/Working With ExportStats/World1Statues',
    revid: 26314,
    permalink: 'https://shminer.miraheze.org/w/index.php?oldid=26314',
    fetched: '2026-11-28',
    gameVersion: null,
  },
  {
    page: 'Guides/Working With ExportStats/World3Statues',
    revid: 26322,
    permalink: 'https://shminer.miraheze.org/w/index.php?oldid=26322',
    fetched: '2026-11-28',
    gameVersion: null,
  },
  {
    page: 'Guides/Working With ExportStats/World4Statues',
    revid: 26323,
    permalink: 'https://shminer.miraheze.org/w/index.php?oldid=26323',
    fetched: '2026-11-28',
    gameVersion: null,
  },
] as const satisfies readonly WikiSource[];

/**
 * The 27 statues (World 1, 3 and 4, nine each) with their bonuses per state. A state replaces the
 * previous one; World 4 statues cannot be platinized.
 */
export const statues = [
  {
    id: 'statue_of_rhythm',
    number: 1,
    world: 1,
    exportKey: 'statue_0_set1',
    name: 'Statue of Rhythm',
    designer: 'Xanz',
    bonuses: {
      normal: [
        { effect: { stat: 'Pickaxe Damage', operation: 'multiply', gain: 2 } },
        {
          effect: {
            stat: 'Vein Income Multiplier',
            operation: 'multiply',
            group: 'Construct',
            gain: 0.1,
          },
        },
      ],
      gilded: [
        { effect: { stat: 'Pickaxe Damage', operation: 'multiply', gain: 4 } },
        {
          effect: {
            stat: 'Vein Income Multiplier',
            operation: 'multiply',
            group: 'Construct',
            gain: 0.15,
          },
        },
      ],
      platinized: [
        { effect: { stat: 'Pickaxe Damage', operation: 'multiply', gain: 7 } },
        {
          effect: {
            stat: 'Vein Income Multiplier',
            operation: 'multiply',
            group: 'Construct',
            gain: 0.2,
          },
        },
        {
          effect: {
            stat: 'Floor Clear Requirement Multiplier',
            operation: 'multiply',
            group: 'Construct',
            gain: -0.25,
          },
        },
      ],
    },
  },
  {
    id: 'statue_of_awareness',
    number: 2,
    world: 1,
    exportKey: 'statue_1_set1',
    name: 'Statue of Awareness',
    designer: 'Tor',
    bonuses: {
      normal: [
        { effect: { stat: 'Bomb Damage', operation: 'multiply', gain: 2 } },
        {
          effect: {
            stat: 'Transmuter Bomb Multiplier',
            operation: 'add',
            gain: 1,
          },
        },
      ],
      gilded: [
        { effect: { stat: 'Bomb Damage', operation: 'multiply', gain: 4 } },
        {
          effect: {
            stat: 'Transmuter Bomb Multiplier',
            operation: 'add',
            gain: 2,
          },
        },
      ],
      platinized: [
        { effect: { stat: 'Bomb Damage', operation: 'multiply', gain: 7 } },
        {
          effect: {
            stat: 'Transmuter Bomb Multiplier',
            operation: 'add',
            gain: 4,
          },
        },
        {
          effect: {
            stat: 'Bomb Ultra Crit Chance',
            operation: 'add',
            gain: 20,
          },
        },
      ],
    },
  },
  {
    id: 'statue_of_slaying',
    number: 3,
    world: 1,
    exportKey: 'statue_2_set1',
    name: 'Statue of Slaying',
    designer: 'Dark',
    bonuses: {
      normal: [
        {
          effect: {
            stat: 'Prestige Point Gain',
            operation: 'multiply',
            gain: 1,
          },
        },
        {
          effect: { stat: 'Artifact Cap Increase', operation: 'add', gain: 1 },
        },
      ],
      gilded: [
        {
          effect: {
            stat: 'Prestige Point Gain',
            operation: 'multiply',
            gain: 2,
          },
        },
        {
          effect: { stat: 'Artifact Cap Increase', operation: 'add', gain: 2 },
        },
      ],
      platinized: [
        {
          effect: {
            stat: 'Prestige Point Gain',
            operation: 'multiply',
            gain: 4,
          },
        },
        {
          effect: { stat: 'Artifact Cap Increase', operation: 'add', gain: 3 },
        },
        { effect: { stat: 'Pet Level Cap', operation: 'add', gain: 1 } },
      ],
    },
  },
  {
    id: 'statue_of_appetite',
    number: 4,
    world: 1,
    exportKey: 'statue_3_set1',
    name: 'Statue of Appetite',
    designer: 'FrozenAra',
    bonuses: {
      normal: [
        {
          effect: {
            stat: 'Bomb Cap Multiplier',
            operation: 'multiply',
            gain: 0.3,
          },
        },
        { effect: { stat: 'Freebie Bank Cap', operation: 'add', gain: 1 } },
      ],
      gilded: [
        {
          effect: {
            stat: 'Bomb Cap Multiplier',
            operation: 'multiply',
            gain: 0.5,
          },
        },
        { effect: { stat: 'Freebie Bank Cap', operation: 'add', gain: 2 } },
      ],
      platinized: [
        {
          effect: {
            stat: 'Bomb Cap Multiplier',
            operation: 'multiply',
            gain: 0.75,
          },
        },
        { effect: { stat: 'Freebie Bank Cap', operation: 'add', gain: 3 } },
        {
          effect: {
            stat: 'Coal Fuel Duration Multiplier',
            operation: 'multiply',
            group: 'Construct',
            gain: 0.15,
          },
        },
      ],
    },
  },
  {
    id: 'statue_of_friendship',
    number: 5,
    world: 1,
    exportKey: 'statue_4_set1',
    name: 'Statue of Friendship',
    designer: 'Caulwik',
    bonuses: {
      normal: [
        { effect: { stat: 'Freebie Gems Bonus', operation: 'add', gain: 1 } },
        {
          effect: {
            stat: 'Golden Floor Multiplier',
            operation: 'multiply',
            group: 'Construct',
            gain: 0.1,
          },
        },
      ],
      gilded: [
        { effect: { stat: 'Freebie Gems Bonus', operation: 'add', gain: 2 } },
        {
          effect: {
            stat: 'Golden Floor Multiplier',
            operation: 'multiply',
            group: 'Construct',
            gain: 0.15,
          },
        },
      ],
      platinized: [
        { effect: { stat: 'Freebie Gems Bonus', operation: 'add', gain: 4 } },
        {
          effect: {
            stat: 'Golden Floor Multiplier',
            operation: 'multiply',
            group: 'Construct',
            gain: 0.2,
          },
        },
        { effect: { stat: 'Skill Bit Chance', operation: 'add', gain: 1 } },
      ],
    },
  },
  {
    id: 'statue_of_hygiene',
    number: 6,
    world: 1,
    exportKey: 'statue_5_set1',
    name: 'Statue of Hygiene',
    designer: 'Totefm',
    bonuses: {
      normal: [
        { effect: { stat: 'Workshop Upgrade Cap', operation: 'add', gain: 2 } },
        {
          effect: {
            stat: 'Gem Upgrade Cap Increase',
            operation: 'add',
            gain: 1,
          },
        },
      ],
      gilded: [
        { effect: { stat: 'Workshop Upgrade Cap', operation: 'add', gain: 3 } },
        {
          effect: {
            stat: 'Gem Upgrade Cap Increase',
            operation: 'add',
            gain: 2,
          },
        },
      ],
      platinized: [
        { effect: { stat: 'Workshop Upgrade Cap', operation: 'add', gain: 4 } },
        {
          effect: {
            stat: 'Gem Upgrade Cap Increase',
            operation: 'add',
            gain: 4,
          },
        },
      ],
    },
  },
  {
    id: 'statue_of_artistry',
    number: 7,
    world: 1,
    exportKey: 'statue_6_set1',
    name: 'Statue of Artistry',
    designer: 'Celio',
    bonuses: {
      normal: [
        { effect: { stat: 'Freebie 5x Chance', operation: 'add', gain: 3 } },
        {
          effect: { stat: 'Rainbow Floor Chance', operation: 'add', gain: 0.5 },
        },
      ],
      gilded: [
        { effect: { stat: 'Freebie 5x Chance', operation: 'add', gain: 5 } },
        { effect: { stat: 'Rainbow Floor Chance', operation: 'add', gain: 1 } },
      ],
      platinized: [
        { effect: { stat: 'Freebie 5x Chance', operation: 'add', gain: 8 } },
        {
          effect: { stat: 'Rainbow Floor Chance', operation: 'add', gain: 1.5 },
        },
        {
          effect: { stat: 'Freebie Refresh Chance', operation: 'add', gain: 1 },
        },
      ],
    },
  },
  {
    id: 'statue_of_randomness',
    number: 8,
    world: 1,
    exportKey: 'statue_7_set1',
    name: 'Statue of Randomness',
    designer: 'Jolly',
    bonuses: {
      normal: [
        {
          effect: {
            stat: 'Vein Spawn Rate',
            operation: 'multiply',
            group: 'Construct',
            gain: 0.3,
          },
        },
        { effect: { stat: 'Golden Vein Chance', operation: 'add', gain: 3 } },
      ],
      gilded: [
        {
          effect: {
            stat: 'Vein Spawn Rate',
            operation: 'multiply',
            group: 'Construct',
            gain: 0.5,
          },
        },
        { effect: { stat: 'Golden Vein Chance', operation: 'add', gain: 5 } },
      ],
      platinized: [
        {
          effect: {
            stat: 'Vein Spawn Rate',
            operation: 'multiply',
            group: 'Construct',
            gain: 0.75,
          },
        },
        { effect: { stat: 'Golden Vein Chance', operation: 'add', gain: 10 } },
        { effect: { stat: 'Rainbow Vein Chance', operation: 'add', gain: 5 } },
      ],
    },
  },
  {
    id: 'statue_of_childhood',
    number: 9,
    world: 1,
    exportKey: 'statue_8_set1',
    name: 'Statue of Childhood',
    designer: 'Salutem',
    bonuses: {
      normal: [
        {
          effect: { stat: 'Contract Cap Increase', operation: 'add', gain: 1 },
        },
        {
          effect: {
            stat: 'Ore Sell Price Multiplier',
            operation: 'multiply',
            group: 'Construct',
            gain: 0.15,
          },
        },
      ],
      gilded: [
        {
          effect: { stat: 'Contract Cap Increase', operation: 'add', gain: 2 },
        },
        {
          effect: {
            stat: 'Ore Sell Price Multiplier',
            operation: 'multiply',
            group: 'Construct',
            gain: 0.2,
          },
        },
      ],
      platinized: [
        {
          effect: { stat: 'Contract Cap Increase', operation: 'add', gain: 4 },
        },
        {
          effect: {
            stat: 'Ore Sell Price Multiplier',
            operation: 'multiply',
            group: 'Construct',
            gain: 0.25,
          },
        },
        { effect: { stat: 'Rainbow Floor Chance', operation: 'add', gain: 1 } },
      ],
    },
  },
  {
    id: 'statue_of_craftmanship',
    number: 10,
    world: 3,
    exportKey: 'statue_0_set2',
    name: 'Statue of Craftmanship',
    designer: 'Vydn',
    bonuses: {
      normal: [
        { effect: { stat: 'Pickaxe Damage', operation: 'multiply', gain: 3 } },
        {
          effect: {
            stat: 'Gem Upgrade Cap Increase',
            operation: 'add',
            gain: 1,
          },
        },
      ],
      gilded: [
        { effect: { stat: 'Pickaxe Damage', operation: 'multiply', gain: 24 } },
        {
          effect: {
            stat: 'Gem Upgrade Cap Increase',
            operation: 'add',
            gain: 2,
          },
        },
        {
          effect: {
            stat: 'Fish Income Multiplier',
            operation: 'multiply',
            gain: 0.25,
          },
        },
      ],
      platinized: [
        {
          effect: { stat: 'Pickaxe Damage', operation: 'multiply', gain: 124 },
        },
        {
          effect: {
            stat: 'Gem Upgrade Cap Increase',
            operation: 'add',
            gain: 3,
          },
        },
        {
          effect: {
            stat: 'Fish Income Multiplier',
            operation: 'multiply',
            gain: 0.4,
          },
        },
      ],
    },
  },
  {
    id: 'statue_of_propulsion',
    number: 11,
    world: 3,
    exportKey: 'statue_1_set2',
    name: 'Statue of Propulsion',
    designer: 'Guard',
    bonuses: {
      normal: [
        { effect: { stat: 'Bomb Damage', operation: 'multiply', gain: 3 } },
        { effect: { stat: 'Workshop Upgrade Cap', operation: 'add', gain: 1 } },
      ],
      gilded: [
        { effect: { stat: 'Bomb Damage', operation: 'multiply', gain: 24 } },
        { effect: { stat: 'Workshop Upgrade Cap', operation: 'add', gain: 2 } },
        {
          effect: {
            stat: 'Golden Vein Multiplier',
            operation: 'multiply',
            gain: 0.25,
          },
        },
      ],
      platinized: [
        { effect: { stat: 'Bomb Damage', operation: 'multiply', gain: 124 } },
        { effect: { stat: 'Workshop Upgrade Cap', operation: 'add', gain: 3 } },
        {
          effect: {
            stat: 'Golden Vein Multiplier',
            operation: 'multiply',
            gain: 0.5,
          },
        },
      ],
    },
  },
  {
    id: 'statue_of_safety',
    number: 12,
    world: 3,
    exportKey: 'statue_2_set2',
    name: 'Statue of Safety',
    designer: 'Zuiqiang',
    bonuses: {
      normal: [
        { effect: { stat: 'Golden Ore Chance', operation: 'add', gain: 3 } },
        {
          effect: {
            stat: 'Golden Ore Multiplier',
            operation: 'multiply',
            group: 'Construct',
            gain: 0.25,
          },
        },
        { effect: { stat: 'Rainbow Floor Chance', operation: 'add', gain: 1 } },
      ],
      gilded: [
        { effect: { stat: 'Golden Ore Chance', operation: 'add', gain: 5 } },
        {
          effect: {
            stat: 'Golden Ore Multiplier',
            operation: 'multiply',
            group: 'Construct',
            gain: 0.35,
          },
        },
        { effect: { stat: 'Rainbow Floor Chance', operation: 'add', gain: 2 } },
      ],
      platinized: [
        { effect: { stat: 'Golden Ore Chance', operation: 'add', gain: 8 } },
        {
          effect: {
            stat: 'Golden Ore Multiplier',
            operation: 'multiply',
            group: 'Construct',
            gain: 0.55,
          },
        },
        { effect: { stat: 'Rainbow Floor Chance', operation: 'add', gain: 4 } },
      ],
    },
  },
  {
    id: 'statue_of_ignition',
    number: 13,
    world: 3,
    exportKey: 'statue_3_set2',
    name: 'Statue of Ignition',
    designer: 'Julk',
    bonuses: {
      normal: [
        { effect: { stat: 'Craft 100x Chance', operation: 'add', gain: 0.5 } },
        {
          effect: { stat: 'Galactic Floor Chance', operation: 'add', gain: 2 },
        },
      ],
      gilded: [
        { effect: { stat: 'Craft 100x Chance', operation: 'add', gain: 1 } },
        {
          effect: { stat: 'Galactic Floor Chance', operation: 'add', gain: 4 },
        },
      ],
      platinized: [
        { effect: { stat: 'Craft 100x Chance', operation: 'add', gain: 2.5 } },
        {
          effect: { stat: 'Galactic Floor Chance', operation: 'add', gain: 6 },
        },
        { unlocks: 'Golden Transmuter Bomb' },
      ],
    },
  },
  {
    id: 'statue_of_warmth',
    number: 14,
    world: 3,
    exportKey: 'statue_4_set2',
    name: 'Statue of Warmth',
    designer: 'Satio',
    bonuses: {
      normal: [
        {
          effect: {
            stat: 'Star Supergiant Multiplier',
            operation: 'multiply',
            group: 'Construct',
            gain: 0.35,
          },
        },
        {
          effect: {
            stat: 'Super Star Supergiant Multiplier',
            operation: 'multiply',
            group: 'Construct',
            gain: 0.35,
          },
        },
        {
          effect: {
            stat: 'Star Supernova Multiplier',
            operation: 'add',
            gain: 2,
          },
        },
        {
          effect: {
            stat: 'Super Star Supernova Multiplier',
            operation: 'add',
            gain: 2,
          },
        },
      ],
      gilded: [
        {
          effect: {
            stat: 'Star Supergiant Multiplier',
            operation: 'multiply',
            group: 'Construct',
            gain: 0.55,
          },
        },
        {
          effect: {
            stat: 'Super Star Supergiant Multiplier',
            operation: 'multiply',
            group: 'Construct',
            gain: 0.55,
          },
        },
        {
          effect: {
            stat: 'Star Supernova Multiplier',
            operation: 'add',
            gain: 3,
          },
        },
        {
          effect: {
            stat: 'Super Star Supernova Multiplier',
            operation: 'add',
            gain: 3,
          },
        },
      ],
      platinized: [
        {
          effect: {
            stat: 'Star Supergiant Multiplier',
            operation: 'multiply',
            group: 'Construct',
            gain: 0.85,
          },
        },
        {
          effect: {
            stat: 'Super Star Supergiant Multiplier',
            operation: 'multiply',
            group: 'Construct',
            gain: 0.85,
          },
        },
        {
          effect: {
            stat: 'Star Supernova Multiplier',
            operation: 'add',
            gain: 5,
          },
        },
        {
          effect: {
            stat: 'Super Star Supernova Multiplier',
            operation: 'add',
            gain: 5,
          },
        },
        {
          effect: { stat: 'Midas Drone Grade Cap', operation: 'add', gain: 25 },
        },
      ],
    },
  },
  {
    id: 'statue_of_feline',
    number: 15,
    world: 3,
    exportKey: 'statue_5_set2',
    name: 'Statue of Feline',
    designer: 'Iseburge',
    bonuses: {
      normal: [
        {
          effect: {
            stat: 'Pet Level Up Chance Multiplier',
            operation: 'multiply',
            group: 'Construct',
            gain: 0.1,
          },
        },
        { effect: { stat: 'Pet Level Cap', operation: 'add', gain: 1 } },
      ],
      gilded: [
        {
          effect: {
            stat: 'Pet Level Up Chance Multiplier',
            operation: 'multiply',
            group: 'Construct',
            gain: 0.15,
          },
        },
        { effect: { stat: 'Pet Level Cap', operation: 'add', gain: 2 } },
      ],
      platinized: [
        {
          effect: {
            stat: 'Pet Level Up Chance Multiplier',
            operation: 'multiply',
            group: 'Construct',
            gain: 0.25,
          },
        },
        { effect: { stat: 'Pet Level Cap', operation: 'add', gain: 3 } },
        { effect: { stat: 'Nagini Level Cap', operation: 'add', gain: 5 } },
      ],
    },
  },
  {
    id: 'statue_of_affluence',
    number: 16,
    world: 3,
    exportKey: 'statue_6_set2',
    name: 'Statue of Affluence',
    designer: 'Kohanu',
    bonuses: {
      normal: [
        {
          effect: {
            stat: 'Contract Triple Points Chance',
            operation: 'add',
            gain: 10,
          },
        },
        {
          effect: {
            stat: 'Contract 10x Points Chance',
            operation: 'add',
            gain: 1,
          },
        },
        {
          effect: { stat: 'Contract Cap Increase', operation: 'add', gain: 1 },
        },
      ],
      gilded: [
        {
          effect: {
            stat: 'Contract Triple Points Chance',
            operation: 'add',
            gain: 15,
          },
        },
        {
          effect: {
            stat: 'Contract 10x Points Chance',
            operation: 'add',
            gain: 2,
          },
        },
        {
          effect: { stat: 'Contract Cap Increase', operation: 'add', gain: 2 },
        },
      ],
      platinized: [
        {
          effect: {
            stat: 'Contract Triple Points Chance',
            operation: 'add',
            gain: 25,
          },
        },
        {
          effect: {
            stat: 'Contract 10x Points Chance',
            operation: 'add',
            gain: 4,
          },
        },
        {
          effect: { stat: 'Contract Cap Increase', operation: 'add', gain: 3 },
        },
      ],
    },
  },
  {
    id: 'statue_of_eastwood',
    number: 17,
    world: 3,
    exportKey: 'statue_7_set2',
    name: 'Statue of Eastwood',
    designer: 'MLNW',
    bonuses: {
      normal: [
        { effect: { stat: 'Lootbug Bank Cap', operation: 'add', gain: 2 } },
        { effect: { stat: 'Freebie Bank Cap', operation: 'add', gain: 2 } },
        {
          effect: {
            stat: 'Freebie Cooldown Seconds',
            operation: 'add',
            gain: -30,
          },
        },
      ],
      gilded: [
        { effect: { stat: 'Lootbug Bank Cap', operation: 'add', gain: 4 } },
        { effect: { stat: 'Freebie Bank Cap', operation: 'add', gain: 4 } },
        {
          effect: {
            stat: 'Freebie Cooldown Seconds',
            operation: 'add',
            gain: -45,
          },
        },
        { effect: { stat: 'Experience Gain', operation: 'multiply', gain: 9 } },
      ],
      platinized: [
        { effect: { stat: 'Lootbug Bank Cap', operation: 'add', gain: 8 } },
        { effect: { stat: 'Freebie Bank Cap', operation: 'add', gain: 8 } },
        {
          effect: {
            stat: 'Freebie Cooldown Seconds',
            operation: 'add',
            gain: -60,
          },
        },
        {
          effect: { stat: 'Experience Gain', operation: 'multiply', gain: 99 },
        },
      ],
    },
  },
  {
    id: 'statue_of_soprano',
    number: 18,
    world: 3,
    exportKey: 'statue_8_set2',
    name: 'Statue of Soprano',
    designer: 'Praed',
    bonuses: {
      normal: [
        {
          effect: {
            stat: 'All Floor Multipliers',
            operation: 'multiply',
            group: 'Construct',
            gain: 0.15,
          },
        },
        {
          effect: { stat: 'Freebie Gift Chance', operation: 'add', gain: 0.5 },
        },
        {
          effect: {
            stat: '100x Freebie Gifts Chance',
            operation: 'add',
            gain: 0.002,
          },
        },
      ],
      gilded: [
        {
          effect: {
            stat: 'All Floor Multipliers',
            operation: 'multiply',
            group: 'Construct',
            gain: 0.25,
          },
        },
        {
          effect: { stat: 'Freebie Gift Chance', operation: 'add', gain: 0.75 },
        },
        {
          effect: {
            stat: '100x Freebie Gifts Chance',
            operation: 'add',
            gain: 0.002857142857142857,
          },
        },
      ],
      platinized: [
        {
          effect: {
            stat: 'All Floor Multipliers',
            operation: 'multiply',
            group: 'Construct',
            gain: 0.4,
          },
        },
        { effect: { stat: 'Freebie Gift Chance', operation: 'add', gain: 1 } },
        {
          effect: {
            stat: '100x Freebie Gifts Chance',
            operation: 'add',
            gain: 0.004,
          },
        },
      ],
    },
  },
  {
    id: 'statue_of_comfort',
    number: 19,
    world: 4,
    exportKey: 'statue_0_set3',
    name: 'Statue of Comfort',
    designer: 'Lute',
    bonuses: {
      normal: [
        {
          effect: { stat: 'Pickaxe Damage', operation: 'multiply', gain: 0.5 },
          per: 'W4 Statue',
        },
        {
          effect: { stat: 'Bomb Damage', operation: 'multiply', gain: 0.5 },
          per: 'W4 Statue',
        },
        {
          effect: {
            stat: 'All Floor Multipliers',
            operation: 'multiply',
            group: 'Construct',
            gain: 0.01,
          },
          per: 'Skin Owned',
        },
        { effect: { stat: 'Scorpio Cap', operation: 'add', gain: 20 } },
        { effect: { stat: 'Capricorn Cap', operation: 'add', gain: 20 } },
      ],
      gilded: [
        {
          effect: { stat: 'Prismatic Floor Chance', operation: 'add', gain: 1 },
          per: 'W4 Gilded Statue',
        },
        {
          effect: { stat: 'Pickaxe Damage', operation: 'multiply', gain: 0.65 },
          per: 'W4 Statue',
        },
        {
          effect: { stat: 'Bomb Damage', operation: 'multiply', gain: 0.65 },
          per: 'W4 Statue',
        },
        {
          effect: {
            stat: 'All Floor Multipliers',
            operation: 'multiply',
            group: 'Construct',
            gain: 0.0115,
          },
          per: 'Skin Owned',
        },
        { effect: { stat: 'Scorpio Cap', operation: 'add', gain: 30 } },
        { effect: { stat: 'Capricorn Cap', operation: 'add', gain: 30 } },
      ],
    },
  },
  {
    id: 'statue_of_timekeeping',
    number: 20,
    world: 4,
    exportKey: 'statue_1_set3',
    name: 'Statue of Timekeeping',
    designer: 'Karma',
    bonuses: {
      normal: [
        {
          effect: { stat: 'Star Radiant Chance', operation: 'add', gain: 0.25 },
          per: 'W4 Statue',
        },
        {
          effect: {
            stat: 'Star Radiant Multiplier',
            operation: 'multiply',
            group: 'Construct',
            gain: 0.2,
          },
        },
        {
          effect: {
            stat: 'Super Star Radiant Multiplier',
            operation: 'multiply',
            group: 'Construct',
            gain: 0.2,
          },
        },
        { effect: { stat: 'Hercules Cap', operation: 'add', gain: 20 } },
      ],
      gilded: [
        {
          effect: { stat: 'Eridanus Star Cap', operation: 'add', gain: 2 },
          per: 'W4 Gilded Statue',
        },
        {
          effect: { stat: 'Star Radiant Chance', operation: 'add', gain: 0.3 },
          per: 'W4 Statue',
        },
        {
          effect: {
            stat: 'Star Radiant Multiplier',
            operation: 'multiply',
            group: 'Construct',
            gain: 0.3,
          },
        },
        {
          effect: {
            stat: 'Super Star Radiant Multiplier',
            operation: 'multiply',
            group: 'Construct',
            gain: 0.3,
          },
        },
        { effect: { stat: 'Hercules Cap', operation: 'add', gain: 30 } },
      ],
    },
  },
  {
    id: 'statue_of_combat',
    number: 21,
    world: 4,
    exportKey: 'statue_2_set3',
    name: 'Statue of Combat',
    designer: 'Sans',
    bonuses: {
      normal: [
        {
          effect: { stat: 'Stonks Chance', operation: 'add', gain: 0.01 },
          per: 'W4 Statue',
        },
        {
          effect: {
            stat: 'All Stonks Multiplier',
            operation: 'multiply',
            group: 'Construct',
            gain: 0.1,
          },
        },
        { effect: { stat: 'Ultra Stonks Chance', operation: 'add', gain: 2 } },
      ],
      gilded: [
        {
          effect: {
            stat: 'All Star Multiplier',
            operation: 'multiply',
            group: 'Construct',
            gain: 0.03,
          },
          per: 'W4 Gilded Statue',
        },
        {
          effect: { stat: 'Stonks Chance', operation: 'add', gain: 0.012 },
          per: 'W4 Statue',
        },
        {
          effect: {
            stat: 'All Stonks Multiplier',
            operation: 'multiply',
            group: 'Construct',
            gain: 0.15,
          },
        },
        { effect: { stat: 'Ultra Stonks Chance', operation: 'add', gain: 3 } },
      ],
    },
  },
  {
    id: 'statue_of_nature',
    number: 22,
    world: 4,
    exportKey: 'statue_3_set3',
    name: 'Statue of Nature',
    designer: 'Fanq',
    bonuses: {
      normal: [
        {
          effect: { stat: 'Gem Bomb Gem Chance', operation: 'add', gain: 0.04 },
          per: 'W4 Statue',
        },
        { effect: { stat: 'Rainbow Vein Chance', operation: 'add', gain: 10 } },
        { effect: { stat: 'Workshop Upgrade Cap', operation: 'add', gain: 4 } },
      ],
      gilded: [
        {
          effect: {
            stat: 'Essence Super Shiny Chance',
            operation: 'add',
            gain: 1,
          },
          per: 'W4 Gilded Statue',
        },
        {
          effect: { stat: 'Gem Bomb Gem Chance', operation: 'add', gain: 0.05 },
          per: 'W4 Statue',
        },
        { effect: { stat: 'Rainbow Vein Chance', operation: 'add', gain: 15 } },
        { effect: { stat: 'Workshop Upgrade Cap', operation: 'add', gain: 4 } },
      ],
    },
  },
  {
    id: 'statue_of_semblance',
    number: 23,
    world: 4,
    exportKey: 'statue_4_set3',
    name: 'Statue of Semblance',
    designer: 'Vak',
    bonuses: {
      normal: [
        {
          effect: {
            stat: 'Rainbow Void Portal Chance',
            operation: 'add',
            gain: 0.5,
          },
          per: 'W4 Statue',
        },
        {
          effect: { stat: 'Void Drone Grade Cap', operation: 'add', gain: 20 },
        },
        {
          effect: { stat: 'Prism Drone Grade Cap', operation: 'add', gain: 5 },
        },
      ],
      gilded: [
        {
          effect: {
            stat: 'Minotaur Drone Grade Cap',
            operation: 'add',
            gain: 1,
          },
          per: 'W4 Gilded Statue',
        },
        {
          effect: {
            stat: 'Rainbow Void Portal Chance',
            operation: 'add',
            gain: 0.6,
          },
          per: 'W4 Statue',
        },
        {
          effect: { stat: 'Void Drone Grade Cap', operation: 'add', gain: 30 },
        },
        {
          effect: { stat: 'Prism Drone Grade Cap', operation: 'add', gain: 10 },
        },
      ],
    },
  },
  {
    id: 'statue_of_crochet',
    number: 24,
    world: 4,
    exportKey: 'statue_5_set3',
    name: 'Statue of Crochet',
    designer: 'Kripp',
    bonuses: {
      normal: [
        {
          effect: { stat: 'Golden Ore Chance', operation: 'add', gain: 3 },
          per: 'W4 Statue',
        },
        {
          effect: { stat: 'Galactic Floor Chance', operation: 'add', gain: 5 },
        },
        {
          effect: { stat: 'Prismatic Floor Chance', operation: 'add', gain: 3 },
        },
      ],
      gilded: [
        {
          effect: {
            stat: 'Galactic Void Portal Chance',
            operation: 'add',
            gain: 1,
          },
          per: 'W4 Gilded Statue',
        },
        {
          effect: { stat: 'Golden Ore Chance', operation: 'add', gain: 4 },
          per: 'W4 Statue',
        },
        {
          effect: { stat: 'Galactic Floor Chance', operation: 'add', gain: 8 },
        },
        {
          effect: { stat: 'Prismatic Floor Chance', operation: 'add', gain: 5 },
        },
      ],
    },
  },
  {
    id: 'statue_of_antagonism',
    number: 25,
    world: 4,
    exportKey: 'statue_6_set3',
    name: 'Statue of Antagonism',
    designer: 'Loop',
    bonuses: {
      normal: [
        {
          effect: {
            stat: 'Frogger Drone Grade Cap',
            operation: 'add',
            gain: 1,
          },
          per: 'W4 Statue',
        },
        {
          effect: {
            stat: 'Lootfrog Golden Chance',
            operation: 'add',
            gain: 0.25,
          },
          per: 'W4 Statue',
        },
        {
          effect: {
            stat: 'Lootfrog Golden Multiplier',
            operation: 'multiply',
            group: 'Construct',
            gain: 0.05,
          },
          per: 'W4 Statue',
        },
      ],
      gilded: [
        {
          effect: {
            stat: 'All Floor Multipliers',
            operation: 'multiply',
            group: 'Construct',
            gain: 0.03,
          },
          per: 'W4 Gilded Statue',
        },
        {
          effect: {
            stat: 'Frogger Drone Grade Cap',
            operation: 'add',
            gain: 2,
          },
          per: 'W4 Statue',
        },
        {
          effect: {
            stat: 'Lootfrog Golden Chance',
            operation: 'add',
            gain: 0.35,
          },
          per: 'W4 Statue',
        },
        {
          effect: {
            stat: 'Lootfrog Golden Multiplier',
            operation: 'multiply',
            group: 'Construct',
            gain: 0.06,
          },
          per: 'W4 Statue',
        },
      ],
    },
  },
  {
    id: 'statue_of_fallacy',
    number: 26,
    world: 4,
    exportKey: 'statue_7_set3',
    name: 'Statue of Fallacy',
    designer: 'Berty',
    bonuses: {
      normal: [
        {
          effect: {
            stat: 'Prismatic Floor Multiplier',
            operation: 'multiply',
            group: 'Construct',
            gain: 0.1,
          },
          per: 'W4 Statue',
        },
        {
          effect: { stat: 'Freebie Gems Bonus', operation: 'add', gain: 3 },
          per: 'W4 Statue',
        },
        {
          effect: {
            stat: 'Veinseeker Drone Grade Cap',
            operation: 'add',
            gain: 5,
          },
          per: 'W4 Statue',
        },
      ],
      gilded: [
        {
          effect: { stat: 'Star Radiant Chance', operation: 'add', gain: 1 },
          per: 'W4 Gilded Statue',
        },
        {
          effect: {
            stat: 'Prismatic Floor Multiplier',
            operation: 'multiply',
            group: 'Construct',
            gain: 0.12,
          },
          per: 'W4 Statue',
        },
        {
          effect: { stat: 'Freebie Gems Bonus', operation: 'add', gain: 5 },
          per: 'W4 Statue',
        },
        {
          effect: {
            stat: 'Veinseeker Drone Grade Cap',
            operation: 'add',
            gain: 6,
          },
          per: 'W4 Statue',
        },
      ],
    },
  },
  {
    id: 'statue_of_rodentia',
    number: 27,
    world: 4,
    exportKey: 'statue_8_set3',
    name: 'Statue of Rodentia',
    designer: 'Kromak',
    bonuses: {
      normal: [
        {
          effect: {
            stat: 'Pickaxe Damage',
            operation: 'multiply',
            group: 'Construct',
            gain: 0.6,
          },
          per: 'W4 Statue',
        },
        {
          effect: { stat: 'Chain Drone Grade Cap', operation: 'add', gain: 10 },
          per: 'W4 Statue',
        },
        {
          effect: {
            stat: 'Super Star Radiant Chance',
            operation: 'add',
            gain: 1,
          },
          per: 'W4 Statue',
        },
      ],
      gilded: [
        {
          effect: {
            stat: 'Infernal Card Multiplier',
            operation: 'multiply',
            group: 'Construct',
            gain: 0.01,
          },
          per: 'W4 Gilded Statue',
        },
        {
          effect: {
            stat: 'Pickaxe Damage',
            operation: 'multiply',
            group: 'Construct',
            gain: 0.8,
          },
          per: 'W4 Statue',
        },
        {
          effect: { stat: 'Chain Drone Grade Cap', operation: 'add', gain: 12 },
          per: 'W4 Statue',
        },
        {
          effect: {
            stat: 'Super Star Radiant Chance',
            operation: 'add',
            gain: 1.2,
          },
          per: 'W4 Statue',
        },
      ],
    },
  },
] as const satisfies readonly Statue[];

/**
 * Cost of the `number`-th statue built, gilded or platinized in a world (the statue itself is
 * random). Amounts as the wiki shows them (3–4 digits).
 */
export const statueCosts = [
  {
    world: 1,
    state: 'normal',
    number: 1,
    costs: [
      { resource: 'Stone Vein', amount: 500 },
      { resource: 'Runite Bar', amount: 10000000 },
      { resource: 'Gems', amount: 300 },
    ],
  },
  {
    world: 1,
    state: 'normal',
    number: 2,
    costs: [
      { resource: 'Magma Vein', amount: 650 },
      { resource: 'Topaz Bar', amount: 14500000 },
      { resource: 'Gems', amount: 400 },
    ],
  },
  {
    world: 1,
    state: 'normal',
    number: 3,
    costs: [
      { resource: 'Virtual Vein', amount: 845 },
      { resource: 'VR-ERROR Bar', amount: 21030000 },
      { resource: 'Gems', amount: 500 },
    ],
  },
  {
    world: 1,
    state: 'normal',
    number: 4,
    costs: [
      { resource: 'Space Vein', amount: 1100 },
      { resource: 'Singularity Bar', amount: 30490000 },
      { resource: 'Gems', amount: 600 },
    ],
  },
  {
    world: 1,
    state: 'normal',
    number: 5,
    costs: [
      { resource: 'Cloud Vein', amount: 1430 },
      { resource: 'Elysium Bar', amount: 44210000 },
      { resource: 'Gems', amount: 700 },
    ],
  },
  {
    world: 1,
    state: 'normal',
    number: 6,
    costs: [
      { resource: 'Atomic Vein', amount: 1850 },
      { resource: 'Cranium Bar', amount: 64100000 },
      { resource: 'Gems', amount: 800 },
    ],
  },
  {
    world: 1,
    state: 'normal',
    number: 7,
    costs: [
      { resource: 'Stone Vein', amount: 2410 },
      { resource: 'Mithril Bar', amount: 92940000 },
      { resource: 'Gems', amount: 900 },
    ],
  },
  {
    world: 1,
    state: 'normal',
    number: 8,
    costs: [
      { resource: 'Virtual Vein', amount: 3130 },
      { resource: 'VR-Amethyst Bar', amount: 134760000 },
      { resource: 'Gems', amount: 1000 },
    ],
  },
  {
    world: 1,
    state: 'normal',
    number: 9,
    costs: [
      { resource: 'Atomic Vein', amount: 4070 },
      { resource: 'Beepboopium Bar', amount: 195410000 },
      { resource: 'Gems', amount: 1100 },
    ],
  },
  {
    world: 1,
    state: 'gilded',
    number: 1,
    costs: [
      { resource: 'Stone Vein', amount: 5300 },
      { resource: 'Adamant Bar', amount: 283340000 },
      { resource: 'Gems', amount: 1200 },
    ],
  },
  {
    world: 1,
    state: 'gilded',
    number: 2,
    costs: [
      { resource: 'Magma Vein', amount: 6880 },
      { resource: 'Obsidian Bar', amount: 410850000 },
      { resource: 'Gems', amount: 1300 },
    ],
  },
  {
    world: 1,
    state: 'gilded',
    number: 3,
    costs: [
      { resource: 'Virtual Vein', amount: 8960 },
      { resource: 'VR-Demonite Bar', amount: 595730000 },
      { resource: 'Gems', amount: 1400 },
    ],
  },
  {
    world: 1,
    state: 'gilded',
    number: 4,
    costs: [
      { resource: 'Space Vein', amount: 11630 },
      { resource: 'Meteorite Bar', amount: 863810000 },
      { resource: 'Gems', amount: 1500 },
    ],
  },
  {
    world: 1,
    state: 'gilded',
    number: 5,
    costs: [
      { resource: 'Cloud Vein', amount: 15120 },
      { resource: 'Angelite Bar', amount: 1250000000 },
      { resource: 'Gems', amount: 1600 },
    ],
  },
  {
    world: 1,
    state: 'gilded',
    number: 6,
    costs: [
      { resource: 'Atomic Vein', amount: 19660 },
      { resource: 'Radion-73 Bar', amount: 1820000000 },
      { resource: 'Gems', amount: 1700 },
    ],
  },
  {
    world: 1,
    state: 'gilded',
    number: 7,
    costs: [
      { resource: 'Stone Vein', amount: 25550 },
      { resource: 'Copper Bar', amount: 2630000000 },
      { resource: 'Gems', amount: 1800 },
    ],
  },
  {
    world: 1,
    state: 'gilded',
    number: 8,
    costs: [
      { resource: 'Virtual Vein', amount: 33220 },
      { resource: 'VR-Tin Bar', amount: 3820000000 },
      { resource: 'Gems', amount: 1900 },
    ],
  },
  {
    world: 1,
    state: 'gilded',
    number: 9,
    costs: [
      { resource: 'Atomic Vein', amount: 43190 },
      { resource: 'Enemite Bar', amount: 5540000000 },
      { resource: 'Gems', amount: 2000 },
    ],
  },
  {
    world: 1,
    state: 'platinized',
    number: 1,
    costs: [
      { resource: 'Stone Vein', amount: 100000 },
      { resource: 'Tin Bar', amount: 18000000000000 },
      { resource: 'Copper Bar', amount: 10800000000000 },
      { resource: 'Mithril Bar', amount: 7200000000000 },
      { resource: 'Adamant Bar', amount: 6300000000000 },
      { resource: 'Gems', amount: 2500 },
    ],
  },
  {
    world: 1,
    state: 'platinized',
    number: 2,
    costs: [
      { resource: 'Magma Vein', amount: 150000 },
      { resource: 'Amethyst Bar', amount: 7800000000000 },
      { resource: 'Topaz Bar', amount: 6170000000000 },
      { resource: 'Obsidian Bar', amount: 5650000000000 },
      { resource: 'Demonite Bar', amount: 4500000000000 },
      { resource: 'Gems', amount: 2750 },
    ],
  },
  {
    world: 1,
    state: 'platinized',
    number: 3,
    costs: [
      { resource: 'Virtual Vein', amount: 200000 },
      { resource: 'VR-Tin Bar', amount: 6800000000000 },
      { resource: 'VR-Amethyst Bar', amount: 5760000000000 },
      { resource: 'VR-Demonite Bar', amount: 4910000000000 },
      { resource: 'VR-ERROR Bar', amount: 3860000000000 },
      { resource: 'Gems', amount: 3000 },
    ],
  },
  {
    world: 1,
    state: 'platinized',
    number: 4,
    costs: [
      { resource: 'Space Vein', amount: 250000 },
      { resource: 'Lunarium Bar', amount: 8220000000000 },
      { resource: 'Earth-C-137 Bar', amount: 6970000000000 },
      { resource: 'Meteorite Bar', amount: 6000000000000 },
      { resource: 'Singularity Bar', amount: 5220000000000 },
      { resource: 'Gems', amount: 3250 },
    ],
  },
  {
    world: 1,
    state: 'platinized',
    number: 5,
    costs: [
      { resource: 'Cloud Vein', amount: 325000 },
      { resource: 'Halium Bar', amount: 6360000000000 },
      { resource: 'Blasphemite Bar', amount: 5470000000000 },
      { resource: 'Angelite Bar', amount: 4920000000000 },
      { resource: 'Elysium Bar', amount: 4460000000000 },
      { resource: 'Gems', amount: 3500 },
    ],
  },
  {
    world: 1,
    state: 'platinized',
    number: 6,
    costs: [
      { resource: 'Atomic Vein', amount: 400000 },
      { resource: 'Enemite Bar', amount: 4900000000000 },
      { resource: 'Beepboopium Bar', amount: 4090000000000 },
      { resource: 'Radion-73 Bar', amount: 3500000000000 },
      { resource: 'Cranium Bar', amount: 3020000000000 },
      { resource: 'Gems', amount: 3750 },
    ],
  },
  {
    world: 1,
    state: 'platinized',
    number: 7,
    costs: [
      { resource: 'Deepsea Vein', amount: 500000 },
      { resource: 'Lapis Bar', amount: 3600000000000 },
      { resource: 'Quartz Bar', amount: 3190000000000 },
      { resource: 'Glacialite Bar', amount: 2850000000000 },
      { resource: 'Twinklestone Bar', amount: 2580000000000 },
      { resource: 'Gems', amount: 4000 },
    ],
  },
  {
    world: 1,
    state: 'platinized',
    number: 8,
    costs: [
      { resource: 'Beach Vein', amount: 650000 },
      { resource: 'Sandcasium Bar', amount: 3180000000000 },
      { resource: 'Clamite Bar', amount: 2920000000000 },
      { resource: 'Thunderstone Bar', amount: 2660000000000 },
      { resource: 'Crabrock Bar', amount: 2480000000000 },
      { resource: 'Gems', amount: 4250 },
    ],
  },
  {
    world: 1,
    state: 'platinized',
    number: 9,
    costs: [
      { resource: 'Valley Vein', amount: 850000 },
      { resource: 'Tin Bar', amount: 10000000000000000 },
      { resource: 'Frostbite Bar', amount: 3470000000000 },
      { resource: 'Icebloom Bar', amount: 3330000000000 },
      { resource: 'Pinguinus Bar', amount: 3080000000000 },
      { resource: 'Gems', amount: 4500 },
    ],
  },
  {
    world: 3,
    state: 'normal',
    number: 1,
    costs: [
      { resource: 'Infernite Bar', amount: 95000000000000 },
      { resource: 'Blood-Onyx Bar', amount: 65000000000000 },
      { resource: 'Omeletite Bar', amount: 25000000000000 },
      { resource: 'Resinite Bar', amount: 10000000000000 },
      { resource: 'Jurassic Vein', amount: 5500000 },
      { resource: 'Gems', amount: 4000 },
    ],
  },
  {
    world: 3,
    state: 'normal',
    number: 2,
    costs: [
      { resource: 'Omeletite Bar', amount: 125000000000000 },
      { resource: 'Resinite Bar', amount: 100000000000000 },
      { resource: 'Impactium Bar', amount: 85000000000000 },
      { resource: 'Tricerastone Bar', amount: 65000000000000 },
      { resource: 'Jurassic Vein', amount: 20000000 },
      { resource: 'Gems', amount: 4500 },
    ],
  },
  {
    world: 3,
    state: 'normal',
    number: 3,
    costs: [
      { resource: 'Crabrock Bar', amount: 200000000000000 },
      { resource: 'Pinguinus Bar', amount: 175000000000000 },
      { resource: 'Duelysium Bar', amount: 180000000000000 },
      { resource: 'Arcusite Bar', amount: 150000000000000 },
      { resource: 'Jurassic Vein', amount: 35000000 },
      { resource: 'Gems', amount: 5000 },
    ],
  },
  {
    world: 3,
    state: 'normal',
    number: 4,
    costs: [
      { resource: 'Impactium Bar', amount: 375000000000000 },
      { resource: 'Tricerastone Bar', amount: 275000000000000 },
      { resource: 'Phalanxite Bar', amount: 250000000000000 },
      { resource: 'Guardium Bar', amount: 225000000000000 },
      { resource: 'Roman Vein', amount: 50000000 },
      { resource: 'Gems', amount: 5500 },
    ],
  },
  {
    world: 3,
    state: 'normal',
    number: 5,
    costs: [
      { resource: 'Duelysium Bar', amount: 700000000000000 },
      { resource: 'Phalanxite Bar', amount: 550000000000000 },
      { resource: 'Cognite Bar', amount: 400000000000000 },
      { resource: 'Telophite Bar', amount: 350000000000000 },
      { resource: 'Roman Vein', amount: 75000000 },
      { resource: 'Gems', amount: 6000 },
    ],
  },
  {
    world: 3,
    state: 'normal',
    number: 6,
    costs: [
      { resource: 'Resinite Bar', amount: 950000000000000 },
      { resource: 'Tricerastone Bar', amount: 875000000000000 },
      { resource: 'Steamstone Bar', amount: 750000000000000 },
      { resource: 'Equinine Bar', amount: 650000000000000 },
      { resource: 'Roman Vein', amount: 125000000 },
      { resource: 'Gems', amount: 6500 },
    ],
  },
  {
    world: 3,
    state: 'normal',
    number: 7,
    costs: [
      { resource: 'Infernite Bar', amount: 1250000000000000 },
      { resource: 'Omeletite Bar', amount: 1150000000000000 },
      { resource: 'Duelysium Bar', amount: 950000000000000 },
      { resource: 'Cognite Bar', amount: 875000000000000 },
      { resource: 'Industrial Vein', amount: 185000000 },
      { resource: 'Gems', amount: 7000 },
    ],
  },
  {
    world: 3,
    state: 'normal',
    number: 8,
    costs: [
      { resource: 'Blood-Onyx Bar', amount: 1850000000000000 },
      { resource: 'Impactium Bar', amount: 1550000000000000 },
      { resource: 'Guardium Bar', amount: 1350000000000000 },
      { resource: 'Equinine Bar', amount: 975000000000000 },
      { resource: 'Industrial Vein', amount: 245000000 },
      { resource: 'Gems', amount: 7500 },
    ],
  },
  {
    world: 3,
    state: 'normal',
    number: 9,
    costs: [
      { resource: 'Cognite Bar', amount: 3330000000000000 },
      { resource: 'Telophite Bar', amount: 3330000000000000 },
      { resource: 'Steamstone Bar', amount: 3330000000000000 },
      { resource: 'Equinine Bar', amount: 3330000000000000 },
      { resource: 'Industrial Vein', amount: 666000000 },
      { resource: 'Gems', amount: 8000 },
    ],
  },
  {
    world: 3,
    state: 'gilded',
    number: 1,
    costs: [
      { resource: 'Dynamite Bar', amount: 129950000000000000 },
      { resource: 'Genevium Bar', amount: 129950000000000000 },
      { resource: 'Manhattite Bar', amount: 129950000000000000 },
      { resource: 'Rationium Bar', amount: 129950000000000000 },
      { resource: 'Warfront Vein', amount: 500000000 },
      { resource: 'Gems', amount: 10000 },
    ],
  },
  {
    world: 3,
    state: 'gilded',
    number: 2,
    costs: [
      { resource: 'Vaporium Bar', amount: 825500000000000000 },
      { resource: 'Palmite Bar', amount: 825500000000000000 },
      { resource: 'Duelysium Bar', amount: 825500000000000000 },
      { resource: 'Arcusite Bar', amount: 825500000000000000 },
      { resource: 'Warfront Vein', amount: 750000000 },
      { resource: 'Gems', amount: 12500 },
    ],
  },
  {
    world: 3,
    state: 'gilded',
    number: 3,
    costs: [
      { resource: 'Infernite Bar', amount: 8750000000000000000 },
      { resource: 'Cyrogem Bar', amount: 8750000000000000000 },
      { resource: 'Genevium Bar', amount: 8750000000000000000 },
      { resource: 'Rationium Bar', amount: 8750000000000000000 },
      { resource: 'Warfront Vein', amount: 1100000000 },
      { resource: 'Gems', amount: 15000 },
    ],
  },
  {
    world: 3,
    state: 'gilded',
    number: 4,
    costs: [
      { resource: 'Tricerastone Bar', amount: 50800000000000000000 },
      { resource: 'Guardium Bar', amount: 45750000000000000000 },
      { resource: 'Vaporium Bar', amount: 40700000000000000000 },
      { resource: 'Ransomite Bar', amount: 35650000000000000000 },
      { resource: 'Neon Vein', amount: 1450000000 },
      { resource: 'Gems', amount: 17500 },
    ],
  },
  {
    world: 3,
    state: 'gilded',
    number: 5,
    costs: [
      { resource: 'Equinine Bar', amount: 220400000000000000000 },
      { resource: 'Rationium Bar', amount: 180300000000000000000 },
      { resource: 'Vaporium Bar', amount: 160200000000000000000 },
      { resource: 'Palmite Bar', amount: 140100000000000000000 },
      { resource: 'Volcano Vein', amount: 2050000000 },
      { resource: 'Gems', amount: 20000 },
    ],
  },
  {
    world: 3,
    state: 'gilded',
    number: 6,
    costs: [
      { resource: 'Phalanxite Bar', amount: 645900000000000000000 },
      { resource: 'Steamstone Bar', amount: 585650000000000000000 },
      { resource: 'Manhattite Bar', amount: 465400000000000000000 },
      { resource: 'Ransomite Bar', amount: 385250000000000000000 },
      { resource: 'Roman Vein', amount: 2350000000 },
      { resource: 'Gems', amount: 22500 },
    ],
  },
  {
    world: 3,
    state: 'gilded',
    number: 7,
    costs: [
      { resource: 'Cognite Bar', amount: 1.65e21 },
      { resource: 'Steamstone Bar', amount: 1.59e21 },
      { resource: 'Genevium Bar', amount: 1.47e21 },
      { resource: 'Palmite Bar', amount: 1.39e21 },
      { resource: 'Industrial Vein', amount: 3350000000 },
      { resource: 'Gems', amount: 25000 },
    ],
  },
  {
    world: 3,
    state: 'gilded',
    number: 8,
    costs: [
      { resource: 'Dynamite Bar', amount: 3.65e21 },
      { resource: 'Genevium Bar', amount: 3.29e21 },
      { resource: 'Manhattite Bar', amount: 2.87e21 },
      { resource: 'Rationium Bar', amount: 2.55e21 },
      { resource: 'Warfront Vein', amount: 4150000000 },
      { resource: 'Gems', amount: 27500 },
    ],
  },
  {
    world: 3,
    state: 'gilded',
    number: 9,
    costs: [
      { resource: 'Vaporium Bar', amount: 9.99e21 },
      { resource: 'Palmite Bar', amount: 9.99e21 },
      { resource: 'Ransomite Bar', amount: 9.99e21 },
      { resource: 'MVPD-1988 Bar', amount: 9.99e21 },
      { resource: 'Neon Vein', amount: 9990000000 },
      { resource: 'Gems', amount: 30000 },
    ],
  },
  {
    world: 3,
    state: 'platinized',
    number: 1,
    costs: [
      { resource: 'Omeletite Bar', amount: 1.4999e23 },
      { resource: 'Arcusite Bar', amount: 1.4499e23 },
      { resource: 'Steamstone Bar', amount: 1.3999e23 },
      { resource: 'Rationium Bar', amount: 1.3499e23 },
      { resource: 'Industrial Vein', amount: 24990000000 },
      { resource: 'Gems', amount: 50000 },
    ],
  },
  {
    world: 3,
    state: 'platinized',
    number: 2,
    costs: [
      { resource: 'Guardium Bar', amount: 4.3999e23 },
      { resource: 'Cognite Bar', amount: 3.8999e23 },
      { resource: 'Manhattite Bar', amount: 4.4999e23 },
      { resource: 'Palmite Bar', amount: 3.7499e23 },
      { resource: 'Warfront Vein', amount: 54990000000 },
      { resource: 'Gems', amount: 65000 },
    ],
  },
  {
    world: 3,
    state: 'platinized',
    number: 3,
    costs: [
      { resource: 'Duelysium Bar', amount: 1.21e24 },
      { resource: 'Steamstone Bar', amount: 1.15e24 },
      { resource: 'Rationium Bar', amount: 1.09e24 },
      { resource: 'Vaporium Bar', amount: 1.04e24 },
      { resource: 'Neon Vein', amount: 135990000000 },
      { resource: 'Gems', amount: 80000 },
    ],
  },
  {
    world: 3,
    state: 'platinized',
    number: 4,
    costs: [
      { resource: 'Pinnaclite Bar', amount: 1.562e25 },
      { resource: 'Resinite Bar', amount: 4.52e24 },
      { resource: 'Genevium Bar', amount: 3.42e24 },
      { resource: 'Ransomite Bar', amount: 3.22e24 },
      { resource: 'Jurassic Vein', amount: 265990000000 },
      { resource: 'Gems', amount: 95000 },
    ],
  },
  {
    world: 3,
    state: 'platinized',
    number: 5,
    costs: [
      { resource: 'Carnivorian Bar', amount: 8.242e25 },
      { resource: 'Cognite Bar', amount: 1.606e25 },
      { resource: 'Dynamite Bar', amount: 1.496e25 },
      { resource: 'Vaporium Bar', amount: 1.296e25 },
      { resource: 'Industrial Vein', amount: 415960000000 },
      { resource: 'Gems', amount: 110000 },
    ],
  },
  {
    world: 3,
    state: 'platinized',
    number: 6,
    costs: [
      { resource: 'Demonite Bar', amount: 6.66e27 },
      { resource: 'VR-Demonite Bar', amount: 6.66e27 },
      { resource: 'Steamstone Bar', amount: 6.666e25 },
      { resource: 'Ransomite Bar', amount: 6.666e25 },
      { resource: 'Warfront Vein', amount: 666660000000 },
      { resource: 'Gems', amount: 125000 },
    ],
  },
  {
    world: 3,
    state: 'platinized',
    number: 7,
    costs: [
      { resource: 'Beepboopium Bar', amount: 1.337e28 },
      { resource: 'Pinguinus Bar', amount: 7.7777e26 },
      { resource: 'Macawrock Bar', amount: 5.5555e26 },
      { resource: 'Equinine Bar', amount: 1.2345e26 },
      { resource: 'Volcano Vein', amount: 777770000000 },
      { resource: 'Gems', amount: 140000 },
    ],
  },
  {
    world: 3,
    state: 'platinized',
    number: 8,
    costs: [
      { resource: 'Vaporium Bar', amount: 5.5555e26 },
      { resource: 'Palmite Bar', amount: 4.4444e26 },
      { resource: 'Ransomite Bar', amount: 3.3333e26 },
      { resource: 'MVPD-1988 Bar', amount: 2.2222e26 },
      { resource: 'Neon Vein', amount: 888880000000 },
      { resource: 'Gems', amount: 155000 },
    ],
  },
  {
    world: 3,
    state: 'platinized',
    number: 9,
    costs: [
      { resource: 'Tricerastone Bar', amount: 1.23e27 },
      { resource: 'Guardium Bar', amount: 1.23e27 },
      { resource: 'Equinine Bar', amount: 1.23e27 },
      { resource: 'Rationium Bar', amount: 1.23e27 },
      { resource: 'Neon Vein', amount: 1250000000000 },
      { resource: 'Gems', amount: 170000 },
    ],
  },
  {
    world: 4,
    state: 'normal',
    number: 1,
    costs: [
      { resource: 'Chronite Bar', amount: 9.5e28 },
      { resource: 'Hattium Bar', amount: 7.5e28 },
      { resource: 'Pishalvite Bar', amount: 5.5e28 },
      { resource: 'Sagittarius', amount: 1000000000000 },
      { resource: 'Wonderland Vein', amount: 55000000000000 },
      { resource: 'Gems', amount: 500000 },
    ],
  },
  {
    world: 4,
    state: 'normal',
    number: 2,
    costs: [
      { resource: 'Pishalvite Bar', amount: 7.55e29 },
      { resource: 'Teatimium Bar', amount: 7.25e29 },
      { resource: 'Rumium Bar', amount: 6.25e29 },
      { resource: 'Cetus', amount: 3100000000000 },
      { resource: 'Wonderland Vein', amount: 195000000000000 },
      { resource: 'Gems', amount: 750000 },
    ],
  },
  {
    world: 4,
    state: 'normal',
    number: 3,
    costs: [
      { resource: 'Rumium Bar', amount: 8.75e30 },
      { resource: 'Anchorium Bar', amount: 7.45e30 },
      { resource: 'Mateyum Bar', amount: 5.95e30 },
      { resource: 'Sagittarius', amount: 6000000000000 },
      { resource: 'Wonderland Vein', amount: 825000000000000 },
      { resource: 'Gems', amount: 1000000 },
    ],
  },
  {
    world: 4,
    state: 'normal',
    number: 4,
    costs: [
      { resource: 'Hattium Bar', amount: 3.75e32 },
      { resource: 'Anchorium Bar', amount: 2.75e32 },
      { resource: 'Hookite Bar', amount: 2.5e32 },
      { resource: 'Hercules', amount: 18000000000000 },
      { resource: 'Pirate Vein', amount: 2000000000000000 },
      { resource: 'Gems', amount: 1250000 },
    ],
  },
  {
    world: 4,
    state: 'normal',
    number: 5,
    costs: [
      { resource: 'Pishalvite Bar', amount: 2.85e33 },
      { resource: 'Rumium Bar', amount: 2.65e33 },
      { resource: 'Carpetite Bar', amount: 2.45e33 },
      { resource: 'Ophiuchus', amount: 35000000000000 },
      { resource: 'Pirate Vein', amount: 4450000000000000 },
      { resource: 'Gems', amount: 1500000 },
    ],
  },
  {
    world: 4,
    state: 'normal',
    number: 6,
    costs: [
      { resource: 'Anchorium Bar', amount: 3.22e34 },
      { resource: 'Mateyum Bar', amount: 2.87e34 },
      { resource: 'Carpetite Bar', amount: 2.49e34 },
      { resource: 'Eridanus', amount: 5000000000000 },
      { resource: 'Pirate Vein', amount: 10300000000000000 },
      { resource: 'Gems', amount: 1750000 },
    ],
  },
  {
    world: 4,
    state: 'normal',
    number: 7,
    costs: [
      { resource: 'Mateyum Bar', amount: 3.15e35 },
      { resource: 'Carpetite Bar', amount: 2.75e35 },
      { resource: 'Djinnium Bar', amount: 2.45e35 },
      { resource: 'Cetus', amount: 155000000000000 },
      { resource: 'Arabian Vein', amount: 18300000000000000 },
      { resource: 'Gems', amount: 2000000 },
    ],
  },
  {
    world: 4,
    state: 'normal',
    number: 8,
    costs: [
      { resource: 'Carpetite Bar', amount: 8.88e36 },
      { resource: 'Djinnium Bar', amount: 8.88e36 },
      { resource: 'Sinbadium Bar', amount: 8.88e36 },
      { resource: 'Draco', amount: 275000000000000 },
      { resource: 'Arabian Vein', amount: 27600000000000000 },
      { resource: 'Gems', amount: 2250000 },
    ],
  },
  {
    world: 4,
    state: 'normal',
    number: 9,
    costs: [
      { resource: 'Djinnium Bar', amount: 9.99e37 },
      { resource: 'Sinbadium Bar', amount: 9.99e37 },
      { resource: 'Turbanite Bar', amount: 9.99e37 },
      { resource: 'Eridanus', amount: 399000000000000 },
      { resource: 'Arabian Vein', amount: 35500000000000000 },
      { resource: 'Gems', amount: 2500000 },
    ],
  },
  {
    world: 4,
    state: 'gilded',
    number: 1,
    costs: [
      { resource: 'Mateyum Bar', amount: 5e43 },
      { resource: 'Sinbadium Bar', amount: 3e43 },
      { resource: 'Carriagum Bar', amount: 2e41 },
      { resource: 'Eridanus', amount: 475000000000000 },
      { resource: 'Enchanted Vein', amount: 2000000000000000000 },
      { resource: 'Gems', amount: 2000000 },
    ],
  },
  {
    world: 4,
    state: 'gilded',
    number: 2,
    costs: [
      { resource: 'Crystal-Rose Bar', amount: 3e42 },
      { resource: 'Frogstone Bar', amount: 2.5e42 },
      { resource: 'Jellystone Bar', amount: 2e42 },
      { resource: 'Lynx', amount: 800000000000000 },
      { resource: 'Enchanted Vein', amount: 20000000000000000000 },
      { resource: 'Gems', amount: 4000000 },
    ],
  },
  {
    world: 4,
    state: 'gilded',
    number: 3,
    costs: [
      { resource: 'Lollipopite Bar', amount: 2.7e43 },
      { resource: 'Mintium Bar', amount: 2.3e43 },
      { resource: 'Neopolium Bar', amount: 1.8e43 },
      { resource: 'Vulpecula', amount: 1500000000000000 },
      { resource: 'Candyland Vein', amount: 250000000000000000000 },
      { resource: 'Gems', amount: 6000000 },
    ],
  },
  {
    world: 4,
    state: 'gilded',
    number: 4,
    costs: [
      { resource: 'Carpetite Bar', amount: 7e46 },
      { resource: 'Carriagum Bar', amount: 2.1e44 },
      { resource: 'Slipperite Bar', amount: 1.8e44 },
      { resource: 'Eridanus', amount: 4000000000000000 },
      { resource: 'Candyland Vein', amount: 1.5e21 },
      { resource: 'Gems', amount: 8000000 },
    ],
  },
  {
    world: 4,
    state: 'gilded',
    number: 5,
    costs: [
      { resource: 'Crystal-Rose Bar', amount: 4e46 },
      { resource: 'Frogstone Bar', amount: 3.5e46 },
      { resource: 'Jellystone Bar', amount: 3e46 },
      { resource: 'Orion', amount: 15000000000000000 },
      { resource: 'Enchanted Vein', amount: 1e22 },
      { resource: 'Gems', amount: 10000000 },
    ],
  },
  {
    world: 4,
    state: 'gilded',
    number: 6,
    costs: [
      { resource: 'Chronite Bar', amount: 1e49 },
      { resource: 'Slipperite Bar', amount: 3e47 },
      { resource: 'Mintium Bar', amount: 2.7e47 },
      { resource: 'Lynx', amount: 25000000000000000 },
      { resource: 'Wonderland Vein', amount: 1.5e23 },
      { resource: 'Gems', amount: 12000000 },
    ],
  },
  {
    world: 4,
    state: 'gilded',
    number: 7,
    costs: [
      { resource: 'Carriagum Bar', amount: 2.5e48 },
      { resource: 'Lollipopite Bar', amount: 2.3e48 },
      { resource: 'Neopolium Bar', amount: 2.1e48 },
      { resource: 'Vulpecula', amount: 60000000000000000 },
      { resource: 'Candyland Vein', amount: 2e23 },
      { resource: 'Gems', amount: 14000000 },
    ],
  },
  {
    world: 4,
    state: 'gilded',
    number: 8,
    costs: [
      { resource: 'Frogstone Bar', amount: 4.75e50 },
      { resource: 'Jellystone Bar', amount: 4.5e50 },
      { resource: 'Crystal-Rose Bar', amount: 4.25e50 },
      { resource: 'Phoenix', amount: 150000000000000000 },
      { resource: 'Arabian Vein', amount: 1e24 },
      { resource: 'Gems', amount: 16000000 },
    ],
  },
  {
    world: 4,
    state: 'gilded',
    number: 9,
    costs: [
      { resource: 'Turbanite Bar', amount: 5e51 },
      { resource: 'Slipperite Bar', amount: 4.5e51 },
      { resource: 'Neopolium Bar', amount: 4e51 },
      { resource: 'Lynx', amount: 350000000000000000 },
      { resource: 'Enchanted Vein', amount: 3e24 },
      { resource: 'Gems', amount: 18000000 },
    ],
  },
] as const satisfies readonly StatueCost[];

/** Obelisk level that unlocks platinizing World 1 statues. */
export const platinizeUnlockObelisk = 35 as const satisfies number;
