// Generated from the local wiki dump by tools/wp-c (outside the repo); edit the generator, not this file.
import { wikiSource } from '../schema/source';
import type { CardInfernalEffects, InfernalCardSet } from './schema';

/**
 * Sets: Cards (Infernal Card Set Unlocks). Infernal lines: the Infernal column of the pet,
 * drone and archaeology subpages Cards transcludes; User:Painezor/Cards/data splits combined
 * lines and marks multiplying `%` lines (D10).
 */
export const cardInfernalSources = [
  wikiSource('Cards', 32773, '2.2.23'),
  wikiSource('Cards/Card Effects/Pets', 26714, null),
  wikiSource('Cards/Card Effects/Drones', 26716, null),
  wikiSource('Cards/Card Effects/Archaeology', 26715, null),
  wikiSource('User:Painezor/Cards/data', 29771, null),
] as const;

/** The 10 categories with infernal cards. */
export const infernalCardSets: readonly InfernalCardSet[] = [
  {
    category: 'ore',
    setBonus: 0.12,
    allBonus: 0.02,
    versionAdded: '1.8.78',
    unlockedBy: [{ kind: 'tribute', id: 'd8_t1' }],
  },
  {
    category: 'bar',
    setBonus: 0.12,
    allBonus: 0.02,
    versionAdded: '1.8.78',
    unlockedBy: [{ kind: 'tribute', id: 'd8_t1' }],
  },
  {
    category: 'misc',
    setBonus: 0.02,
    allBonus: 0,
    versionAdded: '2.1',
    unlockedBy: [{ kind: 'idol', id: 'hestia' }],
  },
  {
    category: 'drone',
    setBonus: 0.3,
    allBonus: 0.002,
    versionAdded: '2.0',
    unlockedBy: [{ kind: 'coal_upgrade', id: 'unlock_drone_infernal_cards' }],
  },
  {
    category: 'pet',
    setBonus: 0.5,
    allBonus: 0.002,
    versionAdded: '2.0',
    unlockedBy: [{ kind: 'pet_skin', id: 'butterfly_skin' }],
  },
  {
    category: 'vein',
    setBonus: 0.15,
    allBonus: 0.01,
    versionAdded: '1.8.78',
    unlockedBy: [{ kind: 'skill', id: 'flaming_veins' }],
  },
  {
    category: 'star',
    setBonus: 0.2,
    allBonus: 0.01,
    versionAdded: '1.8.78',
    unlockedBy: [{ kind: 'skill', id: 'astral_forge' }],
  },
  {
    category: 'arch',
    setBonus: 0.04,
    allBonus: 0.002,
    versionAdded: '2.1',
    unlockedBy: [{ kind: 'idol', id: 'hades' }],
  },
  {
    category: 'fish',
    setBonus: 0.08,
    allBonus: 0.005,
    versionAdded: '1.8.78',
    unlockedBy: [{ kind: 'tribute', id: 'd8_t2' }],
  },
  {
    category: 'legendary_fish',
    setBonus: 0.2,
    allBonus: 0.001,
    versionAdded: '1.8.78',
    unlockedBy: [{ kind: 'tribute', id: 'd8_t2' }],
  },
];

