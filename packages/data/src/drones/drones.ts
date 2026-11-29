import type { WikiSource } from '../schema/source';
import type {
  CoalUpgrade,
  DroneEnhancement,
  DroneFuel,
  DroneGradeCap,
  DroneStatGate,
  DroneSuit,
  DroneUpgrade,
  ElixirBuff,
} from './schema';

// Extracted from the Drones article; ids, json_index and effect lines from
// User:Painezor/Drones/data. Article values win where the two differ (D10).

export const source = {
  page: 'Drones',
  revid: 32997,
  permalink: 'https://shminer.miraheze.org/w/index.php?oldid=32997',
  fetched: '2026-11-28',
  gameVersion: '2.2.23',
} as const satisfies WikiSource;

export const structureSource = {
  page: 'User:Painezor/Drones/data',
  revid: 29667,
  permalink: 'https://shminer.miraheze.org/w/index.php?oldid=29667',
  fetched: '2026-11-28',
  gameVersion: null,
} as const satisfies WikiSource;

/** The 11 fuelable suits (the Basic Suit has no bonus and is left out). */
export const droneSuits = [
  {
    id: 'bomb_bear',
    name: 'Bomb Bear',
    sourceId: 'Bear Drone',
    jsonIndex: 0,
    unlock: { dronePoints: 100, obeliskLevel: 2 },
    equipped: [{ stat: 'Auto Fire Basic Bomb', operation: 'set', gain: 1 }],
    upgradeSourceId: 'Bear DroneUpgradeLevel',
    upgradeRequirement: {
      mode: 'AND',
      criteria: [
        { criteriaId: 'Bear Drone Equipped', operator: '>=', criterion: 1 },
      ],
    },
    perUpgradeLevel: [
      {
        stat: 'Bomb Damage',
        operation: 'multiply',
        group: 'Drones',
        gain: 0.15,
      },
    ],
    fuelled: [
      {
        stat: 'Lootbug Spawn Rate',
        operation: 'multiply',
        group: 'Drones',
        gain: 0.3,
      },
    ],
    perFuelGrade: [
      {
        stat: 'Lootbug Spawn Rate',
        operation: 'multiply',
        group: 'Drones',
        gain: 0.03,
      },
    ],
    baseFuelDuration: 240,
  },
  {
    id: 'chain_bomber',
    name: 'Chain Bomber',
    sourceId: 'Chain Drone',
    jsonIndex: 1,
    unlock: { dronePoints: 250, obeliskLevel: 4 },
    equipped: [{ stat: 'Auto Fire Chain Bomb', operation: 'set', gain: 1 }],
    upgradeSourceId: 'Chain DroneUpgradeLevel',
    upgradeRequirement: {
      mode: 'AND',
      criteria: [
        { criteriaId: 'Chain Drone Equipped', operator: '>=', criterion: 1 },
      ],
    },
    perUpgradeLevel: [
      { stat: 'Double Chain Size Chance', operation: 'add', gain: 4 },
    ],
    fuelled: [
      {
        stat: 'Golden Floor Multiplier',
        operation: 'multiply',
        group: 'Drones',
        gain: 0.5,
      },
    ],
    perFuelGrade: [
      {
        stat: 'Golden Floor Multiplier',
        operation: 'multiply',
        group: 'Drones',
        gain: 0.1,
      },
    ],
    baseFuelDuration: 220,
  },
  {
    id: 'midas',
    name: 'Midas',
    sourceId: 'Midas Drone',
    jsonIndex: 2,
    unlock: { dronePoints: 500, obeliskLevel: 6 },
    equipped: [{ stat: 'Ore Value Gained', operation: 'add', gain: 10 }],
    upgradeSourceId: 'Midas DroneUpgradeLevel',
    upgradeRequirement: {
      mode: 'AND',
      criteria: [
        { criteriaId: 'Midas Drone Equipped', operator: '>=', criterion: 1 },
      ],
    },
    perUpgradeLevel: [{ stat: 'Ore Value Gained', operation: 'add', gain: 1 }],
    fuelled: [{ stat: 'Ore Value Gained', operation: 'add', gain: 120 }],
    perFuelGrade: [{ stat: 'Ore Value Gained', operation: 'add', gain: 18 }],
    baseFuelDuration: 200,
  },
  {
    id: 'frogger',
    name: 'Frogger',
    sourceId: 'Frogger Drone',
    jsonIndex: 3,
    unlock: { dronePoints: 1000, obeliskLevel: 8 },
    equipped: [
      { stat: 'Frogger Autofire Interval', operation: 'add', gain: 30 },
    ],
    upgradeSourceId: 'Frogger DroneUpgradeLevel',
    upgradeRequirement: {
      mode: 'AND',
      criteria: [
        { criteriaId: 'Frogger Drone Equipped', operator: '>=', criterion: 1 },
      ],
    },
    perUpgradeLevel: [
      { stat: 'Frogger Autofire Interval', operation: 'add', gain: -1.5 },
    ],
    fuelled: [{ stat: 'Frogger Bomb Amount', operation: 'add', gain: 5 }],
    perFuelGrade: [{ stat: 'Frogger Bomb Amount', operation: 'add', gain: 1 }],
    baseFuelDuration: 180,
  },
  {
    id: 'veinseeker',
    name: 'Veinseeker',
    sourceId: 'Veinseeker Drone',
    jsonIndex: 4,
    unlock: { dronePoints: 1000000, obeliskLevel: 19 },
    equipped: [
      {
        stat: 'Vein Spawn Rate',
        operation: 'multiply',
        group: 'Drones',
        gain: 0.1,
      },
    ],
    upgradeSourceId: 'Veinseeker DroneUpgradeLevel',
    upgradeRequirement: {
      mode: 'AND',
      criteria: [
        {
          criteriaId: 'Veinseeker Drone Equipped',
          operator: '>=',
          criterion: 1,
        },
      ],
    },
    perUpgradeLevel: [
      {
        stat: 'Vein Spawn Rate',
        operation: 'multiply',
        group: 'Drones',
        gain: 0.02,
      },
    ],
    fuelled: [
      {
        stat: 'Golden Vein Multiplier',
        operation: 'multiply',
        group: 'Drones',
        gain: 0.5,
      },
    ],
    perFuelGrade: [
      {
        stat: 'Golden Vein Multiplier',
        operation: 'multiply',
        group: 'Drones',
        gain: 0.1,
      },
    ],
    baseFuelDuration: 160,
  },
  {
    id: 'starburst',
    name: 'Starburst',
    sourceId: 'Starburst Drone',
    jsonIndex: 5,
    unlock: { dronePoints: 2500000, obeliskLevel: 23 },
    equipped: [{ stat: 'Star Triple Spawn Chance', operation: 'add', gain: 6 }],
    upgradeSourceId: 'Starburst DroneUpgradeLevel',
    upgradeRequirement: {
      mode: 'AND',
      criteria: [
        {
          criteriaId: 'Starburst Drone Equipped',
          operator: '>=',
          criterion: 1,
        },
      ],
    },
    perUpgradeLevel: [
      { stat: 'Star Triple Spawn Chance', operation: 'add', gain: 1 },
    ],
    fuelled: [
      { stat: 'Star Auto Catch Chance', operation: 'add', gain: 100 },
      {
        stat: 'Star Spawn Rate',
        operation: 'multiply',
        group: 'Drones',
        gain: 0.15,
      },
    ],
    perFuelGrade: [
      {
        stat: 'Star Spawn Rate',
        operation: 'multiply',
        group: 'Drones',
        gain: 0.03,
      },
    ],
    baseFuelDuration: 140,
  },
  {
    id: 'elixir',
    name: 'Elixir',
    sourceId: 'Elixir Drone',
    jsonIndex: 6,
    unlock: { dronePoints: 5000000, obeliskLevel: 23 },
    equipped: [{ stat: 'Elixir Buff Interval', operation: 'add', gain: 360 }],
    upgradeSourceId: 'Elixir DroneUpgradeLevel',
    upgradeRequirement: {
      mode: 'AND',
      criteria: [
        { criteriaId: 'Elixir Drone Equipped', operator: '>=', criterion: 1 },
      ],
    },
    perUpgradeLevel: [
      { stat: 'Elixir Buff Interval', operation: 'add', gain: -15 },
    ],
    fuelled: [{ stat: 'Buff Duration', operation: 'add', gain: 60 }],
    perFuelGrade: [{ stat: 'Buff Duration', operation: 'add', gain: 6 }],
    baseFuelDuration: 210,
  },
  {
    id: 'void',
    name: 'Void',
    sourceId: 'Void Drone',
    jsonIndex: 7,
    unlock: { dronePoints: 10000000, obeliskLevel: 23 },
    equipped: [{ stat: 'Void Portal Chance', operation: 'add', gain: 10 }],
    upgradeSourceId: 'Void DroneUpgradeLevel',
    upgradeRequirement: {
      mode: 'AND',
      criteria: [
        { criteriaId: 'Void Drone Equipped', operator: '>=', criterion: 1 },
      ],
    },
    perUpgradeLevel: [
      { stat: 'Void Portal Chance', operation: 'add', gain: 2 },
    ],
    fuelled: [{ stat: 'Void Portal Base Multi', operation: 'add', gain: 3 }],
    perFuelGrade: [
      { stat: 'Void Portal Base Multi', operation: 'add', gain: 1 },
    ],
    baseFuelDuration: 180,
  },
  {
    id: 'angler',
    name: 'Angler',
    sourceId: 'Angler Drone',
    jsonIndex: 8,
    unlock: { dronePoints: 5000000000, obeliskLevel: 37 },
    equipped: [
      { stat: 'Angler Fishing Ticks', operation: 'add', gain: 2 },
      { stat: 'Angler Fishing Tick Interval', operation: 'add', gain: 1140 },
    ],
    upgradeSourceId: 'Angler DroneUpgradeLevel',
    upgradeRequirement: {
      mode: 'AND',
      criteria: [
        { criteriaId: 'Angler Drone Equipped', operator: '>=', criterion: 1 },
      ],
    },
    perUpgradeLevel: [
      { stat: 'Angler Fishing Tick Interval', operation: 'add', gain: -40 },
    ],
    fuelled: [
      { stat: 'Angler Extra Tick Chance', operation: 'add', gain: 1 },
      { stat: 'Angler Extra Ticks', operation: 'add', gain: 6 },
      { stat: 'Legendary Fish Chance', operation: 'add', gain: 2 },
    ],
    perFuelGrade: [
      { stat: 'Angler Extra Ticks', operation: 'add', gain: 6 },
      { stat: 'Legendary Fish Chance', operation: 'add', gain: 2 },
    ],
    baseFuelDuration: 120,
  },
  {
    id: 'prism',
    name: 'Prism',
    sourceId: 'Prism Drone',
    jsonIndex: 9,
    unlock: { dronePoints: 1.5e19, obeliskLevel: 64 },
    equipped: [{ stat: 'Galactic Floor Chance', operation: 'add', gain: 0.25 }],
    upgradeSourceId: 'Prism DroneUpgradeLevel',
    upgradeRequirement: {
      mode: 'AND',
      criteria: [
        { criteriaId: 'Prism Drone Equipped', operator: '>=', criterion: 1 },
      ],
    },
    perUpgradeLevel: [
      { stat: 'Galactic Floor Chance', operation: 'add', gain: 0.25 },
    ],
    fuelled: [
      { stat: 'Prismatic Floor Chance', operation: 'add', gain: 0.35 },
      {
        stat: 'Prismatic Floor Multiplier',
        operation: 'multiply',
        group: 'Drones',
        gain: 0.05,
      },
    ],
    perFuelGrade: [
      { stat: 'Prismatic Floor Chance', operation: 'add', gain: 0.35 },
      {
        stat: 'Prismatic Floor Multiplier',
        operation: 'multiply',
        group: 'Drones',
        gain: 0.05,
      },
    ],
    baseFuelDuration: 70,
  },
  {
    id: 'minotaur',
    name: 'Minotaur',
    sourceId: 'Minotaur Drone',
    jsonIndex: 10,
    unlock: { dronePoints: 5e24, obeliskLevel: 70 },
    equipped: [
      {
        stat: 'Pickaxe Damage',
        operation: 'multiply',
        group: 'Drones',
        gain: 0.3,
      },
      {
        stat: 'Bomb Damage',
        operation: 'multiply',
        group: 'Drones',
        gain: 0.3,
      },
    ],
    upgradeSourceId: 'Minotaur DroneUpgradeLevel',
    upgradeRequirement: {
      mode: 'AND',
      criteria: [
        { criteriaId: 'Minotaur Drone Equipped', operator: '>=', criterion: 1 },
      ],
    },
    perUpgradeLevel: [
      {
        stat: 'Pickaxe Damage',
        operation: 'multiply',
        group: 'Drones',
        gain: 0.3,
      },
      {
        stat: 'Bomb Damage',
        operation: 'multiply',
        group: 'Drones',
        gain: 0.3,
      },
    ],
    fuelled: [
      {
        stat: 'Void Portal Multiplier',
        operation: 'multiply',
        group: 'Drones',
        gain: 0.0025,
      },
      {
        stat: 'Bomb Recharge Speed',
        operation: 'multiply',
        group: 'Drones',
        gain: 0.0025,
      },
    ],
    perFuelGrade: [
      {
        stat: 'Void Portal Multiplier',
        operation: 'multiply',
        group: 'Drones',
        gain: 0.0025,
      },
      {
        stat: 'Bomb Recharge Speed',
        operation: 'multiply',
        group: 'Drones',
        gain: 0.0025,
      },
    ],
    baseFuelDuration: 65,
  },
] satisfies readonly DroneSuit[];

