import type { CostSpec } from '../schema/cost';
import type { WikiSource } from '../schema/source';

// Extracted from the {{CostTable}} calls on Drones/Costs. The 11 suit tables repeated on the
// Drones article are identical.

export const source = {
  page: 'Drones/Costs',
  revid: 32835,
  permalink: 'https://shminer.miraheze.org/w/index.php?oldid=32835',
  fetched: '2026-11-28',
  gameVersion: null,
} as const satisfies WikiSource;

/** Drone Point upgrades, keyed by `droneUpgrades` id. Paid in Drone Points. */
export const droneUpgradeCosts = {
  unlock_drone: {
    maxLevel: 1,
    resources: [{ resource: 'Drone Points', base: 1 }],
    scaling: { type: 'linear', scaling: 1 },
    rounding: 'floor',
  },
  drone_damage: {
    maxLevel: 10,
    resources: [{ resource: 'Drone Points', base: 5 }],
    scaling: {
      type: 'formula',
      scaling: 1.45,
      scalingPerLevel: 0,
      exponentOffset: 0,
    },
    rounding: 'floor',
  },
  drone_radius: {
    maxLevel: 10,
    resources: [{ resource: 'Drone Points', base: 5 }],
    scaling: {
      type: 'formula',
      scaling: 1.45,
      scalingPerLevel: 0,
      exponentOffset: 0,
    },
    rounding: 'floor',
  },
  drone_movespeed: {
    maxLevel: 10,
    resources: [{ resource: 'Drone Points', base: 5 }],
    scaling: {
      type: 'formula',
      scaling: 1.45,
      scalingPerLevel: 0,
      exponentOffset: 0,
    },
    rounding: 'floor',
  },
  drone_attack_speed: {
    maxLevel: 10,
    resources: [{ resource: 'Drone Points', base: 5 }],
    scaling: {
      type: 'formula',
      scaling: 1.45,
      scalingPerLevel: 0,
      exponentOffset: 0,
    },
    rounding: 'floor',
  },
  drone_triple_damage_chance: {
    maxLevel: 15,
    resources: [{ resource: 'Drone Points', base: 5 }],
    scaling: {
      type: 'formula',
      scaling: 1.6,
      scalingPerLevel: 0,
      exponentOffset: 0,
    },
    rounding: 'floor',
  },
  drone_rapid_fire_chance: {
    maxLevel: 15,
    resources: [{ resource: 'Drone Points', base: 5 }],
    scaling: {
      type: 'formula',
      scaling: 1.7,
      scalingPerLevel: 0,
      exponentOffset: 0,
    },
    rounding: 'floor',
  },
} satisfies Record<string, CostSpec>;

