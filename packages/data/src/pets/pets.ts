// Generated from the local wiki dump by tools/wp-c (outside the repo); edit the generator, not this file.
import { wikiSource } from '../schema/source';
import type { StatListing } from '../schema/stat-listing';
import type { Pet, PetQuest, PetSkin } from './schema';

/**
 * Values: Pets (infobox, Leveling, Pet Quest XP Requirements, Level Caps). Ids, json indices,
 * skin and quest structure: User:Painezor/Pets/Data (D10).
 */
export const petsSources = [
  wikiSource('Pets', 32896, '2.2.23'),
  wikiSource('User:Painezor/Pets/Data', 29637, null),
] as const;

/** The 16 pets in export (`json_index`) order. */
export const pets: readonly Pet[] = [
  {
    id: 'crab',
    sourceId: 'Crab',
    jsonIndex: 0,
    costGems: 1,
    unlock: {
      mode: 'AND',
      criteria: [
        { criteriaId: 'Obelisk Level', operator: '>=', criterion: 17 },
        { criteriaId: 'Total Pet Level', operator: '>=', criterion: 0 },
      ],
    },
    levelUpOdds: 5000,
    baseLevelCap: 10,
    maxLevel: 25,
    effects: [
      { stat: 'Bomb Capacity', operator: '+', value: 3, unit: '%' },
      { stat: 'Bomb Recharge Rate', operator: '+', value: 1, unit: '%' },
    ],
  },
  {
    id: 'dwarf',
    sourceId: 'Dwarf',
    jsonIndex: 1,
    costGems: 350,
    unlock: {
      mode: 'AND',
      criteria: [
        { criteriaId: 'Obelisk Level', operator: '>=', criterion: 17 },
        { criteriaId: 'Total Pet Level', operator: '>=', criterion: 1 },
      ],
    },
    levelUpOdds: 50,
    baseLevelCap: 10,
    maxLevel: 25,
    effects: [
      { stat: 'Pickaxe Damage', operator: '+', value: 20, unit: '%' },
      { stat: 'Ultra Crit Chance', operator: '+', value: 1, unit: '%' },
    ],
  },
  {
    id: 'duck',
    sourceId: 'Duck',
    jsonIndex: 2,
    costGems: 750,
    unlock: {
      mode: 'AND',
      criteria: [
        { criteriaId: 'Obelisk Level', operator: '>=', criterion: 17 },
        { criteriaId: 'Total Pet Level', operator: '>=', criterion: 5 },
      ],
    },
    levelUpOdds: 500,
    baseLevelCap: 10,
    maxLevel: 20,
    effects: [
      { stat: 'Experience Gain', operator: '+', value: 12, unit: '%' },
      { stat: 'Lootbug Spawn Rate', operator: '+', value: 2.5, unit: '%' },
    ],
  },
  {
    id: 'rabbit',
    sourceId: 'Rabbit',
    jsonIndex: 3,
    costGems: 1000,
    unlock: {
      mode: 'AND',
      criteria: [
        { criteriaId: 'Obelisk Level', operator: '>=', criterion: 17 },
        { criteriaId: 'Total Pet Level', operator: '>=', criterion: 12 },
      ],
    },
    levelUpOdds: 200,
    baseLevelCap: 10,
    maxLevel: 20,
    effects: [
      {
        stat: 'Contract Upgrade Cost Reduction',
        operator: '+',
        value: -0.03,
        unit: 'x',
      },
    ],
  },
  {
    id: 'penguin',
    sourceId: 'Penguin',
    jsonIndex: 4,
    costGems: 1500,
    unlock: {
      mode: 'AND',
      criteria: [
        { criteriaId: 'Obelisk Level', operator: '>=', criterion: 17 },
        { criteriaId: 'Total Pet Level', operator: '>=', criterion: 18 },
      ],
    },
    levelUpOdds: 4500,
    baseLevelCap: 10,
    maxLevel: 20,
    effects: [
      { stat: 'Golden Floor Multi', operator: '+', value: 0.05, unit: 'x' },
    ],
  },
  {
    id: 'axolotl',
    sourceId: 'Axolotl',
    jsonIndex: 5,
    costGems: 1750,
    unlock: {
      mode: 'AND',
      criteria: [
        { criteriaId: 'Obelisk Level', operator: '>=', criterion: 17 },
        { criteriaId: 'Total Pet Level', operator: '>=', criterion: 28 },
      ],
    },
    levelUpOdds: 6660000,
    baseLevelCap: 10,
    maxLevel: 20,
    effects: [
      { stat: 'Double Craft Chance', operator: '+', value: 2, unit: '%' },
      { stat: 'Bar Craft Cost', operator: '+', value: -1, unit: '%' },
    ],
  },
  {
    id: 'whale',
    sourceId: 'Whale',
    jsonIndex: 6,
    costGems: 2000,
    unlock: {
      mode: 'AND',
      criteria: [
        { criteriaId: 'Obelisk Level', operator: '>=', criterion: 17 },
        { criteriaId: 'Total Pet Level', operator: '>=', criterion: 40 },
      ],
    },
    levelUpOdds: 500,
    baseLevelCap: 10,
    maxLevel: 20,
    effects: [
      { stat: 'Pickaxe Damage', operator: '+', value: 10, unit: '%' },
      { stat: 'Triple Lootbug Chance', operator: '+', value: 3, unit: '%' },
    ],
  },
  {
    id: 'totem',
    sourceId: 'Totem',
    jsonIndex: 7,
    costGems: 2250,
    unlock: {
      mode: 'AND',
      criteria: [
        { criteriaId: 'Obelisk Level', operator: '>=', criterion: 17 },
        { criteriaId: 'Total Pet Level', operator: '>=', criterion: 56 },
      ],
    },
    levelUpOdds: 450,
    baseLevelCap: 10,
    maxLevel: 25,
    effects: [
      { stat: 'Vein Spawn Rate', operator: '+', value: 3, unit: '%' },
      { stat: 'Golden Vein Chance', operator: '+', value: 1, unit: '%' },
      { stat: 'Golden Vein Multi', operator: '+', value: 1, unit: '%' },
    ],
  },
  {
    id: 'happy_bot',
    sourceId: 'Happy-Bot',
    jsonIndex: 8,
    costGems: 2500,
    unlock: {
      mode: 'AND',
      criteria: [
        { criteriaId: 'Obelisk Level', operator: '>=', criterion: 17 },
        { criteriaId: 'Total Pet Level', operator: '>=', criterion: 75 },
      ],
    },
    levelUpOdds: 400,
    baseLevelCap: 10,
    maxLevel: 20,
    effects: [{ stat: 'T4 Artifact Cap', operator: '+', value: 1, unit: '' }],
  },
  {
    id: 'leprechaun',
    sourceId: 'Leprechaun',
    jsonIndex: 9,
    costGems: 2750,
    unlock: {
      mode: 'AND',
      criteria: [
        { criteriaId: 'Obelisk Level', operator: '>=', criterion: 17 },
        { criteriaId: 'Total Pet Level', operator: '>=', criterion: 90 },
      ],
    },
    levelUpOdds: 5000,
    baseLevelCap: 10,
    maxLevel: 25,
    effects: [
      { stat: 'Base Game Speed', operator: '+', value: 1.5, unit: '%' },
      { stat: 'Golden Floor Multi', operator: '+', value: 1.25, unit: '%' },
      { stat: 'Rainbow Floor Chance', operator: '+', value: 0.25, unit: '%' },
    ],
  },
  {
    id: 'starfish',
    sourceId: 'Starfish',
    jsonIndex: 10,
    costGems: 3000,
    unlock: {
      mode: 'AND',
      criteria: [
        { criteriaId: 'Obelisk Level', operator: '>=', criterion: 17 },
        { criteriaId: 'Total Pet Level', operator: '>=', criterion: 100 },
      ],
    },
    levelUpOdds: 1000,
    baseLevelCap: 10,
    maxLevel: 25,
    effects: [
      { stat: 'Super Star 10x Chance', operator: '+', value: 0.2, unit: '%' },
      {
        stat: 'Super Star Supernova Chance',
        operator: '+',
        value: 0.2,
        unit: '%',
      },
    ],
  },
  {
    id: 'dino',
    sourceId: 'Dino',
    jsonIndex: 11,
    costGems: 4000,
    unlock: {
      mode: 'AND',
      criteria: [
        { criteriaId: 'Obelisk Level', operator: '>=', criterion: 17 },
        { criteriaId: 'Total Pet Level', operator: '>=', criterion: 140 },
      ],
    },
    levelUpOdds: 25000000,
    baseLevelCap: 10,
    maxLevel: 25,
    effects: [
      { stat: 'Pickaxe Damage', operator: '+', value: 0.2, unit: 'x' },
      { stat: 'Rainbow Floor Multi', operator: '+', value: 2.5, unit: '%' },
    ],
  },
  {
    id: 'mr_nibbles',
    sourceId: 'Mr Nibbles',
    jsonIndex: 12,
    costGems: 7500,
    unlock: {
      mode: 'AND',
      criteria: [
        { criteriaId: 'Obelisk Level', operator: '>=', criterion: 17 },
        { criteriaId: 'Total Pet Level', operator: '>=', criterion: 180 },
      ],
    },
    levelUpOdds: 2600,
    baseLevelCap: 10,
    maxLevel: 25,
    effects: [
      { stat: 'Shiny Fish Multi', operator: '+', value: 0.03, unit: 'x' },
      { stat: 'Triple Tick Chance', operator: '+', value: 1, unit: '%' },
    ],
  },
  {
    id: 'nagini',
    sourceId: 'Nagini',
    jsonIndex: 13,
    costGems: 15000,
    unlock: {
      mode: 'AND',
      criteria: [
        { criteriaId: 'Obelisk Level', operator: '>=', criterion: 17 },
        { criteriaId: 'Total Pet Level', operator: '>=', criterion: 235 },
      ],
    },
    levelUpOdds: 162000,
    baseLevelCap: 10,
    maxLevel: 25,
    effects: [
      { stat: 'Golden Ore Multi', operator: '+', value: 0.05, unit: 'x' },
      { stat: 'All Floor Multi', operator: '+', value: 2, unit: '%' },
    ],
  },
  {
    id: 'butterfly',
    sourceId: 'Butterfly',
    jsonIndex: 14,
    costGems: 250000,
    unlock: {
      mode: 'AND',
      criteria: [
        { criteriaId: 'Obelisk Level', operator: '>=', criterion: 17 },
        { criteriaId: 'Total Pet Level', operator: '>=', criterion: 310 },
      ],
    },
    levelUpOdds: 115,
    baseLevelCap: 10,
    maxLevel: 25,
    effects: [
      { stat: 'Galactic Floor Chance', operator: '+', value: 0.5, unit: '%' },
      { stat: 'Lootfrog Triple Chance', operator: '+', value: 0.35, unit: '%' },
      { stat: 'Rainbow Portal Chance', operator: '+', value: 0.25, unit: '%' },
    ],
  },
  {
    id: 'rhino',
    sourceId: 'Rhino',
    jsonIndex: 15,
    costGems: 2500000,
    unlock: {
      mode: 'AND',
      criteria: [
        { criteriaId: 'Obelisk Level', operator: '>=', criterion: 17 },
        { criteriaId: 'Total Pet Level', operator: '>=', criterion: 340 },
      ],
    },
    levelUpOdds: 650,
    baseLevelCap: 10,
    maxLevel: 20,
    effects: [
      { stat: 'Essence Brittle Chance', operator: '+', value: 1, unit: '%' },
      { stat: 'Pickaxe Damage', operator: '+', value: 35, unit: '%' },
      { stat: 'Chain Drone Grade Cap', operator: '+', value: 3, unit: '' },
    ],
  },
];