/** Drone Point upgrades (Drone Upgrades menu). */
export const droneUpgrades = [
  {
    id: 'unlock_drone',
    name: 'Unlock Drone',
    sourceId: 'Unlock Drone',
    maxLevel: 1,
    perLevel: [{ stat: 'Drone Count', operation: 'add', gain: 1 }],
  },
  {
    id: 'drone_damage',
    name: 'Drone Damage (Pickaxe %)',
    sourceId: 'Drone Damage (Pickaxe %)',
    maxLevel: 10,
    perLevel: [{ stat: 'Drone Damage', operation: 'add', gain: 20 }],
  },
  {
    id: 'drone_radius',
    name: 'Drone Radius',
    sourceId: 'Drone Radius',
    maxLevel: 10,
    perLevel: [{ stat: 'Drone Radius', operation: 'add', gain: 12 }],
  },
  {
    id: 'drone_movespeed',
    name: 'Drone Movespeed',
    sourceId: 'Drone Movespeed',
    maxLevel: 10,
    perLevel: [{ stat: 'Drone Move Speed', operation: 'add', gain: 10 }],
  },
  {
    id: 'drone_attack_speed',
    name: 'Drone Attack Speed',
    sourceId: 'Drone Attack Speed',
    maxLevel: 10,
    perLevel: [{ stat: 'Drone Attack Speed', operation: 'add', gain: 10 }],
  },
  {
    id: 'drone_triple_damage_chance',
    name: 'Drone Triple Damage Chance',
    sourceId: 'Drone Triple Damage Chance',
    maxLevel: 15,
    perLevel: [
      { stat: 'Drone Triple Damage Chance', operation: 'add', gain: 2 },
    ],
    unlockObeliskLevel: 1,
  },
  {
    id: 'drone_rapid_fire_chance',
    name: 'Drone Rapid Fire Chance',
    sourceId: 'Drone Rapid Fire Chance',
    maxLevel: 15,
    perLevel: [{ stat: 'Drone Rapid Fire Chance', operation: 'add', gain: 2 }],
    unlockObeliskLevel: 2,
  },
] satisfies readonly DroneUpgrade[];