/** Suit upgrade levels, keyed by `droneSuits` id. Paid in Drone Points. */
export const droneSuitUpgradeCosts = {
  bomb_bear: {
    maxLevel: 15,
    resources: [
      {
        resource: 'Drone Points',
        base: 60,
        costOverrides: [
          { level: 11, cost: 3300 },
          { level: 12, cost: 5760 },
          { level: 13, cost: 8580 },
          { level: 14, cost: 11760 },
          { level: 15, cost: 15300 },
        ],
      },
    ],
    scaling: { type: 'linear', scaling: 60 },
    rounding: 'floor',
  },
  chain_bomber: {
    maxLevel: 15,
    resources: [
      {
        resource: 'Drone Points',
        base: 150,
        costOverrides: [
          { level: 11, cost: 8250 },
          { level: 12, cost: 14400 },
          { level: 13, cost: 21450 },
          { level: 14, cost: 29400 },
          { level: 15, cost: 38250 },
        ],
      },
    ],
    scaling: { type: 'linear', scaling: 150 },
    rounding: 'floor',
  },
  midas: {
    maxLevel: 15,
    resources: [
      {
        resource: 'Drone Points',
        base: 300,
        costOverrides: [
          { level: 11, cost: 16500 },
          { level: 12, cost: 28800 },
          { level: 13, cost: 42900 },
          { level: 14, cost: 58800 },
          { level: 15, cost: 76500 },
        ],
      },
    ],
    scaling: { type: 'linear', scaling: 300 },
    rounding: 'floor',
  },
  frogger: {
    maxLevel: 15,
    resources: [
      {
        resource: 'Drone Points',
        base: 480,
        costOverrides: [
          { level: 11, cost: 26400 },
          { level: 12, cost: 46080 },
          { level: 13, cost: 68640 },
          { level: 14, cost: 94080 },
          { level: 15, cost: 122400 },
        ],
      },
    ],
    scaling: { type: 'linear', scaling: 480 },
    rounding: 'floor',
  },
  veinseeker: {
    maxLevel: 15,
    resources: [
      {
        resource: 'Drone Points',
        base: 100000,
        costOverrides: [
          { level: 11, cost: 5500000 },
          { level: 12, cost: 9600000 },
          { level: 13, cost: 14300000 },
          { level: 14, cost: 19600000 },
          { level: 15, cost: 25500000 },
        ],
      },
    ],
    scaling: { type: 'linear', scaling: 100000 },
    rounding: 'floor',
  },
  starburst: {
    maxLevel: 15,
    resources: [
      {
        resource: 'Drone Points',
        base: 200000,
        costOverrides: [
          { level: 11, cost: 11000000 },
          { level: 12, cost: 19200000 },
          { level: 13, cost: 28600000 },
          { level: 14, cost: 39200000 },
          { level: 15, cost: 51000000 },
        ],
      },
    ],
    scaling: { type: 'linear', scaling: 200000 },
    rounding: 'floor',
  },
  elixir: {
    maxLevel: 15,
    resources: [
      {
        resource: 'Drone Points',
        base: 500000,
        costOverrides: [
          { level: 11, cost: 27500000 },
          { level: 12, cost: 48000000 },
          { level: 13, cost: 71500000 },
          { level: 14, cost: 98000000 },
          { level: 15, cost: 127500000 },
        ],
      },
    ],
    scaling: { type: 'linear', scaling: 500000 },
    rounding: 'floor',
  },
  void: {
    maxLevel: 15,
    resources: [
      {
        resource: 'Drone Points',
        base: 1000000,
        costOverrides: [
          { level: 11, cost: 55000000 },
          { level: 12, cost: 96000000 },
          { level: 13, cost: 143000000 },
          { level: 14, cost: 196000000 },
          { level: 15, cost: 255000000 },
        ],
      },
    ],
    scaling: { type: 'linear', scaling: 1000000 },
    rounding: 'floor',
  },
  angler: {
    maxLevel: 15,
    resources: [
      {
        resource: 'Drone Points',
        base: 1000000000,
        costOverrides: [
          { level: 11, cost: 55000000000 },
          { level: 12, cost: 96000000000 },
          { level: 13, cost: 143000000000 },
          { level: 14, cost: 196000000000 },
          { level: 15, cost: 255000000000 },
        ],
      },
    ],
    scaling: { type: 'linear', scaling: 1000000000 },
    rounding: 'floor',
  },
  prism: {
    maxLevel: 15,
    resources: [{ resource: 'Drone Points', base: 3e18 }],
    scaling: { type: 'linear', scaling: 3e18 },
    rounding: 'floor',
  },
  minotaur: {
    maxLevel: 15,
    resources: [
      {
        resource: 'Drone Points',
        base: 5e23,
        costOverrides: [
          { level: 11, cost: 2.75e25 },
          { level: 12, cost: 4.8e25 },
          { level: 13, cost: 7.15e25 },
          { level: 14, cost: 9.8e25 },
          { level: 15, cost: 1.27e26 },
        ],
      },
    ],
    scaling: { type: 'linear', scaling: 5e23 },
    rounding: 'round',
  },
} satisfies Record<string, CostSpec>;

/** Generator levels 2–40 (level 1 is owned), paid in Fuel. */
export const generatorLevelCosts = {
  maxLevel: 40,
  startingLevelOffset: 1,
  resources: [
    {
      resource: 'Fuel',
      base: 1,
      costOverrides: [
        { level: 3, cost: 2 },
        { level: 4, cost: 4 },
        { level: 5, cost: 6 },
        { level: 6, cost: 9 },
        { level: 7, cost: 12 },
        { level: 8, cost: 17 },
        { level: 9, cost: 24 },
        { level: 10, cost: 33 },
        { level: 13, cost: 97 },
        { level: 14, cost: 141 },
        { level: 16, cost: 305 },
        { level: 17, cost: 452 },
        { level: 18, cost: 672 },
        { level: 19, cost: 1002 },
        { level: 20, cost: 1495 },
        { level: 21, cost: 2235 },
        { level: 22, cost: 3345 },
        { level: 23, cost: 5008 },
        { level: 24, cost: 7503 },
        { level: 25, cost: 11200 },
        { level: 26, cost: 16900 },
      ],
    },
  ],
  scaling: {
    type: 'exponential',
    scaling: 1,
    scalingOverrides: [
      { level: 10, scaling: 1.43 },
      { level: 12, scaling: 1.47 },
      { level: 16, scaling: 1.486 },
      { level: 17, scaling: 1.495 },
      { level: 18, scaling: 1.4995 },
      { level: 25, scaling: 1.5 },
      { level: 27, scaling: 1.498 },
      { level: 30, scaling: 1.5 },
    ],
  },
  rounding: 'floor',
} satisfies CostSpec;