/** Cards whose infernal tier has its own lines instead of a stronger polychrome line. */
export const cardInfernalEffects: readonly CardInfernalEffects[] = [
  {
    card: 'crab_pet',
    effects: [
      {
        effect: {
          stat: 'Bomb Recharge Speed',
          operator: '+',
          value: 3.25,
          unit: '%',
        },
      },
    ],
  },
  {
    card: 'dwarf_pet',
    effects: [
      {
        effect: { stat: 'Pickaxe Damage', operator: '+', value: 25, unit: '%' },
        stacking: 'multiply',
      },
    ],
  },
  {
    card: 'duck_pet',
    effects: [
      {
        effect: {
          stat: 'Vein Income Multi',
          operator: '+',
          value: 9,
          unit: '%',
        },
        stacking: 'multiply',
      },
    ],
  },
  {
    card: 'rabbit_pet',
    effects: [
      {
        effect: { stat: 'Item Duration', operator: '+', value: 2.5, unit: '%' },
      },
    ],
  },
  {
    card: 'penguin_pet',
    effects: [
      {
        effect: {
          stat: 'Golden Ore Multi',
          operator: '+',
          value: 6,
          unit: '%',
        },
        stacking: 'multiply',
      },
    ],
  },
  {
    card: 'axolotl_pet',
    effects: [
      {
        effect: {
          stat: 'Bar Output Multi',
          operator: '+',
          value: 4,
          unit: '%',
        },
        stacking: 'multiply',
      },
    ],
  },
  {
    card: 'whale_pet',
    effects: [
      {
        effect: {
          stat: 'Super Stonks Multiplier',
          operator: '+',
          value: 10,
          unit: '%',
        },
        stacking: 'multiply',
      },
    ],
  },
  {
    card: 'totem_pet',
    effects: [
      {
        effect: {
          stat: 'Rainbow Vein Multi',
          operator: '+',
          value: 6.5,
          unit: '%',
        },
        stacking: 'multiply',
      },
    ],
  },
  {
    card: 'happy_bot_pet',
    effects: [
      {
        effect: {
          stat: 'Stonks Chance',
          operator: '+',
          value: 0.02,
          unit: '%',
        },
      },
    ],
  },
  {
    card: 'leprechaun_pet',
    effects: [
      {
        effect: {
          stat: 'Galactic Floor Chance',
          operator: '+',
          value: 0.85,
          unit: '%',
        },
      },
    ],
  },
  {
    card: 'starfish_pet',
    effects: [
      {
        effect: {
          stat: 'Star Radiant Chance',
          operator: '+',
          value: 0.25,
          unit: '%',
        },
      },
    ],
  },
  {
    card: 'dino_pet',
    effects: [
      {
        effect: {
          stat: 'Gleaming Vein Chance',
          operator: '+',
          value: 0.85,
          unit: '%',
        },
      },
    ],
  },
  {
    card: 'mr_nibbles_pet',
    effects: [
      {
        effect: {
          stat: '5x Fishing Tick Chance',
          operator: '+',
          value: 0.9,
          unit: '%',
        },
      },
    ],
  },
  {
    card: 'nagini_pet',
    effects: [
      {
        effect: {
          stat: 'All Floor Multipliers',
          operator: '+',
          value: 3,
          unit: '%',
        },
        stacking: 'multiply',
      },
    ],
  },
  {
    card: 'butterfly_pet',
    effects: [
      {
        effect: {
          stat: 'Lootfrog Loot Multi',
          operator: '+',
          value: 4,
          unit: '%',
        },
        stacking: 'multiply',
      },
    ],
  },
  {
    card: 'rhino_pet',
    effects: [
      {
        effect: {
          stat: 'Essence Ultra Shiny Chance',
          operator: '+',
          value: 0.32,
          unit: '%',
        },
      },
    ],
  },
  {
    card: 'bear_drone',
    effects: [
      {
        effect: { stat: 'Pickaxe Damage', operator: '+', value: 45, unit: '%' },
        stacking: 'multiply',
      },
      {
        effect: { stat: 'Bomb Damage', operator: '+', value: 45, unit: '%' },
        stacking: 'multiply',
      },
    ],
  },
  {
    card: 'chain_drone',
    effects: [
      {
        effect: {
          stat: 'Golden Floor Multi',
          operator: '+',
          value: 14,
          unit: '%',
        },
        stacking: 'multiply',
      },
    ],
  },
  {
    card: 'midas_drone',
    effects: [
      {
        effect: { stat: 'Coal Capacity', operator: '+', value: 6, unit: '%' },
        stacking: 'multiply',
      },
    ],
  },
  {
    card: 'frogger_drone',
    effects: [
      {
        effect: {
          stat: 'Lootfrog Loot Multi',
          operator: '+',
          value: 10,
          unit: '%',
        },
        stacking: 'multiply',
      },
    ],
  },
  {
    card: 'veinseeker_drone',
    effects: [
      {
        effect: {
          stat: 'Vein Income Multi',
          operator: '+',
          value: 11,
          unit: '%',
        },
        stacking: 'multiply',
      },
    ],
  },
  {
    card: 'starburst_drone',
    effects: [
      {
        effect: {
          stat: 'Star Supergiant Multi',
          operator: '+',
          value: 9,
          unit: '%',
        },
        stacking: 'multiply',
      },
    ],
  },
  {
    card: 'elixir_drone',
    effects: [
      {
        effect: {
          stat: 'Elixir Crit Multi',
          operator: '+',
          value: 7,
          unit: '%',
        },
        stacking: 'multiply',
      },
    ],
  },
  {
    card: 'void_drone',
    effects: [
      {
        effect: {
          stat: 'Void Portal Base Multi',
          operator: '+',
          value: 9,
          unit: '%',
        },
        stacking: 'multiply',
      },
    ],
  },
  {
    card: 'angler_drone',
    effects: [
      {
        effect: {
          stat: 'Tier 2 Dock Power',
          operator: '+',
          value: 11,
          unit: '%',
        },
        stacking: 'multiply',
      },
    ],
  },
  {
    card: 'prism_drone',
    effects: [
      {
        effect: {
          stat: 'Prismatic Floor Chance',
          operator: '+',
          value: 1,
          unit: '%',
        },
      },
    ],
  },
  {
    card: 'minotaur_drone',
    effects: [
      {
        effect: {
          stat: 'Galactic Portal Multi',
          operator: '',
          value: 15,
          unit: '%',
        },
        stacking: 'multiply',
      },
    ],
  },
  {
    card: 't1_dirt_arch',
    effects: [
      {
        effect: { stat: 'Loot Mod Gain', operator: '+', value: 10, unit: '%' },
      },
    ],
  },
  {
    card: 't2_dirt_arch',
    effects: [
      {
        effect: {
          stat: 'Arch Experience Gain',
          operator: '+',
          value: 12,
          unit: '%',
        },
      },
    ],
  },
  {
    card: 't3_dirt_arch',
    effects: [
      { effect: { stat: 'Fragment Gain', operator: '+', value: 8, unit: '%' } },
    ],
  },
  {
    card: 't4_dirt_arch',
    effects: [
      {
        effect: {
          stat: 'Gleaming Floor Multi',
          operator: '+',
          value: 10,
          unit: '%',
        },
        stacking: 'multiply',
      },
    ],
  },
  {
    card: 't1_common_arch',
    effects: [
      {
        effect: {
          stat: 'Arch Crit Damage',
          operator: '+',
          value: 6,
          unit: '%',
        },
      },
    ],
  },
  {
    card: 't2_common_arch',
    effects: [
      {
        effect: {
          stat: 'Arch Super Crit Damage',
          operator: '+',
          value: 7,
          unit: '%',
        },
      },
    ],
  },
  {
    card: 't3_common_arch',
    effects: [
      {
        effect: {
          stat: 'Arch Ultra Crit Damage',
          operator: '+',
          value: 8,
          unit: '%',
        },
      },
    ],
  },
  {
    card: 't4_common_arch',
    effects: [
      {
        effect: {
          stat: 'All Arch Crit Chances',
          operator: '',
          value: 1.5,
          unit: '%',
        },
      },
    ],
  },
  {
    card: 't1_rare_arch',
    effects: [
      {
        effect: {
          stat: 'Crosshair Auto-Tap',
          operator: '+',
          value: 5,
          unit: '%',
        },
      },
    ],
  },
  {
    card: 't2_rare_arch',
    effects: [
      {
        effect: {
          stat: 'Arch Flat Damage',
          operator: '+',
          value: 20,
          unit: '',
        },
      },
    ],
  },
  {
    card: 't3_rare_arch',
    effects: [
      { effect: { stat: 'Armor Pen', operator: '+', value: 40, unit: '%' } },
    ],
  },
  {
    card: 't4_rare_arch',
    effects: [
      { effect: { stat: 'Loot Mod Gain', operator: '+', value: 8, unit: '%' } },
    ],
  },
  {
    card: 't1_epic_arch',
    effects: [
      {
        effect: {
          stat: 'Gold Crosshair Multi',
          operator: '+',
          value: 20,
          unit: '%',
        },
        stacking: 'multiply',
      },
    ],
  },
  {
    card: 't2_epic_arch',
    effects: [
      {
        effect: {
          stat: 'Arch Super Crit Chance',
          operator: '+',
          value: 4,
          unit: '%',
        },
      },
    ],
  },
  {
    card: 't3_epic_arch',
    effects: [
      { effect: { stat: 'Max Stamina', operator: '+', value: 5, unit: '%' } },
    ],
  },
  {
    card: 't4_epic_arch',
    effects: [
      {
        effect: {
          stat: 'Arch Crit Damage',
          operator: '+',
          value: 10,
          unit: '%',
        },
      },
    ],
  },
  {
    card: 't1_legendary_arch',
    effects: [
      { effect: { stat: 'Fragment Gain', operator: '+', value: 4, unit: '%' } },
    ],
  },
  {
    card: 't2_legendary_arch',
    effects: [
      {
        effect: {
          stat: 'Golden Crosshair Chance',
          operator: '+',
          value: 5,
          unit: '%',
        },
      },
    ],
  },
  {
    card: 't3_legendary_arch',
    effects: [
      {
        effect: { stat: 'Flat Armor Pen', operator: '+', value: 40, unit: '' },
      },
    ],
  },
  {
    card: 't4_legendary_arch',
    effects: [
      {
        effect: {
          stat: 'Flat Maximum Stamina',
          operator: '+',
          value: 20,
          unit: '',
        },
      },
    ],
  },
  {
    card: 't1_mythic_arch',
    effects: [
      {
        effect: {
          stat: 'Gleaming Floor Chance',
          operator: '+',
          value: 1.3,
          unit: '%',
        },
      },
    ],
  },
  {
    card: 't2_mythic_arch',
    effects: [
      {
        effect: {
          stat: 'Loot Mod Chance',
          operator: '+',
          value: 0.8,
          unit: '%',
        },
      },
    ],
  },
  {
    card: 't3_mythic_arch',
    effects: [
      {
        effect: {
          stat: 'Stamina Mod Chance',
          operator: '+',
          value: 0.7,
          unit: '%',
        },
      },
    ],
  },
  {
    card: 't4_mythic_arch',
    effects: [
      {
        effect: {
          stat: 'Ability Instacharge',
          operator: '+',
          value: 1,
          unit: '%',
        },
      },
    ],
  },
  {
    card: 't1_divine_arch',
    effects: [
      {
        effect: { stat: 'Arch Damage', operator: '+', value: 10, unit: '%' },
        stacking: 'multiply',
      },
    ],
  },
  {
    card: 't2_divine_arch',
    effects: [
      {
        effect: {
          stat: 'Gleaming Floor Chance',
          operator: '+',
          value: 1.25,
          unit: '%',
        },
      },
    ],
  },
  {
    card: 't3_divine_arch',
    effects: [
      {
        effect: { stat: 'Stamina Mod Gain', operator: '+', value: 1, unit: '' },
      },
    ],
  },
  {
    card: 't4_divine_arch',
    effects: [
      {
        effect: {
          stat: 'All Mod Chances',
          operator: '+',
          value: 0.5,
          unit: '%',
        },
      },
    ],
  },
];