/** Generator coal upgrades. */
export const coalUpgrades = [
  {
    id: 'coal_production',
    name: 'Coal Production -1s',
    sourceId: 'Coal Production',
    maxLevel: 25,
    generatorLevel: null,
    baseCap: 25,
    perLevel: [{ stat: 'Coal Generation Seconds', operation: 'add', gain: -1 }],
  },
  {
    id: 'fuel_duration',
    name: 'Fuel Duration +1%',
    sourceId: 'Fuel Duration',
    maxLevel: 25,
    generatorLevel: 3,
    baseCap: 25,
    perLevel: [
      {
        stat: 'Coal Fuel Duration Multiplier',
        operation: 'multiply',
        group: 'Drones',
        gain: 0.01,
      },
    ],
  },
  {
    id: 'coal_capacity',
    name: 'Coal Capacity +10%',
    sourceId: 'Coal Capacity',
    maxLevel: 25,
    generatorLevel: 5,
    baseCap: 25,
    perLevel: [
      {
        stat: 'Coal Capacity Multiplier',
        operation: 'multiply',
        group: 'Drones',
        gain: 0.1,
      },
    ],
  },
  {
    id: 'fuel_save_chance',
    name: 'Fuel Save Chance +1%',
    sourceId: 'Fuel Save Chance',
    maxLevel: 25,
    generatorLevel: 8,
    baseCap: 25,
    perLevel: [{ stat: 'Coal Fuel Save Chance', operation: 'add', gain: 1 }],
  },
  {
    id: 'drone_experience_gain',
    name: 'Drone Exp Gain +5%',
    sourceId: 'Drone Experience Gain',
    maxLevel: 25,
    generatorLevel: 12,
    baseCap: 25,
    perLevel: [
      {
        stat: 'Coal Drone Exp Multiplier',
        operation: 'multiply',
        group: 'Drones',
        gain: 0.05,
      },
    ],
  },
  {
    id: 'drone_suit_upgrade_cap',
    name: 'Drone Suit Upgrade Cap +1',
    sourceId: 'Drone Suit Upgrade Cap',
    maxLevel: 7,
    generatorLevel: 15,
    baseCap: 2,
    perLevel: [{ stat: 'Drone Suit Cap', operation: 'add', gain: 1 }],
  },
  {
    id: 'starburst_drone_grade_cap',
    name: 'Starburst Drone Grade Cap +1',
    sourceId: 'Starburst Drone Grade Cap',
    maxLevel: 10,
    generatorLevel: 22,
    baseCap: 10,
    perLevel: [
      { stat: 'Starburst Drone Grade Cap', operation: 'add', gain: 1 },
    ],
  },
  {
    id: 'void_portal_base_multi',
    name: 'Void Portal Base Multi +1%',
    sourceId: 'Void Portal Base Multi',
    maxLevel: 20,
    generatorLevel: 24,
    baseCap: 20,
    perLevel: [
      {
        stat: 'Void Portal Base Multi',
        operation: 'multiply',
        group: 'Drones',
        gain: 0.01,
      },
    ],
  },
  {
    id: 'gleaming_veins_multiplier',
    name: 'Gleaming Veins Multiplier +6%',
    sourceId: 'Gleaming Veins Multiplier',
    maxLevel: 20,
    generatorLevel: 28,
    baseCap: 20,
    perLevel: [
      {
        stat: 'Gleaming Vein Multiplier',
        operation: 'multiply',
        group: 'Drones',
        gain: 0.06,
      },
    ],
  },
  {
    id: 'lootfrog_10x_spawn_chance',
    name: 'Lootfrog 10x Spawn Chance +0.05%',
    sourceId: 'Lootfrog 10x Spawn Chance',
    maxLevel: 20,
    generatorLevel: 29,
    baseCap: 20,
    perLevel: [
      { stat: 'Lootfrog 10x Spawn Chance', operation: 'add', gain: 0.05 },
    ],
  },
  {
    id: 'unlock_drone_infernal_cards',
    name: 'Unlock Drone Infernal Cards',
    sourceId: 'Unlock Drone Infernal Cards',
    maxLevel: 1,
    generatorLevel: 30,
    baseCap: 1,
    perLevel: [
      { stat: 'Unlock Infernal Drone Cards', operation: 'set', gain: 1 },
    ],
  },
  {
    id: 'void_drone_grade_cap',
    name: 'Void Drone Grade Cap +1',
    sourceId: 'Void Drone Grade Cap +1',
    maxLevel: 20,
    generatorLevel: 32,
    baseCap: 20,
    perLevel: [{ stat: 'Void Drone Grade Cap', operation: 'add', gain: 1 }],
  },
  {
    id: 'all_void_portal_multis',
    name: 'All Void Portal Multis +0.50%',
    sourceId: 'All Void Portal Multis +0.50%',
    maxLevel: 20,
    generatorLevel: 33,
    baseCap: 20,
    perLevel: [
      {
        stat: 'Void Portal Multiplier',
        operation: 'multiply',
        group: 'Drones',
        gain: 0.005,
      },
    ],
  },
  {
    id: 'gems_from_lootfrogs',
    name: 'Gems from Lootfrogs +10%',
    sourceId: 'Gems from Lootfrogs +10%',
    maxLevel: 20,
    generatorLevel: 33,
    baseCap: 20,
    perLevel: [{ stat: 'Gems from Lootfrogs', operation: 'add', gain: 10 }],
  },
  {
    id: 'lootbug_loot_multi',
    name: 'Lootbug Loot Multi +0.75%',
    sourceId: 'Lootbug Loot Multi +0.75%',
    maxLevel: 20,
    generatorLevel: 34,
    baseCap: 20,
    perLevel: [
      {
        stat: 'Lootbug Loot Multiplier',
        operation: 'multiply',
        group: 'Drones',
        gain: 0.0075,
      },
    ],
  },
  {
    id: 'unlock_spell_bug_magnet',
    name: 'Unlock Spell: Bug Magnet',
    sourceId: null,
    maxLevel: 1,
    generatorLevel: 34,
    baseCap: 1,
    perLevel: [],
  },
] satisfies readonly CoalUpgrade[];