/** Each pet's skin (level 5) and quest skin (level 10). */
export const petSkins: readonly PetSkin[] = [
  {
    id: 'crab_skin',
    sourceId: 'CrabSkin',
    pet: 'crab',
    name: 'Sizzle McSnaps',
    quest: false,
    costGems: 1000,
    unlock: {
      mode: 'AND',
      criteria: [{ criteriaId: 'Crab', operator: '>=', criterion: 5 }],
    },
    effects: [
      { stat: 'Workshop Upgrade Cap', operator: '+', value: 1, unit: '' },
      { stat: 'Crab Level Up Chance', operator: '+', value: 15, unit: '%' },
    ],
  },
  {
    id: 'crab_quest_skin',
    sourceId: 'CrabQuestSkin',
    pet: 'crab',
    name: 'Steel Scuttler',
    quest: true,
    costGems: 1500,
    unlock: {
      mode: 'AND',
      criteria: [
        { criteriaId: 'Crab', operator: '>=', criterion: 10 },
        { criteriaId: 'CrabSkin', operator: '>=', criterion: 1 },
      ],
    },
    effects: [],
  },
  {
    id: 'dwarf_skin',
    sourceId: 'DwarfSkin',
    pet: 'dwarf',
    name: 'Torvald the Tiny',
    quest: false,
    costGems: 1100,
    unlock: {
      mode: 'AND',
      criteria: [{ criteriaId: 'Dwarf', operator: '>=', criterion: 5 }],
    },
    effects: [
      { stat: 'Pickaxe Damage', operator: '+', value: 50, unit: '%' },
      { stat: 'Dwarf Level Up Chance', operator: '+', value: 15, unit: '%' },
    ],
  },
  {
    id: 'dwarf_quest_skin',
    sourceId: 'DwarfQuestSkin',
    pet: 'dwarf',
    name: 'Sir Dappernoggin',
    quest: true,
    costGems: 2000,
    unlock: {
      mode: 'AND',
      criteria: [
        { criteriaId: 'Dwarf', operator: '>=', criterion: 10 },
        { criteriaId: 'DwarfSkin', operator: '>=', criterion: 1 },
      ],
    },
    effects: [],
  },
  {
    id: 'duck_skin',
    sourceId: 'DuckSkin',
    pet: 'duck',
    name: 'Not A Duck',
    quest: false,
    costGems: 1200,
    unlock: {
      mode: 'AND',
      criteria: [{ criteriaId: 'Duck', operator: '>=', criterion: 5 }],
    },
    effects: [
      { stat: 'Obelisk Armor', operator: '+', value: -10, unit: '%' },
      { stat: 'Duck Level Up Chance', operator: '+', value: 15, unit: '%' },
    ],
  },
  {
    id: 'duck_quest_skin',
    sourceId: 'DuckQuestSkin',
    pet: 'duck',
    name: 'Tony Two-Honks',
    quest: true,
    costGems: 2500,
    unlock: {
      mode: 'AND',
      criteria: [
        { criteriaId: 'Duck', operator: '>=', criterion: 10 },
        { criteriaId: 'DuckSkin', operator: '>=', criterion: 1 },
      ],
    },
    effects: [],
  },
  {
    id: 'rabbit_skin',
    sourceId: 'RabbitSkin',
    pet: 'rabbit',
    name: 'Fluffy',
    quest: false,
    costGems: 1300,
    unlock: {
      mode: 'AND',
      criteria: [{ criteriaId: 'Rabbit', operator: '>=', criterion: 5 }],
    },
    effects: [
      { stat: 'Contract Points Rewarded', operator: '+', value: 1, unit: '' },
      { stat: 'Rabbit Level Up Chance', operator: '+', value: 15, unit: '%' },
    ],
  },
  {
    id: 'rabbit_quest_skin',
    sourceId: 'RabbitQuestSkin',
    pet: 'rabbit',
    name: 'Bloodwhiskers',
    quest: true,
    costGems: 3000,
    unlock: {
      mode: 'AND',
      criteria: [
        { criteriaId: 'Rabbit', operator: '>=', criterion: 10 },
        { criteriaId: 'RabbitSkin', operator: '>=', criterion: 1 },
      ],
    },
    effects: [],
  },
  {
    id: 'penguin_skin',
    sourceId: 'PenguinSkin',
    pet: 'penguin',
    name: 'Monarch Waddle',
    quest: false,
    costGems: 1400,
    unlock: {
      mode: 'AND',
      criteria: [{ criteriaId: 'Penguin', operator: '>=', criterion: 5 }],
    },
    effects: [
      { stat: 'Ore Sell Price', operator: '+', value: 50, unit: '%' },
      { stat: 'Penguin Level Up Chance', operator: '+', value: 15, unit: '%' },
    ],
  },
  {
    id: 'penguin_quest_skin',
    sourceId: 'PenguinQuestSkin',
    pet: 'penguin',
    name: 'Count Waddle',
    quest: true,
    costGems: 3500,
    unlock: {
      mode: 'AND',
      criteria: [
        { criteriaId: 'Penguin', operator: '>=', criterion: 10 },
        { criteriaId: 'PenguinSkin', operator: '>=', criterion: 1 },
      ],
    },
    effects: [],
  },
  {
    id: 'axolotl_skin',
    sourceId: 'AxolotlSkin',
    pet: 'axolotl',
    name: 'Dorp',
    quest: false,
    costGems: 1500,
    unlock: {
      mode: 'AND',
      criteria: [{ criteriaId: 'Axolotl', operator: '>=', criterion: 5 }],
    },
    effects: [
      { stat: 'Fuel Duration', operator: '+', value: 10, unit: '%' },
      { stat: 'Axolotl Level Up Chance', operator: '+', value: 15, unit: '%' },
    ],
  },
  {
    id: 'axolotl_quest_skin',
    sourceId: 'AxolotlQuestSkin',
    pet: 'axolotl',
    name: 'Snaildog',
    quest: true,
    costGems: 4000,
    unlock: {
      mode: 'AND',
      criteria: [
        { criteriaId: 'Axolotl', operator: '>=', criterion: 10 },
        { criteriaId: 'AxolotlSkin', operator: '>=', criterion: 1 },
      ],
    },
    effects: [],
  },
  {
    id: 'whale_skin',
    sourceId: 'WhaleSkin',
    pet: 'whale',
    name: 'Meltdown Moby',
    quest: false,
    costGems: 1600,
    unlock: {
      mode: 'AND',
      criteria: [{ criteriaId: 'Whale', operator: '>=', criterion: 5 }],
    },
    effects: [
      { stat: 'Gem Lootbug Cost', operator: '+', value: -2, unit: '' },
      { stat: 'Whale Level Up Chance', operator: '+', value: 15, unit: '%' },
    ],
  },
  {
    id: 'whale_quest_skin',
    sourceId: 'WhaleQuestSkin',
    pet: 'whale',
    name: 'Blubbercore',
    quest: true,
    costGems: 4500,
    unlock: {
      mode: 'AND',
      criteria: [
        { criteriaId: 'Whale', operator: '>=', criterion: 10 },
        { criteriaId: 'WhaleSkin', operator: '>=', criterion: 1 },
      ],
    },
    effects: [],
  },
  {
    id: 'totem_skin',
    sourceId: 'TotemSkin',
    pet: 'totem',
    name: 'Marshall',
    quest: false,
    costGems: 1700,
    unlock: {
      mode: 'AND',
      criteria: [{ criteriaId: 'Totem', operator: '>=', criterion: 5 }],
    },
    effects: [
      { stat: 'Rainbow Vein Chance', operator: '+', value: 2, unit: '%' },
      { stat: 'Totem Level Up Chance', operator: '+', value: 15, unit: '%' },
    ],
  },
  {
    id: 'totem_quest_skin',
    sourceId: 'TotemQuestSkin',
    pet: 'totem',
    name: 'Teekee',
    quest: true,
    costGems: 5000,
    unlock: {
      mode: 'AND',
      criteria: [
        { criteriaId: 'Totem', operator: '>=', criterion: 10 },
        { criteriaId: 'TotemSkin', operator: '>=', criterion: 1 },
      ],
    },
    effects: [],
  },
  {
    id: 'happy_bot_skin',
    sourceId: 'Happy-BotSkin',
    pet: 'happy_bot',
    name: 'Unhappy-Bot',
    quest: false,
    costGems: 1800,
    unlock: {
      mode: 'AND',
      criteria: [{ criteriaId: 'Happy-Bot', operator: '>=', criterion: 5 }],
    },
    effects: [
      { stat: 'Contract Upgrade Cap', operator: '+', value: 1, unit: '' },
      {
        stat: 'Happy-Bot Level Up Chance',
        operator: '+',
        value: 15,
        unit: '%',
      },
    ],
  },
  {
    id: 'happy_bot_quest_skin',
    sourceId: 'Happy-BotQuestSkin',
    pet: 'happy_bot',
    name: 'Yappy-Bot',
    quest: true,
    costGems: 5500,
    unlock: {
      mode: 'AND',
      criteria: [
        { criteriaId: 'Happy-Bot', operator: '>=', criterion: 10 },
        { criteriaId: 'Happy-BotSkin', operator: '>=', criterion: 1 },
      ],
    },
    effects: [],
  },
  {
    id: 'leprechaun_skin',
    sourceId: 'LeprechaunSkin',
    pet: 'leprechaun',
    name: 'Plutonium Paddy',
    quest: false,
    costGems: 1900,
    unlock: {
      mode: 'AND',
      criteria: [{ criteriaId: 'Leprechaun', operator: '>=', criterion: 5 }],
    },
    effects: [
      { stat: 'Rainbow Floor Chance', operator: '+', value: 1, unit: '%' },
      {
        stat: 'Leprechaun Level Up Chance',
        operator: '+',
        value: 15,
        unit: '%',
      },
    ],
  },
  {
    id: 'leprechaun_quest_skin',
    sourceId: 'LeprechaunQuestSkin',
    pet: 'leprechaun',
    name: "Jolly O'Fella",
    quest: true,
    costGems: 6000,
    unlock: {
      mode: 'AND',
      criteria: [
        { criteriaId: 'Leprechaun', operator: '>=', criterion: 10 },
        { criteriaId: 'LeprechaunSkin', operator: '>=', criterion: 1 },
      ],
    },
    effects: [],
  },
  {
    id: 'starfish_skin',
    sourceId: 'StarfishSkin',
    pet: 'starfish',
    name: 'Storm-51',
    quest: false,
    costGems: 2000,
    unlock: {
      mode: 'AND',
      criteria: [{ criteriaId: 'Starfish', operator: '>=', criterion: 5 }],
    },
    effects: [
      { stat: 'Star Spawn Rate', operator: '+', value: 10, unit: '%' },
      { stat: 'Starfish Level Up Chance', operator: '+', value: 15, unit: '%' },
    ],
  },
  {
    id: 'starfish_quest_skin',
    sourceId: 'StarfishQuestSkin',
    pet: 'starfish',
    name: 'Patricia',
    quest: true,
    costGems: 8000,
    unlock: {
      mode: 'AND',
      criteria: [
        { criteriaId: 'Starfish', operator: '>=', criterion: 10 },
        { criteriaId: 'StarfishSkin', operator: '>=', criterion: 1 },
      ],
    },
    effects: [],
  },
  {
    id: 'dino_skin',
    sourceId: 'DinoSkin',
    pet: 'dino',
    name: 'Drumstick',
    quest: false,
    costGems: 3000,
    unlock: {
      mode: 'AND',
      criteria: [{ criteriaId: 'Dino', operator: '>=', criterion: 5 }],
    },
    effects: [
      { stat: 'Pet Level Cap', operator: '+', value: 1, unit: '' },
      { stat: 'Dino Level Up Chance', operator: '+', value: 15, unit: '%' },
    ],
  },
  {
    id: 'dino_quest_skin',
    sourceId: 'DinoQuestSkin',
    pet: 'dino',
    name: 'Nugget',
    quest: true,
    costGems: 10000,
    unlock: {
      mode: 'AND',
      criteria: [
        { criteriaId: 'Dino', operator: '>=', criterion: 10 },
        { criteriaId: 'DinoSkin', operator: '>=', criterion: 1 },
      ],
    },
    effects: [],
  },
  {
    id: 'mr_nibbles_skin',
    sourceId: 'Mr NibblesSkin',
    pet: 'mr_nibbles',
    name: 'Dr Cool',
    quest: false,
    costGems: 4500,
    unlock: {
      mode: 'AND',
      criteria: [{ criteriaId: 'Mr Nibbles', operator: '>=', criterion: 5 }],
    },
    effects: [
      { stat: 'Shiny Fish Chance', operator: '+', value: 2, unit: '%' },
      {
        stat: 'Mr Nibbles Level Up Chance',
        operator: '+',
        value: 15,
        unit: '%',
      },
    ],
  },
  {
    id: 'mr_nibbles_quest_skin',
    sourceId: 'Mr NibblesQuestSkin',
    pet: 'mr_nibbles',
    name: 'Mechalodon',
    quest: true,
    costGems: 12000,
    unlock: {
      mode: 'AND',
      criteria: [
        { criteriaId: 'Mr Nibbles', operator: '>=', criterion: 10 },
        { criteriaId: 'Mr NibblesSkin', operator: '>=', criterion: 1 },
      ],
    },
    effects: [],
  },
  {
    id: 'nagini_skin',
    sourceId: 'NaginiSkin',
    pet: 'nagini',
    name: 'Abomination',
    quest: false,
    costGems: 6000,
    unlock: {
      mode: 'AND',
      criteria: [{ criteriaId: 'Nagini', operator: '>=', criterion: 5 }],
    },
    effects: [
      { stat: 'Golden Ore Chance', operator: '+', value: 2, unit: '%' },
      { stat: 'Nagini Level Up Chance', operator: '+', value: 15, unit: '%' },
    ],
  },
  {
    id: 'nagini_quest_skin',
    sourceId: 'NaginiQuestSkin',
    pet: 'nagini',
    name: 'Beholder',
    quest: true,
    costGems: 14000,
    unlock: {
      mode: 'AND',
      criteria: [
        { criteriaId: 'Nagini', operator: '>=', criterion: 10 },
        { criteriaId: 'NaginiSkin', operator: '>=', criterion: 1 },
      ],
    },
    effects: [],
  },
  {
    id: 'butterfly_skin',
    sourceId: 'ButterflySkin',
    pet: 'butterfly',
    name: 'Scorchwing',
    quest: false,
    costGems: 250000,
    unlock: {
      mode: 'AND',
      criteria: [{ criteriaId: 'Butterfly', operator: '>=', criterion: 5 }],
    },
    effects: [
      { stat: 'Unlock Infernal Pet Cards', operator: '=', value: 1, unit: '' },
      {
        stat: 'Butterfly Level Up Chance',
        operator: '+',
        value: 15,
        unit: '%',
      },
    ],
  },
  {
    id: 'butterfly_quest_skin',
    sourceId: 'ButterflyQuestSkin',
    pet: 'butterfly',
    name: 'Flutterfrost',
    quest: true,
    costGems: 350000,
    unlock: {
      mode: 'AND',
      criteria: [
        { criteriaId: 'Butterfly', operator: '>=', criterion: 10 },
        { criteriaId: 'ButterflySkin', operator: '>=', criterion: 1 },
      ],
    },
    effects: [],
  },
  {
    id: 'rhino_skin',
    sourceId: 'RhinoSkin',
    pet: 'rhino',
    name: 'Shaun',
    quest: false,
    costGems: 1750000,
    unlock: {
      mode: 'AND',
      criteria: [{ criteriaId: 'Rhino', operator: '>=', criterion: 5 }],
    },
    effects: [
      { stat: 'Essence Max Loot', operator: '+', value: 1, unit: '' },
      { stat: 'Rhino Level Up Chance', operator: '+', value: 30, unit: '%' },
    ],
  },
  {
    id: 'rhino_quest_skin',
    sourceId: 'RhinoQuestSkin',
    pet: 'rhino',
    name: 'Capybarry',
    quest: true,
    costGems: 3250000,
    unlock: {
      mode: 'AND',
      criteria: [
        { criteriaId: 'Rhino', operator: '>=', criterion: 10 },
        { criteriaId: 'RhinoSkin', operator: '>=', criterion: 1 },
      ],
    },
    effects: [],
  },
];

