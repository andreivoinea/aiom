import type { WikiSource } from '../schema/source';
import type { FounderJackpot, FounderTier, SupplyDrop } from './schema';

// Extracted from the Founder article (VIP tiers, drops per hour, supply drops, jackpots).

export const source = {
  page: 'Founder',
  revid: 32612,
  permalink: 'https://shminer.miraheze.org/w/index.php?oldid=32612',
  fetched: '2026-11-28',
  gameVersion: '2.2.23',
} as const satisfies WikiSource;

/** VIP Lounge tiers; a tier's effect grows by `perTier` for every later tier reached. */
export const founderTiers = [
  {
    tier: 1,
    points: 960,
    effect: 'Founder Supply Drop',
    base: 60,
    unit: 'min',
    perTier: -2,
    atTier13: 36,
    dropsPerHourMultiplier: 1,
  },
  {
    tier: 2,
    points: 1440,
    effect: 'Double Supply Drop Chance',
    base: 12,
    unit: '%',
    perTier: 6,
    atTier13: 78,
    dropsPerHourMultiplier: 1.1586,
  },
  {
    tier: 3,
    points: 2080,
    effect: '10x Craft Chance',
    base: 2,
    unit: '%',
    perTier: 1,
    atTier13: 12,
    dropsPerHourMultiplier: 1.2643,
  },
  {
    tier: 4,
    points: 2880,
    effect: 'Bomb Of Plenty Multiplier',
    base: 2,
    unit: 'x',
    perTier: 1,
    atTier13: 11,
    dropsPerHourMultiplier: 1.3778,
  },
  {
    tier: 5,
    points: 3920,
    effect: 'Golden Lootbug Chance',
    base: 6,
    unit: '%',
    perTier: 3,
    atTier13: 30,
    dropsPerHourMultiplier: 1.5,
  },
  {
    tier: 6,
    points: 5360,
    effect: 'Banked Freebies',
    base: 4,
    unit: '',
    perTier: 2,
    atTier13: 18,
    dropsPerHourMultiplier: 1.632,
  },
  {
    tier: 7,
    points: 7440,
    effect: 'Triple Supply Drop Chance',
    base: 16,
    unit: '%',
    perTier: 8,
    atTier13: 64,
    dropsPerHourMultiplier: 2.343,
  },
  {
    tier: 8,
    points: 9920,
    effect: 'Gems From Freebie',
    base: 2,
    unit: '',
    perTier: 1,
    atTier13: 7,
    dropsPerHourMultiplier: 2.857,
  },
  {
    tier: 9,
    points: 12480,
    effect: 'Rainbow Floor Chance',
    base: 1,
    unit: '%',
    perTier: 1,
    atTier13: 5,
    dropsPerHourMultiplier: 3.444,
  },
  {
    tier: 10,
    points: 16000,
    effect: 'Game Speed',
    base: 10,
    unit: '%',
    perTier: 1,
    atTier13: 13,
    dropsPerHourMultiplier: 4.1143,
  },
  {
    tier: 11,
    points: 21600,
    effect: 'Golden Supply Drop Chance',
    base: 10,
    unit: '%',
    perTier: 2,
    atTier13: 14,
    dropsPerHourMultiplier: 6.8326,
  },
  {
    tier: 12,
    points: 28800,
    effect: 'Gem Bomb Gem Chance',
    base: 0.5,
    unit: '%',
    perTier: 0.25,
    atTier13: 0.75,
    dropsPerHourMultiplier: 8.5211,
  },
  {
    tier: 13,
    points: 40000,
    effect: 'Stonks Chance',
    base: 0.25,
    unit: '%',
    perTier: null,
    atTier13: 0.25,
    dropsPerHourMultiplier: 10.5518,
  },
] satisfies readonly FounderTier[];