/** Enhancements bought outside the Drones menu that add fuelled effects to a suit. */
export const droneEnhancements = [
  {
    id: 'midas_enhancement',
    suit: 'midas',
    sourceId: 'Midas Drone Enhancement',
    unlockMenu: 'Fishing',
    fuelled: [
      {
        stat: 'All Star Multiplier',
        operation: 'multiply',
        group: 'Drones',
        gain: 0.005,
      },
    ],
    perFuelGrade: [
      {
        stat: 'All Star Multiplier',
        operation: 'multiply',
        group: 'Drones',
        gain: 0.005,
      },
    ],
  },
  {
    id: 'frogger_enhancement',
    suit: 'frogger',
    sourceId: 'Frogger Drone Enhancement',
    unlockMenu: 'Stargazing',
    fuelled: [{ stat: 'Lootfrog Spawn Chance', operation: 'add', gain: 0 }],
    perFuelGrade: [
      { stat: 'Lootfrog Spawn Chance', operation: 'add', gain: 0.003 },
    ],
  },
] satisfies readonly DroneEnhancement[];

/** Elixir suit buffs; one is picked at random from those whose requirement is met. */
export const elixirBuffs = [
  {
    id: '2x_game_speed',
    name: '2x Game Speed',
    sourceId: '2x Game Speed',
    duration: 120,
    realTime: false,
    effects: [
      { stat: 'Game Speed Multiplier', operation: 'multiply', gain: 1 },
    ],
    durationExcludesOwnEffect: true,
  },
  {
    id: '10x_bomb_recharge',
    name: '10x Bomb Recharge',
    sourceId: '10x Bomb Recharge',
    duration: 60,
    realTime: false,
    effects: [{ stat: 'Bomb Recharge Speed', operation: 'multiply', gain: 9 }],
  },
  {
    id: '3x_coal_production_speed',
    name: '3x Coal Production Speed',
    sourceId: '3x Coal Production Speed',
    duration: 240,
    realTime: false,
    effects: [
      { stat: 'Coal Production Speed', operation: 'multiply', gain: 2 },
    ],
  },
  {
    id: '2x_ore',
    name: '2x Ore',
    sourceId: '2x Ore',
    duration: 180,
    realTime: false,
    effects: [
      { stat: 'Ore Income Multiplier', operation: 'multiply', gain: 1 },
    ],
  },
  {
    id: '3x_vein_spawn_rate',
    name: '3x Vein Spawn Rate',
    sourceId: '3x Vein Spawn Rate',
    duration: 180,
    realTime: false,
    effects: [{ stat: 'Vein Spawn Rate', operation: 'multiply', gain: 2 }],
  },
  {
    id: '100_percent_star_autocatch',
    name: '100% Star Auto-Catch',
    sourceId: '100% Star Auto-Catch',
    duration: 300,
    realTime: false,
    effects: [{ stat: 'Star Auto Catch Chance', operation: 'add', gain: 100 }],
    requirement: {
      mode: 'AND',
      criteria: [
        {
          criteriaMenu: 'Stargazing',
          criteriaId: 'Star Auto Catch Chance',
          operator: '<',
          criterion: 75,
        },
      ],
    },
    replacedBy: '3x_experience',
  },
  {
    id: '2x_star_spawn_rate',
    name: '2x Star Spawn Rate',
    sourceId: '2x Star Spawn Rate',
    duration: 180,
    realTime: false,
    effects: [{ stat: 'Star Spawn Rate', operation: 'multiply', gain: 1 }],
  },
  {
    id: '3x_experience',
    name: '3x Experience',
    sourceId: '3x Experience',
    duration: 240,
    realTime: false,
    effects: [{ stat: 'Experience Gain', operation: 'multiply', gain: 2 }],
  },
  {
    id: '3x_super_star_spawn_rate',
    name: '3x Super Star Spawn Rate',
    sourceId: '3x Super Star Spawn Rate',
    duration: 180,
    realTime: false,
    effects: [
      { stat: 'Super Star Spawn Multiplier', operation: 'multiply', gain: 2 },
    ],
  },
  {
    id: '3x_fishing_tick_speed',
    name: '3x Fishing Tick Speed',
    sourceId: '3x Fishing Tick Speed',
    duration: 120,
    realTime: true,
    effects: [{ stat: 'Tick Speed', operation: 'multiply', gain: 2 }],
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
] satisfies readonly ElixirBuff[];

/** Stats that count only while the given suit is equipped. */
export const droneStatGates = [
  { stat: 'Void Portal Chance', suit: 'void' },
  { stat: 'Elixir Buff Interval', suit: 'elixir' },
  { stat: 'Angler Fishing Tick Interval', suit: 'angler' },
] satisfies readonly DroneStatGate[];

/** Maximum fuel grade per suit: base plus every listed source. */
export const droneGradeCaps = [
  {
    suit: 'bomb_bear',
    maxGrade: 40,
    base: 10,
    sources: [
      { menu: 'Archaeology', source: 'Dionysus', amount: 5 },
      { menu: 'Cards', source: 'Card', amount: 10 },
      { menu: 'Fishing', source: 'Blackened Basker Tier 1 Tribute', amount: 5 },
      { menu: 'Stargazing', source: 'Black Hole Level 9', amount: 10 },
    ],
  },
  {
    suit: 'chain_bomber',
    maxGrade: 257,
    base: 10,
    sources: [
      { menu: 'Archaeology', source: 'Dionysus', amount: 5 },
      { menu: 'Cards', source: 'Card', amount: 10 },
      { menu: 'Construct', source: 'Statue of Rodentia', amount: 108 },
      { menu: 'Fishing', source: 'Blackened Basker Tier 1 Tribute', amount: 5 },
      { menu: 'Pets', source: 'Totem Pet Quest Skin', amount: 24 },
      { menu: 'Pets', source: 'Rhino Pet', amount: 60 },
      { menu: 'Skill-Tree', source: 'I Buried It Here Skill', amount: 15 },
      { menu: 'Stargazing', source: 'Phoenix', amount: 20 },
    ],
  },
  {
    suit: 'midas',
    maxGrade: 150,
    base: 10,
    sources: [
      { menu: 'Archaeology', source: 'Dionysus', amount: 5 },
      { menu: 'Cards', source: 'Card', amount: 10 },
      { menu: 'Construct', source: 'Platinized Statue of Warmth', amount: 25 },
      { menu: 'Fishing', source: 'Tier 2 Notice Upgrade', amount: 25 },
      { menu: 'Fishing', source: 'Blackened Basker Tier 1 Tribute', amount: 5 },
      { menu: 'Stargazing', source: 'Phoenix', amount: 20 },
      { menu: 'Arcanist', source: 'Midas Drone Grade Cap +2', amount: 50 },
    ],
  },
  {
    suit: 'frogger',
    maxGrade: 54,
    base: 10,
    sources: [
      { menu: 'Archaeology', source: 'Dionysus', amount: 5 },
      { menu: 'Cards', source: 'Card', amount: 10 },
      { menu: 'Construct', source: 'Statue of Antagonism', amount: 18 },
      { menu: 'Fishing', source: 'Blackened Basker Tier 1 Tribute', amount: 5 },
      { menu: 'Skill-Tree', source: 'Frog Frenzy Skill', amount: 6 },
    ],
  },
  {
    suit: 'veinseeker',
    maxGrade: 166,
    base: 10,
    sources: [
      { menu: 'Archaeology', source: 'Dionysus', amount: 5 },
      { menu: 'Cards', source: 'Card', amount: 10 },
      { menu: 'Construct', source: 'Statue of Fallacy', amount: 54 },
      { menu: 'Fishing', source: 'Tier 2 Notice Upgrade', amount: 30 },
      { menu: 'Fishing', source: 'Blackened Basker Tier 1 Tribute', amount: 5 },
      { menu: 'Stargazing', source: 'Phoenix', amount: 20 },
      { menu: 'Workshop', source: 'World 4 Workshop Upgrade', amount: 32 },
    ],
  },
  {
    suit: 'starburst',
    maxGrade: 60,
    base: 10,
    sources: [
      { menu: 'Archaeology', source: 'Dionysus', amount: 5 },
      { menu: 'Cards', source: 'Card', amount: 10 },
      { menu: 'Drones', source: 'Starburst Drone Grade Cap +1', amount: 10 },
      { menu: 'Fishing', source: 'Blackened Basker Tier 1 Tribute', amount: 5 },
      { menu: 'Stargazing', source: 'Phoenix', amount: 20 },
    ],
  },
  {
    suit: 'elixir',
    maxGrade: 45,
    base: 10,
    sources: [
      { menu: 'Archaeology', source: 'Dionysus', amount: 5 },
      { menu: 'Cards', source: 'Card', amount: 10 },
      { menu: 'Fishing', source: 'Blackened Basker Tier 1 Tribute', amount: 5 },
      { menu: 'Floors', source: 'World Quest', amount: 5 },
      { menu: 'Stargazing', source: 'Super Star Upgrade', amount: 10 },
    ],
  },
  {
    suit: 'void',
    maxGrade: 157,
    base: 10,
    sources: [
      { menu: 'Archaeology', source: 'Dionysus', amount: 5 },
      { menu: 'Archaeology', source: 'Nyx', amount: 20 },
      { menu: 'Cards', source: 'Card', amount: 10 },
      { menu: 'Construct', source: 'Statue of Semblance', amount: 30 },
      { menu: 'Drones', source: 'Void Drone Grade Cap +1', amount: 20 },
      {
        menu: 'Fishing',
        source: 'Glacial Shellstealer Tier 2 Tribute',
        amount: 15,
      },
      { menu: 'Fishing', source: 'Blackened Basker Tier 1 Tribute', amount: 5 },
      { menu: 'Skill-Tree', source: 'Call Of The Void Skill', amount: 12 },
      { menu: 'Skill-Tree', source: 'Portal Schmortal Skill', amount: 20 },
      { menu: 'Stargazing', source: 'Super Star Upgrade', amount: 10 },
    ],
  },
  {
    suit: 'angler',
    maxGrade: 42,
    base: 10,
    sources: [
      { menu: 'Archaeology', source: 'Dionysus', amount: 5 },
      { menu: 'Cards', source: 'Card', amount: 10 },
      { menu: 'Fishing', source: 'Blackened Basker Tier 1 Tribute', amount: 5 },
      { menu: 'Pets', source: 'Mr Nibbles Pet Quest Skin', amount: 12 },
    ],
  },
  {
    suit: 'prism',
    maxGrade: 50,
    base: 10,
    sources: [
      { menu: 'Archaeology', source: 'Dionysus', amount: 5 },
      { menu: 'Archaeology', source: 'Mnemosyne', amount: 5 },
      { menu: 'Cards', source: 'Card', amount: 10 },
      { menu: 'Challenges', source: 'Divine Challenge Reward', amount: 5 },
      { menu: 'Construct', source: 'Statue of Semblance', amount: 10 },
      { menu: 'Fishing', source: 'Blackened Basker Tier 1 Tribute', amount: 5 },
    ],
  },
  {
    suit: 'minotaur',
    maxGrade: 45,
    base: 10,
    sources: [
      { menu: 'Archaeology', source: 'Dionysus', amount: 5 },
      { menu: 'Cards', source: 'Card', amount: 10 },
      { menu: 'Challenges', source: 'Divine Challenge Reward', amount: 3 },
      { menu: 'Construct', source: 'Gilded Statue of Semblance', amount: 9 },
      { menu: 'Fishing', source: 'Blackened Basker Tier 1 Tribute', amount: 5 },
      { menu: 'Skill-Tree', source: 'Mess With The Bull Skill', amount: 3 },
    ],
  },
] satisfies readonly DroneGradeCap[];

/** Drone fuel: unlock and the price of one fuel at the generator (before the Hephaestus idol). */
export const droneFuel = {
  unlockObeliskLevel: 18,
  cost: [
    { resource: 'Coal', amount: 50 },
    { resource: 'Gems', amount: 5 },
  ],
} satisfies DroneFuel;
