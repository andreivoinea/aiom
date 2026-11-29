// Generated from the local wiki dump by tools/wp-b1 (outside the repo); edit the generator, not this file.
import { wikiSource } from '../schema/source';
import type {
  FloorClearTiming,
  FloorOreShares,
  FloorPair,
  MultiplierLayer,
  WorldInfo,
  WorldQuest,
} from './schema';

export const floorsSource = wikiSource('Floors', 31647, '2.2.23');

/** Every `{{FloorLine}}` row, floors 1-132. */
export const floorPairs = [
  { minFloor: 1, maxFloor: 2, ores: ['tin', 'copper'] },
  { minFloor: 3, maxFloor: 4, ores: ['copper', 'mithril'] },
  { minFloor: 5, maxFloor: 6, ores: ['mithril', 'adamant'] },
  { minFloor: 7, maxFloor: 8, ores: ['adamant', 'runite'] },
  { minFloor: 9, maxFloor: 10, ores: ['runite', 'citrine'] },
  { minFloor: 11, maxFloor: 12, ores: ['citrine', 'amethyst'] },
  { minFloor: 13, maxFloor: 14, ores: ['amethyst', 'topaz'] },
  { minFloor: 15, maxFloor: 16, ores: ['topaz', 'obsidian'] },
  { minFloor: 17, maxFloor: 18, ores: ['obsidian', 'demonite'] },
  { minFloor: 19, maxFloor: 20, ores: ['vr_tin', 'vr_amethyst'] },
  { minFloor: 21, maxFloor: 22, ores: ['vr_amethyst', 'vr_demonite'] },
  { minFloor: 23, maxFloor: 24, ores: ['vr_demonite', 'vr_error'] },
  { minFloor: 25, maxFloor: 26, ores: ['lunarium', 'earth_c_137'] },
  { minFloor: 27, maxFloor: 28, ores: ['earth_c_137', 'meteorite'] },
  { minFloor: 29, maxFloor: 30, ores: ['meteorite', 'singularity'] },
  { minFloor: 31, maxFloor: 32, ores: ['halium', 'blasphemite'] },
  { minFloor: 33, maxFloor: 34, ores: ['blasphemite', 'angelite'] },
  { minFloor: 35, maxFloor: 36, ores: ['angelite', 'elysium'] },
  { minFloor: 37, maxFloor: 38, ores: ['enemite', 'beepboopium'] },
  { minFloor: 39, maxFloor: 40, ores: ['beepboopium', 'radion_73'] },
  { minFloor: 41, maxFloor: 42, ores: ['radion_73', 'cranium'] },
  { minFloor: 43, maxFloor: 44, ores: ['lapis', 'quartz'] },
  { minFloor: 45, maxFloor: 46, ores: ['quartz', 'glacialite'] },
  { minFloor: 47, maxFloor: 48, ores: ['glacialite', 'twinklestone'] },
  { minFloor: 49, maxFloor: 50, ores: ['sandcasium', 'clamite'] },
  { minFloor: 51, maxFloor: 52, ores: ['clamite', 'thunderstone'] },
  { minFloor: 53, maxFloor: 54, ores: ['thunderstone', 'crabrock'] },
  { minFloor: 55, maxFloor: 56, ores: ['hailstone', 'frostbite'] },
  { minFloor: 57, maxFloor: 58, ores: ['frostbite', 'icebloom'] },
  { minFloor: 59, maxFloor: 60, ores: ['icebloom', 'pinguinus'] },
  { minFloor: 61, maxFloor: 62, ores: ['macawrock', 'cocore'] },
  { minFloor: 63, maxFloor: 64, ores: ['cocore', 'rafflenium'] },
  { minFloor: 65, maxFloor: 66, ores: ['rafflenium', 'carnivorian'] },
  { minFloor: 67, maxFloor: 68, ores: ['infernite', 'blood_onyx'] },
  { minFloor: 69, maxFloor: 70, ores: ['blood_onyx', 'cyrogem'] },
  { minFloor: 71, maxFloor: 72, ores: ['cyrogem', 'pinnaclite'] },
  { minFloor: 73, maxFloor: 74, ores: ['omeletite', 'resinite'] },
  { minFloor: 75, maxFloor: 76, ores: ['resinite', 'impactium'] },
  { minFloor: 77, maxFloor: 78, ores: ['impactium', 'tricerastone'] },
  { minFloor: 79, maxFloor: 80, ores: ['duelysium', 'arcusite'] },
  { minFloor: 81, maxFloor: 82, ores: ['arcusite', 'phalanxite'] },
  { minFloor: 83, maxFloor: 84, ores: ['phalanxite', 'guardium'] },
  { minFloor: 85, maxFloor: 86, ores: ['cognite', 'telophite'] },
  { minFloor: 87, maxFloor: 88, ores: ['telophite', 'steamstone'] },
  { minFloor: 89, maxFloor: 90, ores: ['steamstone', 'equinine'] },
  { minFloor: 91, maxFloor: 92, ores: ['dynamite', 'genevium'] },
  { minFloor: 93, maxFloor: 94, ores: ['genevium', 'manhattite'] },
  { minFloor: 95, maxFloor: 96, ores: ['manhattite', 'rationium'] },
  { minFloor: 97, maxFloor: 98, ores: ['vaporium', 'palmite'] },
  { minFloor: 99, maxFloor: 100, ores: ['palmite', 'ransomite'] },
  { minFloor: 101, maxFloor: 102, ores: ['ransomite', 'mvpd_1988'] },
  { minFloor: 103, maxFloor: 104, ores: ['chronite', 'hattium'] },
  { minFloor: 105, maxFloor: 106, ores: ['hattium', 'pishalvite'] },
  { minFloor: 107, maxFloor: 108, ores: ['pishalvite', 'teatimium'] },
  { minFloor: 109, maxFloor: 110, ores: ['rumium', 'anchorium'] },
  { minFloor: 111, maxFloor: 112, ores: ['anchorium', 'mateyum'] },
  { minFloor: 113, maxFloor: 114, ores: ['mateyum', 'hookite'] },
  { minFloor: 115, maxFloor: 116, ores: ['carpetite', 'djinnium'] },
  { minFloor: 117, maxFloor: 118, ores: ['djinnium', 'sinbadium'] },
  { minFloor: 119, maxFloor: 120, ores: ['sinbadium', 'turbanite'] },
  { minFloor: 121, maxFloor: 122, ores: ['carriagum', 'crystal_rose'] },
  { minFloor: 123, maxFloor: 124, ores: ['crystal_rose', 'frogstone'] },
  { minFloor: 125, maxFloor: 126, ores: ['frogstone', 'slipperite'] },
  { minFloor: 127, maxFloor: 128, ores: ['jellystone', 'lollipopite'] },
  { minFloor: 129, maxFloor: 130, ores: ['lollipopite', 'mintium'] },
  { minFloor: 131, maxFloor: 132, ores: ['mintium', 'neopolium'] },
] as const satisfies readonly FloorPair[];