/** One Founder Supply Drop crate. */
export const supplyDrops = [
  { id: 'gems', amount: { kind: 'per_world', resource: 'Gems', amount: 10 } },
  {
    id: 'item_chests',
    amount: { kind: 'per_world', resource: 'Item Chests', amount: 2 },
  },
  {
    id: 'relic_chests',
    amount: { kind: 'per_world', resource: 'Relic Chests', amount: 1 },
  },
  {
    id: '2x_ore_income',
    amount: { kind: 'buff_per_world', buff: '2x Ore Income', minutes: 5 },
  },
  {
    id: '2x_game_speed',
    amount: { kind: 'buff_per_world', buff: '2x Game Speed', minutes: 5 },
  },
  {
    id: '3x_vein_spawn_rate',
    amount: { kind: 'buff_per_world', buff: '3x Vein Spawn Rate', minutes: 5 },
    requirement: {
      mode: 'AND',
      criteria: [
        {
          criteriaMenu: 'Construct',
          criteriaId: 'Stone Veins',
          operator: '>=',
          criterion: 1,
        },
      ],
    },
  },
  {
    id: 'cherry_charges',
    amount: {
      kind: 'per_world_obelisk',
      resource: 'Cherry Bomb Charges',
      amount: 5,
      min: 50,
    },
    requirement: {
      mode: 'AND',
      criteria: [
        {
          criteriaMenu: 'Bombs',
          criteriaId: 'Cherry Bomb',
          operator: '>=',
          criterion: 1,
        },
      ],
    },
  },
  {
    id: 'fuel',
    amount: { kind: 'per_world', resource: 'Fuel', amount: 1 },
    requirement: {
      mode: 'AND',
      criteria: [
        {
          criteriaMenu: 'Drones',
          criteriaId: 'Generator',
          operator: '>=',
          criterion: 1,
        },
      ],
    },
  },
  {
    id: '2x_star_spawn_rate',
    amount: { kind: 'buff_per_world', buff: '2x Star Spawn Rate', minutes: 4 },
    requirement: {
      mode: 'AND',
      criteria: [
        {
          criteriaMenu: 'Stargazing',
          criteriaId: 'Telescope',
          operator: '>=',
          criterion: 1,
        },
      ],
    },
  },
  {
    id: '100_percent_auto_catch',
    amount: { kind: 'buff_per_world', buff: '100% Auto-Catch', minutes: 8 },
    requirement: {
      mode: 'AND',
      criteria: [
        {
          criteriaMenu: 'Stargazing',
          criteriaId: 'Telescope',
          operator: '>=',
          criterion: 1,
        },
        {
          criteriaMenu: 'Stargazing',
          criteriaId: 'Star Auto Catch Chance',
          operator: '<',
          criterion: 100,
        },
      ],
    },
  },
  {
    id: '3x_exp_gain',
    amount: { kind: 'buff_per_world', buff: '3x Exp Gain', minutes: 5 },
    requirement: {
      mode: 'AND',
      criteria: [
        {
          criteriaMenu: 'Stargazing',
          criteriaId: 'Star Auto Catch Chance',
          operator: '>=',
          criterion: 100,
        },
      ],
    },
  },
  {
    id: 'archaeology_banked_seconds',
    amount: {
      kind: 'per_highest_stage',
      resource: 'Archaeology Banked Seconds',
      perStage: 3,
      amount: 50,
    },
    requirement: {
      mode: 'AND',
      criteria: [
        {
          criteriaMenu: 'Archaeology',
          criteriaId: 'Unlocked',
          operator: '>=',
          criterion: 1,
        },
      ],
    },
  },
  {
    id: 'fishing_ticks',
    amount: { kind: 'per_world_tick', resource: 'Fishing Ticks', seconds: 150 },
    requirement: {
      mode: 'AND',
      criteria: [
        {
          criteriaMenu: 'Fishing',
          criteriaId: 'Unlocked',
          operator: '>=',
          criterion: 1,
        },
      ],
    },
  },
] satisfies readonly SupplyDrop[];

/** HWM by highest world reached (index 0 = World 1). */
export const highestWorldMultiplier = [1, 2, 4, 25] satisfies readonly number[];

/** Rolled on collecting a supply drop. */
export const supplyDropJackpots = [
  { id: 'gems', chance: 0.01, rewards: [{ kind: 'obelisk_gems' }] },
  {
    id: 'relic_chests',
    chance: 0.002,
    rewards: [{ kind: 'obelisk_relic_chests' }],
  },
  {
    id: 'frogspawn',
    chance: 0.002,
    rewards: [{ kind: 'fixed', resource: 'Frogspawn', amount: 5 }],
    requirement: {
      mode: 'AND',
      criteria: [
        {
          criteriaMenu: 'Lootfrogs',
          criteriaId: 'Unlocked',
          operator: '>=',
          criterion: 1,
        },
      ],
    },
  },
  {
    id: 'sushi',
    chance: 0.0013333333333333333,
    rewards: [{ kind: 'fixed', resource: 'Sushi', amount: 100 }],
    requirement: {
      mode: 'AND',
      criteria: [
        {
          criteriaMenu: 'Fishing',
          criteriaId: 'Unlocked',
          operator: '>=',
          criterion: 1,
        },
      ],
    },
  },
  {
    id: 'frogurt',
    chance: 0.0009000900090009,
    rewards: [{ kind: 'fixed', resource: 'Frogurt', amount: 10 }],
    requirement: {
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
  },
  {
    id: 'gifts',
    chance: 0.0008103727714748784,
    rewards: [{ kind: 'fixed', resource: 'Gifts', amount: 10 }],
  },
  {
    id: 'cosmic_candy',
    chance: 0.0007072135785007072,
    rewards: [{ kind: 'fixed', resource: 'Cosmic Candy', amount: 10 }],
    requirement: {
      mode: 'AND',
      criteria: [
        {
          criteriaMenu: 'Obelisk',
          criteriaId: 'Level',
          operator: '>=',
          criterion: 60,
        },
      ],
    },
  },
  {
    id: 'buttery_lobster',
    chance: 0.0006666666666666666,
    rewards: [{ kind: 'fixed', resource: 'Buttery Lobster', amount: 5 }],
  },
  {
    id: 'mythic_chest',
    chance: 0.0005,
    rewards: [{ kind: 'fixed', resource: 'Mythic Chests', amount: 1 }],
  },
  {
    id: 'divine',
    chance: 1.4348025711662075e-5,
    rewards: [
      { kind: 'fixed', resource: 'Divine Chests', amount: 1 },
      { kind: 'fixed', resource: 'Relic Chests', amount: 100 },
      { kind: 'fixed', resource: 'Gems', amount: 1000 },
    ],
  },
] satisfies readonly FounderJackpot[];

/** Loot multiplier of a golden crate (tier 11+). */
export const goldenSupplyDropMultiplier = 5 satisfies number;