/** Each pet's quest, unlocked by its quest skin. */
export const petQuests: readonly PetQuest[] = [
  {
    id: 'crab_quest',
    sourceId: 'CrabQuestSkin',
    pet: 'crab',
    skin: 'crab_quest_skin',
    xpBase: 25,
    xpScaling: 2,
    baseRankCap: 10,
    maxRank: 11,
    effects: [
      { stat: 'Plenty Bomb Multiplier', operator: '+', value: 0.5, unit: 'x' },
      { stat: 'Exp Bomb Multiplier', operator: '+', value: 0.5, unit: 'x' },
    ],
  },
  {
    id: 'dwarf_quest',
    sourceId: 'DwarfQuestSkin',
    pet: 'dwarf',
    skin: 'dwarf_quest_skin',
    xpBase: 350,
    xpScaling: 1.8,
    baseRankCap: 10,
    maxRank: 11,
    effects: [
      { stat: 'Prestige Point Gain', operator: '+', value: 12, unit: '%' },
      { stat: 'Floor Clear Requirement', operator: '+', value: -2, unit: '%' },
    ],
  },
  {
    id: 'duck_quest',
    sourceId: 'DuckQuestSkin',
    pet: 'duck',
    skin: 'duck_quest_skin',
    xpBase: 1000,
    xpScaling: 2,
    baseRankCap: 10,
    maxRank: 11,
    effects: [
      { stat: 'Vein Income Multiplier', operator: '+', value: 2, unit: '%' },
      { stat: 'Golden Vein Multiplier', operator: '+', value: 2, unit: '%' },
    ],
  },
  {
    id: 'rabbit_quest',
    sourceId: 'RabbitQuestSkin',
    pet: 'rabbit',
    skin: 'rabbit_quest_skin',
    xpBase: 650,
    xpScaling: 1.8,
    baseRankCap: 10,
    maxRank: 11,
    effects: [
      { stat: '5x Contract Point Chance', operator: '+', value: 1, unit: '%' },
      { stat: 'Contract Upgrade Cost', operator: '+', value: -1, unit: '%' },
    ],
  },
  {
    id: 'penguin_quest',
    sourceId: 'PenguinQuestSkin',
    pet: 'penguin',
    skin: 'penguin_quest_skin',
    xpBase: 2500,
    xpScaling: 2,
    baseRankCap: 10,
    maxRank: 11,
    effects: [
      { stat: 'Golden Floor Multiplier', operator: '+', value: 2, unit: '%' },
      { stat: 'Rainbow Floor Chance', operator: '+', value: 0.25, unit: '%' },
    ],
  },
  {
    id: 'axolotl_quest',
    sourceId: 'AxolotlQuestSkin',
    pet: 'axolotl',
    skin: 'axolotl_quest_skin',
    xpBase: 250,
    xpScaling: 1.8,
    baseRankCap: 10,
    maxRank: 11,
    effects: [
      { stat: 'Archaeology Fragment Gain', operator: '+', value: 3, unit: '%' },
      { stat: 'Star Supernova Multi', operator: '+', value: 3, unit: '%' },
    ],
  },
  {
    id: 'whale_quest',
    sourceId: 'WhaleQuestSkin',
    pet: 'whale',
    skin: 'whale_quest_skin',
    xpBase: 1000,
    xpScaling: 2.9,
    baseRankCap: 10,
    maxRank: 11,
    effects: [
      { stat: 'Gem Bomb Gem Chance', operator: '+', value: 0.1, unit: '%' },
      { stat: 'Banked Lootbug', operator: '+', value: 1, unit: '' },
    ],
  },
  {
    id: 'totem_quest',
    sourceId: 'TotemQuestSkin',
    pet: 'totem',
    skin: 'totem_quest_skin',
    xpBase: 325,
    xpScaling: 1.8,
    baseRankCap: 10,
    maxRank: 11,
    effects: [
      { stat: 'Drone Experience Gain', operator: '+', value: 4, unit: '%' },
      { stat: 'Chain Drone Grade Cap', operator: '+', value: 2, unit: '' },
    ],
  },
  {
    id: 'happy_bot_quest',
    sourceId: 'Happy-BotQuestSkin',
    pet: 'happy_bot',
    skin: 'happy_bot_quest_skin',
    xpBase: 150,
    xpScaling: 1.5,
    baseRankCap: 10,
    maxRank: 11,
    effects: [
      { stat: 'Poly Ore Multiplier', operator: '+', value: 2, unit: '%' },
      { stat: 'Poly Star Multiplier', operator: '+', value: 2, unit: '%' },
      { stat: 'Poly Vein Multiplier', operator: '+', value: 2, unit: '%' },
      { stat: 'Freebie Bank Cap', operator: '+', value: 1, unit: '' },
    ],
  },
  {
    id: 'leprechaun_quest',
    sourceId: 'LeprechaunQuestSkin',
    pet: 'leprechaun',
    skin: 'leprechaun_quest_skin',
    xpBase: 6500,
    xpScaling: 2.4,
    baseRankCap: 10,
    maxRank: 11,
    effects: [
      { stat: 'Galactic Floor Multi', operator: '+', value: 4, unit: '%' },
      {
        stat: 'Transmuter BoP Mark Chance',
        operator: '+',
        value: 2,
        unit: '%',
      },
    ],
  },
  {
    id: 'starfish_quest',
    sourceId: 'StarfishQuestSkin',
    pet: 'starfish',
    skin: 'starfish_quest_skin',
    xpBase: 125,
    xpScaling: 1.6,
    baseRankCap: 10,
    maxRank: 11,
    effects: [
      {
        stat: 'Novagiant Combo Multiplier',
        operator: '+',
        value: 3,
        unit: '%',
      },
      { stat: 'Capricorn Cap', operator: '+', value: 1, unit: '' },
      { stat: 'Ophiuchus Cap', operator: '+', value: 1, unit: '' },
    ],
  },
  {
    id: 'dino_quest',
    sourceId: 'DinoQuestSkin',
    pet: 'dino',
    skin: 'dino_quest_skin',
    xpBase: 925,
    xpScaling: 1.8,
    baseRankCap: 10,
    maxRank: 11,
    effects: [
      { stat: 'Astraeus Idol Cap', operator: '+', value: 50, unit: '' },
      { stat: 'Chione Idol Cap', operator: '+', value: 50, unit: '' },
      { stat: 'Aphrodite Idol Cap', operator: '+', value: 30, unit: '' },
      { stat: 'Tethys Idol Cap', operator: '+', value: 30, unit: '' },
    ],
  },
  {
    id: 'mr_nibbles_quest',
    sourceId: 'Mr NibblesQuestSkin',
    pet: 'mr_nibbles',
    skin: 'mr_nibbles_quest_skin',
    xpBase: 500,
    xpScaling: 1.5,
    baseRankCap: 10,
    maxRank: 11,
    effects: [
      { stat: 'Angler Drone Grade Cap', operator: '+', value: 1, unit: '' },
      { stat: 'Tier 2 Dock Power', operator: '+', value: 5, unit: '%' },
    ],
  },
  {
    id: 'nagini_quest',
    sourceId: 'NaginiQuestSkin',
    pet: 'nagini',
    skin: 'nagini_quest_skin',
    xpBase: 2500,
    xpScaling: 1.85,
    baseRankCap: 10,
    maxRank: 11,
    effects: [
      {
        stat: 'Golden Void Portal Chance',
        operator: '+',
        value: 0.5,
        unit: '%',
      },
      { stat: 'Golden Void Portal Multi', operator: '+', value: 5, unit: '%' },
    ],
  },
  {
    id: 'butterfly_quest',
    sourceId: 'ButterflyQuestSkin',
    pet: 'butterfly',
    skin: 'butterfly_quest_skin',
    xpBase: 15,
    xpScaling: 1.5,
    baseRankCap: 10,
    maxRank: 11,
    effects: [
      { stat: 'Big Lootfrog Chance', operator: '+', value: 0.25, unit: '%' },
      { stat: 'Prismatic Galactic Multi', operator: '+', value: 10, unit: '%' },
    ],
  },
  {
    id: 'rhino_quest',
    sourceId: 'RhinoQuestSkin',
    pet: 'rhino',
    skin: 'rhino_quest_skin',
    xpBase: 30,
    xpScaling: 1.65,
    baseRankCap: 10,
    maxRank: 11,
    effects: [
      { stat: 'Essence Shiny Chance', operator: '+', value: 0.5, unit: '%' },
      { stat: 'Arcanist Spell Power', operator: '+', value: 1.5, unit: '%' },
    ],
  },
];