/** "split by 80%/20% on initially occuring floor and 50%/50% on following floor". */
export const floorOreShareTable = {
  first: [80, 20],
  second: [50, 50],
} as const satisfies FloorOreShares;

export const worlds = [
  { world: 1, floorClearMultiplier: 5 },
  { world: 2, floorClearMultiplier: 15 },
  {
    world: 3,
    floorClearMultiplier: 35,
    modifier: { stat: 'Game Speed', operator: '+', value: -30, unit: '%' },
  },
  {
    world: 4,
    floorClearMultiplier: 105,
    modifier: { stat: 'Game Speed', operator: '+', value: -80, unit: '%' },
  },
] as const satisfies readonly WorldInfo[];

export const worldQuests = [
  {
    number: 1,
    quest: 'Prestige On Floor 104 or above',
    reward: {
      kind: 'effect',
      effect: {
        stat: 'World 4 Speed Modifier',
        operator: '+',
        value: -10,
        unit: '%',
      },
    },
  },
  {
    number: 2,
    quest: 'Research Wonderland Veins',
    reward: {
      kind: 'effect',
      effect: {
        stat: 'Rainbow Floor Chance',
        operator: '+',
        value: 3,
        unit: '%',
      },
    },
  },
  {
    number: 3,
    quest: 'Catch a Golden Frog',
    reward: {
      kind: 'effect',
      effect: {
        stat: 'Golden Frog Chance',
        operator: '+',
        value: 1,
        unit: '%',
      },
    },
  },
  {
    number: 4,
    quest: 'Own 25oc Pishalvite Bars',
    reward: {
      kind: 'effect',
      effect: {
        stat: 'World 4 Speed Modifier',
        operator: '+',
        value: -10,
        unit: '%',
      },
    },
  },
  {
    number: 5,
    quest: 'Unlock Eridanus Star',
    reward: {
      kind: 'effect',
      effect: { stat: 'Novagiant Multi', operator: '+', value: 10, unit: '%' },
    },
  },
  {
    number: 6,
    quest: 'Build a World 4 Statue',
    reward: {
      kind: 'effect',
      effect: {
        stat: 'Rainbow Void Portal Chance',
        operator: '+',
        value: 1,
        unit: '%',
      },
    },
  },
  {
    number: 7,
    quest: 'Earn and Gild Eridanus Star Card',
    reward: {
      kind: 'effect',
      effect: {
        stat: 'World 4 Speed Modifier',
        operator: '+',
        value: -10,
        unit: '%',
      },
    },
  },
  {
    number: 8,
    quest: 'Build 2nd World 4 Statue',
    reward: {
      kind: 'effect',
      effect: {
        stat: 'Prismatic Floor Chance',
        operator: '+',
        value: 1,
        unit: '%',
      },
    },
  },
  {
    number: 9,
    quest: 'Gild All Wonderland Ore Cards',
    reward: {
      kind: 'effect',
      effect: {
        stat: 'Elixir Drone Grade Cap',
        operator: '+',
        value: 5,
        unit: '',
      },
    },
  },
  {
    number: 10,
    quest: 'Research Pirate Veins',
    reward: {
      kind: 'effect',
      effect: {
        stat: 'Vein Income Multi',
        operator: '',
        value: 1.1,
        unit: 'x',
      },
    },
  },
  {
    number: 11,
    quest: 'Reach Butterfly Pet Level 5',
    reward: {
      kind: 'effect',
      effect: {
        stat: 'Lootfrog 10x Spawn Chance',
        operator: '+',
        value: 0.25,
        unit: '%',
      },
    },
  },
  {
    number: 12,
    quest: 'Prestige On Floor 112 or above',
    reward: {
      kind: 'effect',
      effect: {
        stat: 'World 4 Speed Modifier',
        operator: '+',
        value: -10,
        unit: '%',
      },
    },
  },
  {
    number: 13,
    quest: 'Reach Prism Drone Grade 10',
    reward: {
      kind: 'effect',
      effect: {
        stat: 'Galactic Rainbow Floor Chance',
        operator: '+',
        value: 2,
        unit: '%',
      },
    },
  },
  {
    number: 14,
    quest: 'Build 4th World 4 Statue',
    reward: { kind: 'unlock', unlock: 'Golden Yummy Pizza' },
  },
  {
    number: 15,
    quest: 'Reach Butterfly Pet Level 10',
    reward: {
      kind: 'effect',
      effect: {
        stat: 'World 4 Speed Modifier',
        operator: '+',
        value: -10,
        unit: '%',
      },
    },
  },
  {
    number: 16,
    quest: 'Research Arabian Veins',
    reward: {
      kind: 'effect',
      effect: {
        stat: 'Rainbow Vein Chance',
        operator: '+',
        value: 6,
        unit: '%',
      },
    },
  },
  {
    number: 17,
    quest: 'Prestige On Floor 120',
    reward: {
      kind: 'effect',
      effect: { stat: 'All Floor Multi', operator: '+', value: 5, unit: '%' },
    },
  },
  {
    number: 18,
    quest: 'Catch a Big Frog',
    reward: {
      kind: 'effect',
      effect: {
        stat: 'Big Lootfrog Multi',
        operator: '+',
        value: 10,
        unit: '%',
      },
    },
  },
  {
    number: 19,
    quest: 'Build 6th W4 statue',
    reward: {
      kind: 'effect',
      effect: {
        stat: 'Butterfly Pet Level Cap',
        operator: '+',
        value: 5,
        unit: '',
      },
    },
  },
  {
    number: 20,
    quest: 'Polychrome Eridanus Star Card',
    reward: { kind: 'unlock', unlock: 'Cosmic Candy (G)' },
  },
  {
    number: 21,
    quest: 'Build 9th W4 statue',
    reward: {
      kind: 'effect',
      effect: {
        stat: 'Lootbug Banked Cap',
        operator: '+',
        value: 15,
        unit: '',
      },
    },
  },
  {
    number: 22,
    quest: 'Earn Turbanite Infernal Ore Card',
    reward: {
      kind: 'effect',
      effect: {
        stat: 'Infernal Card Multi',
        operator: '+',
        value: 2,
        unit: '%',
      },
    },
  },
  {
    number: 23,
    quest: 'Unlock Lynx Star',
    reward: {
      kind: 'effect',
      effect: {
        stat: 'World 4 Speed Modifier',
        operator: '+',
        value: -10,
        unit: '%',
      },
    },
  },
  {
    number: 24,
    quest: 'Unlock Vulpecula Star',
    reward: {
      kind: 'effect',
      effect: {
        stat: 'Radiant Star Multi',
        operator: '+',
        value: 10,
        unit: '%',
      },
    },
  },
  {
    number: 25,
    quest: 'Reach Rhino Pet Level 3',
    reward: {
      kind: 'effect',
      effect: {
        stat: 'Essence Shiny Chance',
        operator: '+',
        value: 1,
        unit: '%',
      },
    },
  },
  {
    number: 26,
    quest: 'Reach Butterfly Pet Quest Level 8',
    reward: {
      kind: 'effect',
      effect: {
        stat: 'Golden Frog Chance',
        operator: '+',
        value: 1,
        unit: '%',
      },
    },
  },
  {
    number: 27,
    quest: 'Build 2nd World 4 Gilded Statue',
    reward: {
      kind: 'effect',
      effect: {
        stat: 'Galactic Floor Multi',
        operator: '+',
        value: 10,
        unit: '%',
      },
    },
  },
  {
    number: 28,
    quest: 'Build 5th World 4 Gilded Statue',
    reward: {
      kind: 'effect',
      effect: { stat: 'Bar Output Multi', operator: '+', value: 10, unit: '%' },
    },
  },
  {
    number: 29,
    quest: 'Reach Rhino Pet Level 10',
    reward: {
      kind: 'effect',
      effect: {
        stat: 'Essence Super Shiny Chance',
        operator: '+',
        value: 2,
        unit: '%',
      },
    },
  },
  {
    number: 30,
    quest: 'Build 9th World 4 Gilded Statue',
    reward: { kind: 'unlock', unlock: 'Golden Bread' },
  },
] as const satisfies readonly WorldQuest[];

/** Golden rolls on its own; Galactic only on a Rainbow floor, Prismatic only on a Galactic one. */
export const floorLayers = [
  {
    id: 'golden',
    baseMultiplier: 5,
    chanceStat: 'Golden Floor Chance',
    multiplierStat: 'Golden Floor Multiplier',
  },
  {
    id: 'rainbow',
    baseMultiplier: 50,
    chanceStat: 'Rainbow Floor Chance',
    multiplierStat: 'Rainbow Floor Multiplier',
  },
  {
    id: 'galactic',
    baseMultiplier: 10,
    requires: 'rainbow',
    chanceStat: 'Galactic Floor Chance',
    multiplierStat: 'Galactic Floor Multiplier',
  },
  {
    id: 'prismatic',
    baseMultiplier: 1,
    requires: 'galactic',
    chanceStat: 'Prismatic Floor Chance',
    multiplierStat: 'Prismatic Floor Multiplier',
  },
] as const satisfies readonly MultiplierLayer[];

export const floorClearTiming = {
  checkIntervalSeconds: 1,
  bombDelaySeconds: 0.25,
  droneFloorsPerMinuteCap: 48,
} as const satisfies FloorClearTiming;