/** Coal upgrades, keyed by `coalUpgrades` id. Paid in Coal. */
export const coalUpgradeCosts = {
  coal_production: {
    maxLevel: 25,
    resources: [{ resource: 'Coal', base: 500 }],
    scaling: { type: 'linear', scaling: 500 },
    rounding: 'floor',
  },
  fuel_duration: {
    maxLevel: 25,
    resources: [{ resource: 'Coal', base: 750 }],
    scaling: { type: 'linear', scaling: 750 },
    rounding: 'floor',
  },
  coal_capacity: {
    maxLevel: 25,
    resources: [{ resource: 'Coal', base: 1000 }],
    scaling: { type: 'linear', scaling: 1000 },
    rounding: 'floor',
  },
  fuel_save_chance: {
    maxLevel: 25,
    resources: [{ resource: 'Coal', base: 1500 }],
    scaling: { type: 'linear', scaling: 1500 },
    rounding: 'floor',
  },
  drone_experience_gain: {
    maxLevel: 25,
    resources: [{ resource: 'Coal', base: 3000 }],
    scaling: { type: 'linear', scaling: 3000 },
    rounding: 'floor',
  },
  drone_suit_upgrade_cap: {
    maxLevel: 7,
    resources: [
      {
        resource: 'Coal',
        base: 20000,
        costOverrides: [
          { level: 2, cost: 40000 },
          { level: 3, cost: 37500 },
        ],
      },
    ],
    scaling: { type: 'linear', scaling: 12500 },
    rounding: 'floor',
  },
  starburst_drone_grade_cap: {
    maxLevel: 10,
    resources: [{ resource: 'Coal', base: 80000 }],
    scaling: { type: 'linear', scaling: 6000 },
    rounding: 'floor',
  },
  void_portal_base_multi: {
    maxLevel: 20,
    resources: [{ resource: 'Coal', base: 90000 }],
    scaling: { type: 'linear', scaling: 6500 },
    rounding: 'floor',
  },
  gleaming_veins_multiplier: {
    maxLevel: 20,
    resources: [{ resource: 'Coal', base: 103000 }],
    scaling: { type: 'linear', scaling: 7000 },
    rounding: 'floor',
  },
  lootfrog_10x_spawn_chance: {
    maxLevel: 20,
    resources: [{ resource: 'Coal', base: 105000 }],
    scaling: { type: 'linear', scaling: 7000 },
    rounding: 'floor',
  },
  unlock_drone_infernal_cards: {
    maxLevel: 1,
    resources: [{ resource: 'Coal', base: 175000 }],
    scaling: { type: 'linear', scaling: 17500 },
    rounding: 'floor',
  },
  void_drone_grade_cap: {
    maxLevel: 20,
    resources: [{ resource: 'Coal', base: 120000 }],
    scaling: { type: 'linear', scaling: 7500 },
    rounding: 'floor',
  },
  all_void_portal_multis: {
    maxLevel: 20,
    resources: [{ resource: 'Coal', base: 130000 }],
    scaling: { type: 'linear', scaling: 8000 },
    rounding: 'floor',
  },
  gems_from_lootfrogs: {
    maxLevel: 20,
    resources: [{ resource: 'Coal', base: 140000 }],
    scaling: { type: 'linear', scaling: 8500 },
    rounding: 'floor',
  },
  lootbug_loot_multi: {
    maxLevel: 20,
    resources: [{ resource: 'Coal', base: 150000 }],
    scaling: { type: 'linear', scaling: 9000 },
    rounding: 'floor',
  },
  unlock_spell_bug_magnet: {
    maxLevel: 1,
    resources: [{ resource: 'Coal', base: 280000 }],
    scaling: { type: 'linear', scaling: 0 },
    rounding: 'floor',
  },
} satisfies Record<string, CostSpec>;