/**
 * Level Caps: where each pet's level cap comes from. `stat` is the pet (its Maximum Level),
 * `base` its starting cap; each source is named as the tab writes it.
 */
export const petLevelCapListings: readonly StatListing[] = [
  {
    stat: 'Crab',
    base: { value: 10, unit: '' },
    menus: [
      {
        menu: 'Construct',
        stacking: 'multiply',
        sources: [
          {
            name: 'Platinized Statue of Slaying',
            refs: ['Construct#tabber-World 1 Platinized Statues'],
          },
          { name: 'Statue of Feline', refs: ['Construct#World 3 Bonuses'] },
        ],
      },
      {
        menu: 'Challenges',
        stacking: 'multiply',
        sources: [
          {
            name: 'Extreme Challenge Reward',
            refs: ['Challenges#tabber-Extreme 2'],
          },
        ],
      },
      {
        menu: 'Fishing',
        stacking: 'multiply',
        sources: [
          {
            name: 'Storm Serpent Tier 1 Tribute',
            refs: ['Fishing#tabber-Storm_Serpent'],
          },
        ],
      },
      {
        menu: 'Stargazing',
        stacking: 'multiply',
        sources: [{ name: 'Pisces', refs: ['Stargazing#Stars'] }],
      },
      {
        menu: 'Pets',
        stacking: 'multiply',
        sources: [{ name: 'Dino pet skin', refs: ['Pets#tabber-Dino Skin'] }],
      },
    ],
  },
  {
    stat: 'Dwarf',
    base: { value: 10, unit: '' },
    menus: [
      {
        menu: 'Construct',
        stacking: 'multiply',
        sources: [
          {
            name: 'Platinized Statue of Slaying',
            refs: ['Construct#tabber-World 1 Platinized Statues'],
          },
          { name: 'Statue of Feline', refs: ['Construct#World 3 Bonuses'] },
        ],
      },
      {
        menu: 'Challenges',
        stacking: 'multiply',
        sources: [
          {
            name: 'Extreme Challenge Reward',
            refs: ['Challenges#tabber-Extreme 2'],
          },
          {
            name: 'Divine Challenge Reward',
            refs: ['Challenges#tabber-Divine 2'],
          },
        ],
      },
      {
        menu: 'Stargazing',
        stacking: 'multiply',
        sources: [{ name: 'Pisces', refs: ['Stargazing#Stars'] }],
      },
      {
        menu: 'Pets',
        stacking: 'multiply',
        sources: [{ name: 'Dino pet skin', refs: ['Pets#tabber-Dino Skin'] }],
      },
    ],
  },
  {
    stat: 'Duck',
    base: { value: 10, unit: '' },
    menus: [
      {
        menu: 'Construct',
        stacking: 'multiply',
        sources: [
          {
            name: 'Platinized Statue of Slaying',
            refs: ['Construct#tabber-World 1 Platinized Statues'],
          },
          { name: 'Statue of Feline', refs: ['Construct#World 3 Bonuses'] },
        ],
      },
      {
        menu: 'Challenges',
        stacking: 'multiply',
        sources: [
          {
            name: 'Extreme Challenge Reward',
            refs: ['Challenges#tabber-Extreme 2'],
          },
        ],
      },
      {
        menu: 'Stargazing',
        stacking: 'multiply',
        sources: [{ name: 'Pisces', refs: ['Stargazing#Stars'] }],
      },
      {
        menu: 'Pets',
        stacking: 'multiply',
        sources: [{ name: 'Dino pet skin', refs: ['Pets#tabber-Dino Skin'] }],
      },
    ],
  },
  {
    stat: 'Rabbit',
    base: { value: 10, unit: '' },
    menus: [
      {
        menu: 'Construct',
        stacking: 'multiply',
        sources: [
          {
            name: 'Platinized Statue of Slaying',
            refs: ['Construct#tabber-World 1 Platinized Statues'],
          },
          { name: 'Statue of Feline', refs: ['Construct#World 3 Bonuses'] },
        ],
      },
      {
        menu: 'Challenges',
        stacking: 'multiply',
        sources: [
          {
            name: 'Extreme Challenge Reward',
            refs: ['Challenges#tabber-Extreme 2'],
          },
        ],
      },
      {
        menu: 'Stargazing',
        stacking: 'multiply',
        sources: [{ name: 'Pisces', refs: ['Stargazing#Stars'] }],
      },
      {
        menu: 'Pets',
        stacking: 'multiply',
        sources: [{ name: 'Dino pet skin', refs: ['Pets#tabber-Dino Skin'] }],
      },
    ],
  },
  {
    stat: 'Penguin',
    base: { value: 10, unit: '' },
    menus: [
      {
        menu: 'Construct',
        stacking: 'multiply',
        sources: [
          {
            name: 'Platinized Statue of Slaying',
            refs: ['Construct#tabber-World 1 Platinized Statues'],
          },
          { name: 'Statue of Feline', refs: ['Construct#World 3 Bonuses'] },
        ],
      },
      {
        menu: 'Challenges',
        stacking: 'multiply',
        sources: [
          {
            name: 'Extreme Challenge Reward',
            refs: ['Challenges#tabber-Extreme 2'],
          },
        ],
      },
      {
        menu: 'Stargazing',
        stacking: 'multiply',
        sources: [{ name: 'Pisces', refs: ['Stargazing#Stars'] }],
      },
      {
        menu: 'Pets',
        stacking: 'multiply',
        sources: [{ name: 'Dino pet skin', refs: ['Pets#tabber-Dino Skin'] }],
      },
    ],
  },
  {
    stat: 'Axolotl',
    base: { value: 10, unit: '' },
    menus: [
      {
        menu: 'Construct',
        stacking: 'multiply',
        sources: [
          {
            name: 'Platinized Statue of Slaying',
            refs: ['Construct#tabber-World 1 Platinized Statues'],
          },
          { name: 'Statue of Feline', refs: ['Construct#World 3 Bonuses'] },
        ],
      },
      {
        menu: 'Challenges',
        stacking: 'multiply',
        sources: [
          {
            name: 'Extreme Challenge Reward',
            refs: ['Challenges#tabber-Extreme 2'],
          },
        ],
      },
      {
        menu: 'Stargazing',
        stacking: 'multiply',
        sources: [{ name: 'Pisces', refs: ['Stargazing#Stars'] }],
      },
      {
        menu: 'Pets',
        stacking: 'multiply',
        sources: [{ name: 'Dino pet skin', refs: ['Pets#tabber-Dino Skin'] }],
      },
    ],
  },
  {
    stat: 'Whale',
    base: { value: 10, unit: '' },
    menus: [
      {
        menu: 'Construct',
        stacking: 'multiply',
        sources: [
          {
            name: 'Platinized Statue of Slaying',
            refs: ['Construct#tabber-World 1 Platinized Statues'],
          },
          { name: 'Statue of Feline', refs: ['Construct#World 3 Bonuses'] },
        ],
      },
      {
        menu: 'Challenges',
        stacking: 'multiply',
        sources: [
          {
            name: 'Extreme Challenge Reward',
            refs: ['Challenges#tabber-Extreme 2'],
          },
        ],
      },
      {
        menu: 'Stargazing',
        stacking: 'multiply',
        sources: [{ name: 'Pisces', refs: ['Stargazing#Stars'] }],
      },
      {
        menu: 'Pets',
        stacking: 'multiply',
        sources: [{ name: 'Dino pet skin', refs: ['Pets#tabber-Dino Skin'] }],
      },
    ],
  },
  {
    stat: 'Totem',
    base: { value: 10, unit: '' },
    menus: [
      {
        menu: 'Construct',
        stacking: 'multiply',
        sources: [
          {
            name: 'Platinized Statue of Slaying',
            refs: ['Construct#tabber-World 1 Platinized Statues'],
          },
          { name: 'Statue of Feline', refs: ['Construct#World 3 Bonuses'] },
        ],
      },
      {
        menu: 'Challenges',
        stacking: 'multiply',
        sources: [
          {
            name: 'Extreme Challenge Reward',
            refs: ['Challenges#tabber-Extreme 2'],
          },
        ],
      },
      {
        menu: 'Fishing',
        stacking: 'multiply',
        sources: [
          {
            name: 'Glacial Shellstealer Tier 1 Tribute',
            refs: ['Fishing#tabber-Glacial Shellstealer'],
          },
        ],
      },
      {
        menu: 'Stargazing',
        stacking: 'multiply',
        sources: [{ name: 'Pisces', refs: ['Stargazing#Stars'] }],
      },
      {
        menu: 'Pets',
        stacking: 'multiply',
        sources: [{ name: 'Dino pet skin', refs: ['Pets#tabber-Dino Skin'] }],
      },
    ],
  },
  {
    stat: 'Happy-Bot',
    base: { value: 10, unit: '' },
    menus: [
      {
        menu: 'Construct',
        stacking: 'multiply',
        sources: [
          {
            name: 'Platinized Statue of Slaying',
            refs: ['Construct#tabber-World 1 Platinized Statues'],
          },
          { name: 'Statue of Feline', refs: ['Construct#World 3 Bonuses'] },
        ],
      },
      {
        menu: 'Challenges',
        stacking: 'multiply',
        sources: [
          {
            name: 'Extreme Challenge Reward',
            refs: ['Challenges#tabber-Extreme 2'],
          },
        ],
      },
      {
        menu: 'Stargazing',
        stacking: 'multiply',
        sources: [{ name: 'Pisces', refs: ['Stargazing#Stars'] }],
      },
      {
        menu: 'Pets',
        stacking: 'multiply',
        sources: [{ name: 'Dino pet skin', refs: ['Pets#tabber-Dino Skin'] }],
      },
    ],
  },
  {
    stat: 'Leprechaun',
    base: { value: 10, unit: '' },
    menus: [
      {
        menu: 'Construct',
        stacking: 'multiply',
        sources: [
          {
            name: 'Platinized Statue of Slaying',
            refs: ['Construct#tabber-World 1 Platinized Statues'],
          },
          { name: 'Statue of Feline', refs: ['Construct#World 3 Bonuses'] },
        ],
      },
      {
        menu: 'Challenges',
        stacking: 'multiply',
        sources: [
          {
            name: 'Extreme Challenge Reward',
            refs: ['Challenges#tabber-Extreme 2'],
          },
        ],
      },
      {
        menu: 'Fishing',
        stacking: 'multiply',
        sources: [
          {
            name: 'Rainbow Trout Tier 1 Tribute',
            refs: ['Fishing#tabber-Rainbow Trout'],
          },
        ],
      },
      {
        menu: 'Stargazing',
        stacking: 'multiply',
        sources: [
          { name: 'Pisces', refs: ['Stargazing#Stars'] },
          { name: 'Black Hole 2', refs: ['Stargazing#Black_Hole '] },
        ],
      },
      {
        menu: 'Pets',
        stacking: 'multiply',
        sources: [{ name: 'Dino pet skin', refs: ['Pets#tabber-Dino Skin'] }],
      },
    ],
  },
  {
    stat: 'Starfish',
    base: { value: 10, unit: '' },
    menus: [
      {
        menu: 'Archaeology',
        stacking: 'multiply',
        sources: [
          { name: 'Xanthe', refs: ['Archaeology#tabber-Mythic Idols'] },
        ],
      },
      {
        menu: 'Construct',
        stacking: 'multiply',
        sources: [
          {
            name: 'Platinized Statue of Slaying',
            refs: ['Construct#tabber-World 1 Platinized Statues'],
          },
          { name: 'Statue of Feline', refs: ['Construct#World 3 Bonuses'] },
        ],
      },
      {
        menu: 'Challenges',
        stacking: 'multiply',
        sources: [
          {
            name: 'Extreme Challenge Reward',
            refs: ['Challenges#tabber-Extreme 2'],
          },
        ],
      },
      {
        menu: 'Stargazing',
        stacking: 'multiply',
        sources: [{ name: 'Pisces', refs: ['Stargazing#Stars'] }],
      },
      {
        menu: 'Pets',
        stacking: 'multiply',
        sources: [{ name: 'Dino pet skin', refs: ['Pets#tabber-Dino Skin'] }],
      },
    ],
  },
  {
    stat: 'Dino',
    base: { value: 10, unit: '' },
    menus: [
      {
        menu: 'Archaeology',
        stacking: 'multiply',
        sources: [
          { name: 'Xanthe', refs: ['Archaeology#tabber-Mythic Idols'] },
        ],
      },
      {
        menu: 'Construct',
        stacking: 'multiply',
        sources: [
          {
            name: 'Platinized Statue of Slaying',
            refs: ['Construct#tabber-World 1 Platinized Statues'],
          },
          { name: 'Statue of Feline', refs: ['Construct#World 3 Bonuses'] },
        ],
      },
      {
        menu: 'Challenges',
        stacking: 'multiply',
        sources: [
          {
            name: 'Extreme Challenge Reward',
            refs: ['Challenges#tabber-Extreme 2'],
          },
        ],
      },
      {
        menu: 'Stargazing',
        stacking: 'multiply',
        sources: [{ name: 'Pisces', refs: ['Stargazing#Stars'] }],
      },
      {
        menu: 'Pets',
        stacking: 'multiply',
        sources: [{ name: 'Dino pet skin', refs: ['Pets#tabber-Dino Skin'] }],
      },
    ],
  },
  {
    stat: 'Mr Nibbles',
    base: { value: 10, unit: '' },
    menus: [
      {
        menu: 'Construct',
        stacking: 'multiply',
        sources: [
          {
            name: 'Platinized Statue of Slaying',
            refs: ['Construct#tabber-World 1 Platinized Statues'],
          },
          { name: 'Statue of Feline', refs: ['Construct#World 3 Bonuses'] },
        ],
      },
      {
        menu: 'Challenges',
        stacking: 'multiply',
        sources: [
          {
            name: 'Extreme Challenge Reward',
            refs: ['Challenges#tabber-Extreme 2'],
          },
        ],
      },
      {
        menu: 'Fishing',
        stacking: 'multiply',
        sources: [
          {
            name: 'Rainbow Trout Tier 2 Tribute',
            refs: ['Fishing#tabber-Rainbow Trout'],
          },
        ],
      },
      {
        menu: 'Stargazing',
        stacking: 'multiply',
        sources: [
          { name: 'Pisces', refs: ['Stargazing#Stars'] },
          { name: 'Black Hole 12', refs: ['Stargazing#Black_Hole '] },
        ],
      },
      {
        menu: 'Pets',
        stacking: 'multiply',
        sources: [{ name: 'Dino pet skin', refs: ['Pets#tabber-Dino Skin'] }],
      },
    ],
  },
  {
    stat: 'Nagini',
    base: { value: 10, unit: '' },
    menus: [
      {
        menu: 'Construct',
        stacking: 'multiply',
        sources: [
          {
            name: 'Platinized Statue of Slaying',
            refs: ['Construct#tabber-World 1 Platinized Statues'],
          },
          { name: 'Statue of Feline', refs: ['Construct#World 3 Bonuses'] },
        ],
      },
      {
        menu: 'Challenges',
        stacking: 'multiply',
        sources: [
          {
            name: 'Extreme Challenge Reward',
            refs: ['Challenges#tabber-Extreme 2'],
          },
        ],
      },
      {
        menu: 'Stargazing',
        stacking: 'multiply',
        sources: [{ name: 'Pisces', refs: ['Stargazing#Stars'] }],
      },
      {
        menu: 'Pets',
        stacking: 'multiply',
        sources: [{ name: 'Dino pet skin', refs: ['Pets#tabber-Dino Skin'] }],
      },
    ],
  },
  {
    stat: 'Butterfly',
    base: { value: 10, unit: '' },
    menus: [
      {
        menu: 'Construct',
        stacking: 'multiply',
        sources: [
          {
            name: 'Platinized Statue of Slaying',
            refs: ['Construct#tabber-World 1 Platinized Statues'],
          },
          { name: 'Statue of Feline', refs: ['Construct#World 3 Bonuses'] },
        ],
      },
      {
        menu: 'Challenges',
        stacking: 'multiply',
        sources: [
          {
            name: 'Extreme Challenge Reward',
            refs: ['Challenges#tabber-Extreme 2'],
          },
        ],
      },
      {
        menu: 'Floors',
        stacking: 'multiply',
        sources: [{ name: 'World Quests', refs: ['Floors#World Quests'] }],
      },
      {
        menu: 'Stargazing',
        stacking: 'multiply',
        sources: [{ name: 'Pisces', refs: ['Stargazing#Stars'] }],
      },
      {
        menu: 'Pets',
        stacking: 'multiply',
        sources: [{ name: 'Dino pet skin', refs: ['Pets#tabber-Dino Skin'] }],
      },
    ],
  },
  {
    stat: 'Rhino',
    base: { value: 10, unit: '' },
    menus: [
      {
        menu: 'Construct',
        stacking: 'multiply',
        sources: [
          {
            name: 'Platinized Statue of Slaying',
            refs: ['Construct#tabber-World 1 Platinized Statues'],
          },
          { name: 'Statue of Feline', refs: ['Construct#World 3 Bonuses'] },
        ],
      },
      {
        menu: 'Challenges',
        stacking: 'multiply',
        sources: [
          {
            name: 'Extreme Challenge Reward',
            refs: ['Challenges#tabber-Extreme 2'],
          },
        ],
      },
      {
        menu: 'Stargazing',
        stacking: 'multiply',
        sources: [{ name: 'Pisces', refs: ['Stargazing#Stars'] }],
      },
      {
        menu: 'Pets',
        stacking: 'multiply',
        sources: [{ name: 'Dino pet skin', refs: ['Pets#tabber-Dino Skin'] }],
      },
    ],
  },
];
