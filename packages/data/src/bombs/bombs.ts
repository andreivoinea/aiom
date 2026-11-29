// Generated from the local wiki dump by tools/wp-b1 (outside the repo); edit the generator, not this file.
import { wikiSource } from '../schema/source';
import type { Bomb, BombFiringMode, BombRechargeWeights } from './schema';

/**
 * Ids, export indices, damage multipliers and effect lines: User:Painezor/Bombs/Data. Cooldowns,
 * unlocks and mechanics: Bombs (D10).
 */
export const bombsSources = [
  wikiSource('Bombs', 32863, '2.2.23'),
  wikiSource('User:Painezor/Bombs/Data', 29636, null),
] as const;

export const bombs = [
  {
    id: 'basic_bomb',
    sourceId: 'Basic Bomb',
    jsonIndex: 0,
    baseCooldownSeconds: 30,
    baseDamageMultiplier: 1,
    unlock: 'default',
  },
  {
    id: 'chain_bomb',
    sourceId: 'Chain Bomb',
    jsonIndex: 1,
    baseCooldownSeconds: 60,
    baseDamageMultiplier: 1,
    unlock: 'default',
    mechanics: [{ id: 'fire_interval', value: 1.25, unit: 's' }],
  },
  {
    id: 'bomb_of_plenty',
    sourceId: 'Bomb of Plenty',
    jsonIndex: 2,
    baseCooldownSeconds: 110,
    baseDamageMultiplier: 3,
    unlock: 'Workshop',
    golden: {
      unlockedBy: 'Tier 2 Tribute of Radioactive Slug',
      refs: ['Fishing#tabber-Radioactive_Slug'],
      effects: [
        {
          stat: 'Bomb Of Plenty Multiplier',
          operator: '',
          value: 2,
          unit: 'x',
        },
      ],
    },
  },
  {
    id: 'exp_bomb',
    sourceId: 'Exp Bomb',
    jsonIndex: 3,
    baseCooldownSeconds: 120,
    baseDamageMultiplier: 3,
    unlock: 'Workshop',
    golden: {
      unlockedBy: 'Tier 1 Tribute of Storm Serpent',
      refs: ['Fishing#tabber-Storm_Serpent'],
      effects: [
        { stat: 'Exp Bomb Multiplier', operator: '', value: 3, unit: 'x' },
      ],
    },
  },
  {
    id: 'megabomb',
    sourceId: 'MEGABOMB',
    jsonIndex: 4,
    baseCooldownSeconds: 120,
    baseDamageMultiplier: 25,
    unlock: 'Store',
  },
  {
    id: 'infinity_bomb',
    sourceId: 'Infinity Bomb',
    jsonIndex: 5,
    baseCooldownSeconds: 160,
    baseDamageMultiplier: 1,
    unlock: 'Workshop',
    perEffects: [
      {
        stat: 'Infinity Bomb Damage Multiplier',
        operator: '+',
        value: 0.01,
        unit: 'x',
        per: 'Infinity Bombs Fired',
      },
    ],
  },
  {
    id: 'transmuter_bomb',
    sourceId: 'Transmuter Bomb',
    jsonIndex: 6,
    baseCooldownSeconds: 250,
    baseDamageMultiplier: 6,
    unlock: 'Store',
    golden: {
      unlockedBy: 'Platinized Statue of Ignition (World 3, "Julk")',
      refs: ['Construct#tabber-World_3_Platinized_Statues'],
      effects: [
        {
          stat: 'Transmuter Bomb Multiplier',
          operator: '',
          value: 2,
          unit: 'x',
        },
        {
          stat: 'Transmuter Bomb BoP Chance',
          operator: '',
          value: 2,
          unit: 'x',
        },
      ],
    },
  },
  {
    id: 'gem_bomb',
    sourceId: 'Gem Bomb',
    jsonIndex: 7,
    baseCooldownSeconds: 315,
    baseDamageMultiplier: 1,
    unlock: 'Skill-Tree',
    baseEffects: [
      { stat: 'Gem Bomb Gem Chance', operator: '', value: 3, unit: '%' },
    ],
    perEffects: [
      {
        stat: 'Gem Bomb Damage Multiplier',
        operator: '+',
        value: 0.04,
        unit: 'x',
        per: 'Gems Owned',
      },
    ],
    golden: {
      unlockedBy: 'Tier 2 Tribute of Glimmering Geoduck',
      refs: ['Fishing#tabber-Glimmering_Geoduck'],
      effects: [
        { stat: 'Gem Bomb Gem Chance', operator: '', value: 1.25, unit: 'x' },
      ],
    },
  },
  {
    id: 'cherry_bomb',
    sourceId: 'Cherry Bomb',
    jsonIndex: 8,
    baseCooldownSeconds: 330,
    baseDamageMultiplier: 5,
    unlock: 'Workshop',
    mechanics: [
      { id: 'charges', value: 1, unit: '' },
      { id: 'charges_on_3x_chance', value: 3, unit: '' },
    ],
  },
  {
    id: 'battery_bomb',
    sourceId: 'Battery Bomb',
    jsonIndex: 9,
    baseCooldownSeconds: 345,
    baseDamageMultiplier: 8,
    unlock: 'Store',
    perEffects: [
      {
        stat: 'Bomb Capacity',
        operator: '+',
        value: 1,
        unit: '',
        per: 'Bomb Battery Cap Increases',
      },
    ],
    mechanics: [
      { id: 'bombs_charged', value: 2, unit: '' },
      { id: 'capacity_increase_chance', value: 0.1, unit: '%' },
    ],
  },
  {
    id: 'd20_bomb',
    sourceId: 'D20 Bomb',
    jsonIndex: 10,
    baseCooldownSeconds: 400,
    baseDamageMultiplier: 6,
    unlock: 'Workshop',
    mechanics: [
      { id: 'refill_chance', value: 5, unit: '%' },
      { id: 'charges_refilled', value: 20, unit: '' },
    ],
  },
  {
    id: 'founders_bomb',
    sourceId: 'Founders Bomb',
    jsonIndex: 11,
    baseCooldownSeconds: 540,
    baseDamageMultiplier: 100,
    unlock: 'Store#Founders_Bundle',
    mechanics: [
      { id: 'game_speed_chance', value: 10, unit: '%' },
      { id: 'game_speed_seconds', value: 10, unit: 's' },
      { id: 'game_speed_multiplier', value: 2, unit: 'x' },
    ],
  },
  {
    id: 'veinmorpher_bomb',
    sourceId: 'Veinmorpher Bomb',
    jsonIndex: 12,
    baseCooldownSeconds: 570,
    baseDamageMultiplier: 25,
    unlock: 'Skill-Tree',
    mechanics: [
      { id: 'morph_chance', value: 10, unit: '%' },
      { id: 'golden_chance', value: 10, unit: '%' },
    ],
    golden: {
      unlockedBy: 'Black Hole Level 16',
      refs: ['Stargazing#Black_Hole'],
      effects: [
        { stat: 'Veinmorpher Bomb Effect', operator: '', value: 2, unit: 'x' },
      ],
    },
  },
] as const satisfies readonly Bomb[];

export type BombId = (typeof bombs)[number]['id'];

/** Every bomb multiplier is capped at this many times (Bombs, Infinity Bomb note). */
export const bombMultiplierCap = 99999;

/** How Battery and D20 Bomb recharges pick the bombs they charge (Bombs, Battery Bomb note). */
export const bombRechargeWeights = {
  otherBomb: 1,
  self: 0,
  foundersBomb: 0.3,
  foundersBuffDays: 7,
  redirectToFirst: 5,
} as const satisfies BombRechargeWeights;

export const bombFiringModes = [
  { id: 'fire_slow', name: 'Fire Slow', intervalSeconds: 1.25 },
  { id: 'fire', name: 'Fire' },
  { id: 'fire_all', name: 'Fire All' },
] as const satisfies readonly BombFiringMode[];
