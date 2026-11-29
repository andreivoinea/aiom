// Generated from the local wiki dump by tools/wp-c (outside the repo); edit the generator, not this file.
import { wikiSource } from '../schema/source';
import type { Card } from './schema';

/**
 * Card lists: Cards/Card Costs/*. Effect values: Cards (its General tab and the subpages it
 * transcludes) and Cards/Card Effects/*. Source ids, misc indices and the split of combined
 * lines: User:Painezor/Cards/data (D10). Pet ids: User:Painezor/Pets/Data. `since` markers:
 * Update:V2.2.50 (D36).
 */
export const cardsSources = [
  wikiSource('Cards', 32773, '2.2.23'),
  wikiSource('Cards/Card Costs/Ores', 30893, null),
  wikiSource('Cards/Card Costs/Bars', 30894, null),
  wikiSource('Cards/Card Costs/Veins', 30899, null),
  wikiSource('Cards/Card Costs/Stars', 30964, null),
  wikiSource('Cards/Card Costs/Fish', 30902, null),
  wikiSource('Cards/Card Costs/Legendary Fish', 30903, null),
  wikiSource('Cards/Card Costs/Bombs', 30895, null),
  wikiSource('Cards/Card Costs/Pets', 30898, null),
  wikiSource('Cards/Card Costs/Drones', 30897, null),
  wikiSource('Cards/Card Costs/Misc', 30896, null),
  wikiSource('Cards/Card Costs/Archaeology', 30901, null),
  wikiSource('Cards/Card Costs/Essences', 30904, null),
  wikiSource('Cards/Card Costs/Runes', 30905, null),
  wikiSource('Cards/Card Costs/Spells', 30906, null),
  wikiSource('Cards/Card Costs/Orbs', 30911, null),
  wikiSource('Cards/Card Effects/Ores', 23929, null),
  wikiSource('Cards/Card Effects/Bars', 23921, null),
  wikiSource('Cards/Card Effects/Veins', 23931, null),
  wikiSource('Cards/Card Effects/Stars', 31606, null),
  wikiSource('Cards/Card Effects/Fish', 23923, null),
  wikiSource('Cards/Card Effects/Legendary Fish', 26717, null),
  wikiSource('Cards/Card Effects/Bombs', 23919, null),
  wikiSource('Cards/Card Effects/Pets', 26714, null),
  wikiSource('Cards/Card Effects/Drones', 26716, null),
  wikiSource('Cards/Card Effects/Misc', 30373, null),
  wikiSource('Cards/Card Effects/Archaeology', 26715, null),
  wikiSource('Cards/Card Effects/Essences', 29028, null),
  wikiSource('Cards/Card Effects/Runes', 30634, null),
  wikiSource('Cards/Card Effects/Spells', 30636, null),
  wikiSource('Cards/Card Effects/Orbs', 30635, null),
  wikiSource('User:Painezor/Cards/data', 29771, null),
  wikiSource('User:Painezor/Pets/Data', 29637, null),
  wikiSource('Update:V2.2.50', 30526, null),
] as const;

/** All 417 cards, by category, each category in its Card Costs list's order. */
export const cards: readonly Card[] = [
  {
    id: 'tin_ore',
    sourceId: 'Tin Ore Card',
    name: 'Tin Ore',
    category: 'ore',
    index: 0,
    entity: 'tin',
    effects: [
      {
        effect: { stat: 'Tin Ore Gain', operator: '', value: 1.5, unit: 'x' },
        gilded: 2,
        polychrome: 4,
      },
    ],
  },
  {
    id: 'copper_ore',
    sourceId: 'Copper Ore Card',
    name: 'Copper Ore',
    category: 'ore',
    index: 1,
    entity: 'copper',
    effects: [
      {
        effect: {
          stat: 'Copper Ore Gain',
          operator: '',
          value: 1.5,
          unit: 'x',
        },
        gilded: 2,
        polychrome: 4,
      },
    ],
  },
  {
    id: 'mithril_ore',
    sourceId: 'Mithril Ore Card',
    name: 'Mithril Ore',
    category: 'ore',
    index: 2,
    entity: 'mithril',
    effects: [
      {
        effect: {
          stat: 'Mithril Ore Gain',
          operator: '',
          value: 1.5,
          unit: 'x',
        },
        gilded: 2,
        polychrome: 4,
      },
    ],
  },
  {
    id: 'adamant_ore',
    sourceId: 'Adamant Ore Card',
    name: 'Adamant Ore',
    category: 'ore',
    index: 3,
    entity: 'adamant',
    effects: [
      {
        effect: {
          stat: 'Adamant Ore Gain',
          operator: '',
          value: 1.5,
          unit: 'x',
        },
        gilded: 2,
        polychrome: 4,
      },
    ],
  },
  {
    id: 'runite_ore',
    sourceId: 'Runite Ore Card',
    name: 'Runite Ore',
    category: 'ore',
    index: 4,
    entity: 'runite',
    effects: [
      {
        effect: {
          stat: 'Runite Ore Gain',
          operator: '',
          value: 1.5,
          unit: 'x',
        },
        gilded: 2,
        polychrome: 4,
      },
    ],
  },
  {
    id: 'citrine_ore',
    sourceId: 'Citrine Ore Card',
    name: 'Citrine Ore',
    category: 'ore',
    index: 5,
    entity: 'citrine',
    effects: [
      {
        effect: {
          stat: 'Citrine Ore Gain',
          operator: '',
          value: 1.5,
          unit: 'x',
        },
        gilded: 2,
        polychrome: 4,
      },
    ],
  },
  {
    id: 'amethyst_ore',
    sourceId: 'Amethyst Ore Card',
    name: 'Amethyst Ore',
    category: 'ore',
    index: 6,
    entity: 'amethyst',
    effects: [
      {
        effect: {
          stat: 'Amethyst Ore Gain',
          operator: '',
          value: 1.5,
          unit: 'x',
        },
        gilded: 2,
        polychrome: 4,
      },
    ],
  },
  {
    id: 'topaz_ore',
    sourceId: 'Topaz Ore Card',
    name: 'Topaz Ore',
    category: 'ore',
    index: 7,
    entity: 'topaz',
    effects: [
      {
        effect: { stat: 'Topaz Ore Gain', operator: '', value: 1.5, unit: 'x' },
        gilded: 2,
        polychrome: 4,
      },
    ],
  },
  {
    id: 'obsidian_ore',
    sourceId: 'Obsidian Ore Card',
    name: 'Obsidian Ore',
    category: 'ore',
    index: 8,
    entity: 'obsidian',
    effects: [
      {
        effect: {
          stat: 'Obsidian Ore Gain',
          operator: '',
          value: 1.5,
          unit: 'x',
        },
        gilded: 2,
        polychrome: 4,
      },
    ],
  },
  {
    id: 'demonite_ore',
    sourceId: 'Demonite Ore Card',
    name: 'Demonite Ore',
    category: 'ore',
    index: 9,
    entity: 'demonite',
    effects: [
      {
        effect: {
          stat: 'Demonite Ore Gain',
          operator: '',
          value: 1.5,
          unit: 'x',
        },
        gilded: 2,
        polychrome: 4,
      },
    ],
  },
  {
    id: 'vr_tin_ore',
    sourceId: 'VR-Tin Ore Card',
    name: 'VR-Tin Ore',
    category: 'ore',
    index: 10,
    entity: 'vr_tin',
    effects: [
      {
        effect: {
          stat: 'VR-Tin Ore Gain',
          operator: '',
          value: 1.5,
          unit: 'x',
        },
        gilded: 2,
        polychrome: 4,
      },
    ],
  },
  {
    id: 'vr_amethyst_ore',
    sourceId: 'VR-Amethyst Ore Card',
    name: 'VR-Amethyst Ore',
    category: 'ore',
    index: 11,
    entity: 'vr_amethyst',
    effects: [
      {
        effect: {
          stat: 'VR-Amethyst Ore Gain',
          operator: '',
          value: 1.5,
          unit: 'x',
        },
        gilded: 2,
        polychrome: 4,
      },
    ],
  },
  {
    id: 'vr_demonite_ore',
    sourceId: 'VR-Demonite Ore Card',
    name: 'VR-Demonite Ore',
    category: 'ore',
    index: 12,
    entity: 'vr_demonite',
    effects: [
      {
        effect: {
          stat: 'VR-Demonite Ore Gain',
          operator: '',
          value: 1.5,
          unit: 'x',
        },
        gilded: 2,
        polychrome: 4,
      },
    ],
  },
  {
    id: 'vr_error_ore',
    sourceId: 'VR-ERROR Ore Card',
    name: 'VR-ERROR Ore',
    category: 'ore',
    index: 13,
    entity: 'vr_error',
    effects: [
      {
        effect: {
          stat: 'VR-ERROR Ore Gain',
          operator: '',
          value: 1.5,
          unit: 'x',
        },
        gilded: 2,
        polychrome: 4,
      },
    ],
  },
  {
    id: 'lunarium_ore',
    sourceId: 'Lunarium Ore Card',
    name: 'Lunarium Ore',
    category: 'ore',
    index: 14,
    entity: 'lunarium',
    effects: [
      {
        effect: {
          stat: 'Lunarium Ore Gain',
          operator: '',
          value: 1.5,
          unit: 'x',
        },
        gilded: 2,
        polychrome: 4,
      },
    ],
  },
  {
    id: 'earth_c_137_ore',
    sourceId: 'Earth-C-137 Ore Card',
    name: 'Earth-C-137 Ore',
    category: 'ore',
    index: 15,
    entity: 'earth_c_137',
    effects: [
      {
        effect: {
          stat: 'Earth-C-137 Ore Gain',
          operator: '',
          value: 1.5,
          unit: 'x',
        },
        gilded: 2,
        polychrome: 4,
      },
    ],
  },
  {
    id: 'meteorite_ore',
    sourceId: 'Meteorite Ore Card',
    name: 'Meteorite Ore',
    category: 'ore',
    index: 16,
    entity: 'meteorite',
    effects: [
      {
        effect: {
          stat: 'Meteorite Ore Gain',
          operator: '',
          value: 1.5,
          unit: 'x',
        },
        gilded: 2,
        polychrome: 4,
      },
    ],
  },
  {
    id: 'singularity_ore',
    sourceId: 'Singularity Ore Card',
    name: 'Singularity Ore',
    category: 'ore',
    index: 17,
    entity: 'singularity',
    effects: [
      {
        effect: {
          stat: 'Singularity Ore Gain',
          operator: '',
          value: 1.5,
          unit: 'x',
        },
        gilded: 2,
        polychrome: 4,
      },
    ],
  },
  {
    id: 'halium_ore',
    sourceId: 'Halium Ore Card',
    name: 'Halium Ore',
    category: 'ore',
    index: 18,
    entity: 'halium',
    effects: [
      {
        effect: {
          stat: 'Halium Ore Gain',
          operator: '',
          value: 1.5,
          unit: 'x',
        },
        gilded: 2,
        polychrome: 4,
      },
    ],
  },
  {
    id: 'blasphemite_ore',
    sourceId: 'Blasphemite Ore Card',
    name: 'Blasphemite Ore',
    category: 'ore',
    index: 19,
    entity: 'blasphemite',
    effects: [
      {
        effect: {
          stat: 'Blasphemite Ore Gain',
          operator: '',
          value: 1.5,
          unit: 'x',
        },
        gilded: 2,
        polychrome: 4,
      },
    ],
  },
  {
    id: 'angelite_ore',
    sourceId: 'Angelite Ore Card',
    name: 'Angelite Ore',
    category: 'ore',
    index: 20,
    entity: 'angelite',
    effects: [
      {
        effect: {
          stat: 'Angelite Ore Gain',
          operator: '',
          value: 1.5,
          unit: 'x',
        },
        gilded: 2,
        polychrome: 4,
      },
    ],
  },
  {
    id: 'elysium_ore',
    sourceId: 'Elysium Ore Card',
    name: 'Elysium Ore',
    category: 'ore',
    index: 21,
    entity: 'elysium',
    effects: [
      {
        effect: {
          stat: 'Elysium Ore Gain',
          operator: '',
          value: 1.5,
          unit: 'x',
        },
        gilded: 2,
        polychrome: 4,
      },
    ],
  },
  {
    id: 'enemite_ore',
    sourceId: 'Enemite Ore Card',
    name: 'Enemite Ore',
    category: 'ore',
    index: 22,
    entity: 'enemite',
    effects: [
      {
        effect: {
          stat: 'Enemite Ore Gain',
          operator: '',
          value: 1.5,
          unit: 'x',
        },
        gilded: 2,
        polychrome: 4,
      },
    ],
  },
  {
    id: 'beepboopium_ore',
    sourceId: 'Beepboopium Ore Card',
    name: 'Beepboopium Ore',
    category: 'ore',
    index: 23,
    entity: 'beepboopium',
    effects: [
      {
        effect: {
          stat: 'Beepboopium Ore Gain',
          operator: '',
          value: 1.5,
          unit: 'x',
        },
        gilded: 2,
        polychrome: 4,
      },
    ],
  },
  {
    id: 'radion_73_ore',
    sourceId: 'Radion-73 Ore Card',
    name: 'Radion-73 Ore',
    category: 'ore',
    index: 24,
    entity: 'radion_73',
    effects: [
      {
        effect: {
          stat: 'Radion-73 Ore Gain',
          operator: '',
          value: 1.5,
          unit: 'x',
        },
        gilded: 2,
        polychrome: 4,
      },
    ],
  },
  {
    id: 'cranium_ore',
    sourceId: 'Cranium Ore Card',
    name: 'Cranium Ore',
    category: 'ore',
    index: 25,
    entity: 'cranium',
    effects: [
      {
        effect: {
          stat: 'Cranium Ore Gain',
          operator: '',
          value: 1.5,
          unit: 'x',
        },
        gilded: 2,
        polychrome: 4,
      },
    ],
  },
  {
    id: 'lapis_ore',
    sourceId: 'Lapis Ore Card',
    name: 'Lapis Ore',
    category: 'ore',
    index: 26,
    entity: 'lapis',
    effects: [
      {
        effect: { stat: 'Lapis Ore Gain', operator: '', value: 1.5, unit: 'x' },
        gilded: 2,
        polychrome: 4,
      },
    ],
  },
  {
    id: 'quartz_ore',
    sourceId: 'Quartz Ore Card',
    name: 'Quartz Ore',
    category: 'ore',
    index: 27,
    entity: 'quartz',
    effects: [
      {
        effect: {
          stat: 'Quartz Ore Gain',
          operator: '',
          value: 1.5,
          unit: 'x',
        },
        gilded: 2,
        polychrome: 4,
      },
    ],
  },
  {
    id: 'glacialite_ore',
    sourceId: 'Glacialite Ore Card',
    name: 'Glacialite Ore',
    category: 'ore',
    index: 28,
    entity: 'glacialite',
    effects: [
      {
        effect: {
          stat: 'Glacialite Ore Gain',
          operator: '',
          value: 1.5,
          unit: 'x',
        },
        gilded: 2,
        polychrome: 4,
      },
    ],
  },
  {
    id: 'twinklestone_ore',
    sourceId: 'Twinklestone Ore Card',
    name: 'Twinklestone Ore',
    category: 'ore',
    index: 29,
    entity: 'twinklestone',
    effects: [
      {
        effect: {
          stat: 'Twinklestone Ore Gain',
          operator: '',
          value: 1.5,
          unit: 'x',
        },
        gilded: 2,
        polychrome: 4,
      },
    ],
  },
  {
    id: 'sandcasium_ore',
    sourceId: 'Sandcasium Ore Card',
    name: 'Sandcasium Ore',
    category: 'ore',
    index: 30,
    entity: 'sandcasium',
    effects: [
      {
        effect: {
          stat: 'Sandcasium Ore Gain',
          operator: '',
          value: 1.5,
          unit: 'x',
        },
        gilded: 2,
        polychrome: 4,
      },
    ],
  },
  {
    id: 'clamite_ore',
    sourceId: 'Clamite Ore Card',
    name: 'Clamite Ore',
    category: 'ore',
    index: 31,
    entity: 'clamite',
    effects: [
      {
        effect: {
          stat: 'Clamite Ore Gain',
          operator: '',
          value: 1.5,
          unit: 'x',
        },
        gilded: 2,
        polychrome: 4,
      },
    ],
  },
  {
    id: 'thunderstone_ore',
    sourceId: 'Thunderstone Ore Card',
    name: 'Thunderstone Ore',
    category: 'ore',
    index: 32,
    entity: 'thunderstone',
    effects: [
      {
        effect: {
          stat: 'Thunderstone Ore Gain',
          operator: '',
          value: 1.5,
          unit: 'x',
        },
        gilded: 2,
        polychrome: 4,
      },
    ],
  },
  {
    id: 'crabrock_ore',
    sourceId: 'Crabrock Ore Card',
    name: 'Crabrock Ore',
    category: 'ore',
    index: 33,
    entity: 'crabrock',
    effects: [
      {
        effect: {
          stat: 'Crabrock Ore Gain',
          operator: '',
          value: 1.5,
          unit: 'x',
        },
        gilded: 2,
        polychrome: 4,
      },
    ],
  },
  {
    id: 'hailstone_ore',
    sourceId: 'Hailstone Ore Card',
    name: 'Hailstone Ore',
    category: 'ore',
    index: 34,
    entity: 'hailstone',
    effects: [
      {
        effect: {
          stat: 'Hailstone Ore Gain',
          operator: '',
          value: 1.5,
          unit: 'x',
        },
        gilded: 2,
        polychrome: 4,
      },
    ],
  },
  {
    id: 'frostbite_ore',
    sourceId: 'Frostbite Ore Card',
    name: 'Frostbite Ore',
    category: 'ore',
    index: 35,
    entity: 'frostbite',
    effects: [
      {
        effect: {
          stat: 'Frostbite Ore Gain',
          operator: '',
          value: 1.5,
          unit: 'x',
        },
        gilded: 2,
        polychrome: 4,
      },
    ],
  },
  {
    id: 'icebloom_ore',
    sourceId: 'Icebloom Ore Card',
    name: 'Icebloom Ore',
    category: 'ore',
    index: 36,
    entity: 'icebloom',
    effects: [
      {
        effect: {
          stat: 'Icebloom Ore Gain',
          operator: '',
          value: 1.5,
          unit: 'x',
        },
        gilded: 2,
        polychrome: 4,
      },
    ],
  },
  {
    id: 'pinguinus_ore',
    sourceId: 'Pinguinus Ore Card',
    name: 'Pinguinus Ore',
    category: 'ore',
    index: 37,
    entity: 'pinguinus',
    effects: [
      {
        effect: {
          stat: 'Pinguinus Ore Gain',
          operator: '',
          value: 1.5,
          unit: 'x',
        },
        gilded: 2,
        polychrome: 4,
      },
    ],
  },
  {
    id: 'macawrock_ore',
    sourceId: 'Macawrock Ore Card',
    name: 'Macawrock Ore',
    category: 'ore',
    index: 38,
    entity: 'macawrock',
    effects: [
      {
        effect: {
          stat: 'Macawrock Ore Gain',
          operator: '',
          value: 1.5,
          unit: 'x',
        },
        gilded: 2,
        polychrome: 4,
      },
    ],
  },
  {
    id: 'cocore_ore',
    sourceId: 'Cocore Ore Card',
    name: 'Cocore Ore',
    category: 'ore',
    index: 39,
    entity: 'cocore',
    effects: [
      {
        effect: {
          stat: 'Cocore Ore Gain',
          operator: '',
          value: 1.5,
          unit: 'x',
        },
        gilded: 2,
        polychrome: 4,
      },
    ],
  },
  {
    id: 'rafflenium_ore',
    sourceId: 'Rafflenium Ore Card',
    name: 'Rafflenium Ore',
    category: 'ore',
    index: 40,
    entity: 'rafflenium',
    effects: [
      {
        effect: {
          stat: 'Rafflenium Ore Gain',
          operator: '',
          value: 1.5,
          unit: 'x',
        },
        gilded: 2,
        polychrome: 4,
      },
    ],
  },
  {
    id: 'carnivorian_ore',
    sourceId: 'Carnivorian Ore Card',
    name: 'Carnivorian Ore',
    category: 'ore',
    index: 41,
    entity: 'carnivorian',
    effects: [
      {
        effect: {
          stat: 'Carnivorian Ore Gain',
          operator: '',
          value: 1.5,
          unit: 'x',
        },
        gilded: 2,
        polychrome: 4,
      },
    ],
  },
  {
    id: 'infernite_ore',
    sourceId: 'Infernite Ore Card',
    name: 'Infernite Ore',
    category: 'ore',
    index: 42,
    entity: 'infernite',
    effects: [
      {
        effect: {
          stat: 'Infernite Ore Gain',
          operator: '',
          value: 1.5,
          unit: 'x',
        },
        gilded: 2,
        polychrome: 4,
      },
    ],
  },
  {
    id: 'blood_onyx_ore',
    sourceId: 'Blood-Onyx Ore Card',
    name: 'Blood-Onyx Ore',
    category: 'ore',
    index: 43,
    entity: 'blood_onyx',
    effects: [
      {
        effect: {
          stat: 'Blood-Onyx Ore Gain',
          operator: '',
          value: 1.5,
          unit: 'x',
        },
        gilded: 2,
        polychrome: 4,
      },
    ],
  },
  {
    id: 'cyrogem_ore',
    sourceId: 'Cyrogem Ore Card',
    name: 'Cyrogem Ore',
    category: 'ore',
    index: 44,
    entity: 'cyrogem',
    effects: [
      {
        effect: {
          stat: 'Cyrogem Ore Gain',
          operator: '',
          value: 1.5,
          unit: 'x',
        },
        gilded: 2,
        polychrome: 4,
      },
    ],
  },
  {
    id: 'pinnaclite_ore',
    sourceId: 'Pinnaclite Ore Card',
    name: 'Pinnaclite Ore',
    category: 'ore',
    index: 45,
    entity: 'pinnaclite',
    effects: [
      {
        effect: {
          stat: 'Pinnaclite Ore Gain',
          operator: '',
          value: 1.5,
          unit: 'x',
        },
        gilded: 2,
        polychrome: 4,
      },
    ],
  },
  {
    id: 'omeletite_ore',
    sourceId: 'Omeletite Ore Card',
    name: 'Omeletite Ore',
    category: 'ore',
    index: 46,
    entity: 'omeletite',
    effects: [
      {
        effect: {
          stat: 'Omeletite Ore Gain',
          operator: '',
          value: 1.5,
          unit: 'x',
        },
        gilded: 2,
        polychrome: 4,
      },
    ],
  },
  {
    id: 'resinite_ore',
    sourceId: 'Resinite Ore Card',
    name: 'Resinite Ore',
    category: 'ore',
    index: 47,
    entity: 'resinite',
    effects: [
      {
        effect: {
          stat: 'Resinite Ore Gain',
          operator: '',
          value: 1.5,
          unit: 'x',
        },
        gilded: 2,
        polychrome: 4,
      },
    ],
  },
  {
    id: 'impactium_ore',
    sourceId: 'Impactium Ore Card',
    name: 'Impactium Ore',
    category: 'ore',
    index: 48,
    entity: 'impactium',
    effects: [
      {
        effect: {
          stat: 'Impactium Ore Gain',
          operator: '',
          value: 1.5,
          unit: 'x',
        },
        gilded: 2,
        polychrome: 4,
      },
    ],
  },
  {
    id: 'tricerastone_ore',
    sourceId: 'Tricerastone Ore Card',
    name: 'Tricerastone Ore',
    category: 'ore',
    index: 49,
    entity: 'tricerastone',
    effects: [
      {
        effect: {
          stat: 'Tricerastone Ore Gain',
          operator: '',
          value: 1.5,
          unit: 'x',
        },
        gilded: 2,
        polychrome: 4,
      },
    ],
  },
  {
    id: 'duelysium_ore',
    sourceId: 'Duelysium Ore Card',
    name: 'Duelysium Ore',
    category: 'ore',
    index: 50,
    entity: 'duelysium',
    effects: [
      {
        effect: {
          stat: 'Duelysium Ore Gain',
          operator: '',
          value: 1.5,
          unit: 'x',
        },
        gilded: 2,
        polychrome: 4,
      },
    ],
  },
  {
    id: 'arcusite_ore',
    sourceId: 'Arcusite Ore Card',
    name: 'Arcusite Ore',
    category: 'ore',
    index: 51,
    entity: 'arcusite',
    effects: [
      {
        effect: {
          stat: 'Arcusite Ore Gain',
          operator: '',
          value: 1.5,
          unit: 'x',
        },
        gilded: 2,
        polychrome: 4,
      },
    ],
  },
  {
    id: 'phalanxite_ore',
    sourceId: 'Phalanxite Ore Card',
    name: 'Phalanxite Ore',
    category: 'ore',
    index: 52,
    entity: 'phalanxite',
    effects: [
      {
        effect: {
          stat: 'Phalanxite Ore Gain',
          operator: '',
          value: 1.5,
          unit: 'x',
        },
        gilded: 2,
        polychrome: 4,
      },
    ],
  },
  {
    id: 'guardium_ore',
    sourceId: 'Guardium Ore Card',
    name: 'Guardium Ore',
    category: 'ore',
    index: 53,
    entity: 'guardium',
    effects: [
      {
        effect: {
          stat: 'Guardium Ore Gain',
          operator: '',
          value: 1.5,
          unit: 'x',
        },
        gilded: 2,
        polychrome: 4,
      },
    ],
  },
  {
    id: 'cognite_ore',
    sourceId: 'Cognite Ore Card',
    name: 'Cognite Ore',
    category: 'ore',
    index: 54,
    entity: 'cognite',
    effects: [
      {
        effect: {
          stat: 'Cognite Ore Gain',
          operator: '',
          value: 1.5,
          unit: 'x',
        },
        gilded: 2,
        polychrome: 4,
      },
    ],
  },
  {
    id: 'telophite_ore',
    sourceId: 'Telophite Ore Card',
    name: 'Telophite Ore',
    category: 'ore',
    index: 55,
    entity: 'telophite',
    effects: [
      {
        effect: {
          stat: 'Telophite Ore Gain',
          operator: '',
          value: 1.5,
          unit: 'x',
        },
        gilded: 2,
        polychrome: 4,
      },
    ],
  },
  {
    id: 'steamstone_ore',
    sourceId: 'Steamstone Ore Card',
    name: 'Steamstone Ore',
    category: 'ore',
    index: 56,
    entity: 'steamstone',
    effects: [
      {
        effect: {
          stat: 'Steamstone Ore Gain',
          operator: '',
          value: 1.5,
          unit: 'x',
        },
        gilded: 2,
        polychrome: 4,
      },
    ],
  },
  {
    id: 'equinine_ore',
    sourceId: 'Equinine Ore Card',
    name: 'Equinine Ore',
    category: 'ore',
    index: 57,
    entity: 'equinine',
    effects: [
      {
        effect: {
          stat: 'Equinine Ore Gain',
          operator: '',
          value: 1.5,
          unit: 'x',
        },
        gilded: 2,
        polychrome: 4,
      },
    ],
  },
  {
    id: 'dynamite_ore',
    sourceId: 'Dynamite Ore Card',
    name: 'Dynamite Ore',
    category: 'ore',
    index: 58,
    entity: 'dynamite',
    effects: [
      {
        effect: {
          stat: 'Dynamite Ore Gain',
          operator: '',
          value: 1.5,
          unit: 'x',
        },
        gilded: 2,
        polychrome: 4,
      },
    ],
  },
  {
    id: 'genevium_ore',
    sourceId: 'Genevium Ore Card',
    name: 'Genevium Ore',
    category: 'ore',
    index: 59,
    entity: 'genevium',
    effects: [
      {
        effect: {
          stat: 'Genevium Ore Gain',
          operator: '',
          value: 1.5,
          unit: 'x',
        },
        gilded: 2,
        polychrome: 4,
      },
    ],
  },
  {
    id: 'manhattite_ore',
    sourceId: 'Manhattite Ore Card',
    name: 'Manhattite Ore',
    category: 'ore',
    index: 60,
    entity: 'manhattite',
    effects: [
      {
        effect: {
          stat: 'Manhattite Ore Gain',
          operator: '',
          value: 1.5,
          unit: 'x',
        },
        gilded: 2,
        polychrome: 4,
      },
    ],
  },
  {
    id: 'rationium_ore',
    sourceId: 'Rationium Ore Card',
    name: 'Rationium Ore',
    category: 'ore',
    index: 61,
    entity: 'rationium',
    effects: [
      {
        effect: {
          stat: 'Rationium Ore Gain',
          operator: '',
          value: 1.5,
          unit: 'x',
        },
        gilded: 2,
        polychrome: 4,
      },
    ],
  },
  {
    id: 'vaporium_ore',
    sourceId: 'Vaporium Ore Card',
    name: 'Vaporium Ore',
    category: 'ore',
    index: 62,
    entity: 'vaporium',
    effects: [
      {
        effect: {
          stat: 'Vaporium Ore Gain',
          operator: '',
          value: 1.5,
          unit: 'x',
        },
        gilded: 2,
        polychrome: 4,
      },
    ],
  },
  {
    id: 'palmite_ore',
    sourceId: 'Palmite Ore Card',
    name: 'Palmite Ore',
    category: 'ore',
    index: 63,
    entity: 'palmite',
    effects: [
      {
        effect: {
          stat: 'Palmite Ore Gain',
          operator: '',
          value: 1.5,
          unit: 'x',
        },
        gilded: 2,
        polychrome: 4,
      },
    ],
  },
  {
    id: 'ransomite_ore',
    sourceId: 'Ransomite Ore Card',
    name: 'Ransomite Ore',
    category: 'ore',
    index: 64,
    entity: 'ransomite',
    effects: [
      {
        effect: {
          stat: 'Ransomite Ore Gain',
          operator: '',
          value: 1.5,
          unit: 'x',
        },
        gilded: 2,
        polychrome: 4,
      },
    ],
  },
  {
    id: 'mvpd_1988_ore',
    sourceId: 'MVPD-1988 Ore Card',
    name: 'MVPD-1988 Ore',
    category: 'ore',
    index: 65,
    entity: 'mvpd_1988',
    effects: [
      {
        effect: {
          stat: 'MVPD-1988 Ore Gain',
          operator: '',
          value: 1.5,
          unit: 'x',
        },
        gilded: 2,
        polychrome: 4,
      },
    ],
  },
  {
    id: 'chronite_ore',
    sourceId: 'Chronite Ore Card',
    name: 'Chronite Ore',
    category: 'ore',
    index: 66,
    entity: 'chronite',
    effects: [
      {
        effect: {
          stat: 'Chronite Ore Gain',
          operator: '',
          value: 1.5,
          unit: 'x',
        },
        gilded: 2,
        polychrome: 4,
      },
    ],
  },
  {
    id: 'hattium_ore',
    sourceId: 'Hattium Ore Card',
    name: 'Hattium Ore',
    category: 'ore',
    index: 67,
    entity: 'hattium',
    effects: [
      {
        effect: {
          stat: 'Hattium Ore Gain',
          operator: '',
          value: 1.5,
          unit: 'x',
        },
        gilded: 2,
        polychrome: 4,
      },
    ],
  },
  {
    id: 'pishalvite_ore',
    sourceId: 'Pishalvite Ore Card',
    name: 'Pishalvite Ore',
    category: 'ore',
    index: 68,
    entity: 'pishalvite',
    effects: [
      {
        effect: {
          stat: 'Pishalvite Ore Gain',
          operator: '',
          value: 1.5,
          unit: 'x',
        },
        gilded: 2,
        polychrome: 4,
      },
    ],
  },
  {
    id: 'teatimium_ore',
    sourceId: 'Teatimium Ore Card',
    name: 'Teatimium Ore',
    category: 'ore',
    index: 69,
    entity: 'teatimium',
    effects: [
      {
        effect: {
          stat: 'Teatimium Ore Gain',
          operator: '',
          value: 1.5,
          unit: 'x',
        },
        gilded: 2,
        polychrome: 4,
      },
    ],
  },
  {
    id: 'rumium_ore',
    sourceId: 'Rumium Ore Card',
    name: 'Rumium Ore',
    category: 'ore',
    index: 70,
    entity: 'rumium',
    effects: [
      {
        effect: {
          stat: 'Rumium Ore Gain',
          operator: '',
          value: 1.5,
          unit: 'x',
        },
        gilded: 2,
        polychrome: 4,
      },
    ],
  },
  {
    id: 'anchorium_ore',
    sourceId: 'Anchorium Ore Card',
    name: 'Anchorium Ore',
    category: 'ore',
    index: 71,
    entity: 'anchorium',
    effects: [
      {
        effect: {
          stat: 'Anchorium Ore Gain',
          operator: '',
          value: 1.5,
          unit: 'x',
        },
        gilded: 2,
        polychrome: 4,
      },
    ],
  },
  {
    id: 'mateyum_ore',
    sourceId: 'Mateyum Ore Card',
    name: 'Mateyum Ore',
    category: 'ore',
    index: 72,
    entity: 'mateyum',
    effects: [
      {
        effect: {
          stat: 'Mateyum Ore Gain',
          operator: '',
          value: 1.5,
          unit: 'x',
        },
        gilded: 2,
        polychrome: 4,
      },
    ],
  },
  {
    id: 'hookite_ore',
    sourceId: 'Hookite Ore Card',
    name: 'Hookite Ore',
    category: 'ore',
    index: 73,
    entity: 'hookite',
    effects: [
      {
        effect: {
          stat: 'Hookite Ore Gain',
          operator: '',
          value: 1.5,
          unit: 'x',
        },
        gilded: 2,
        polychrome: 4,
      },
    ],
  },
  {
    id: 'carpetite_ore',
    sourceId: 'Carpetite Ore Card',
    name: 'Carpetite Ore',
    category: 'ore',
    index: 74,
    entity: 'carpetite',
    effects: [
      {
        effect: {
          stat: 'Carpetite Ore Gain',
          operator: '',
          value: 1.5,
          unit: 'x',
        },
        gilded: 2,
        polychrome: 4,
      },
    ],
  },
  {
    id: 'djinnium_ore',
    sourceId: 'Djinnium Ore Card',
    name: 'Djinnium Ore',
    category: 'ore',
    index: 75,
    entity: 'djinnium',
    effects: [
      {
        effect: {
          stat: 'Djinnium Ore Gain',
          operator: '',
          value: 1.5,
          unit: 'x',
        },
        gilded: 2,
        polychrome: 4,
      },
    ],
  },
  {
    id: 'sinbadium_ore',
    sourceId: 'Sinbadium Ore Card',
    name: 'Sinbadium Ore',
    category: 'ore',
    index: 76,
    entity: 'sinbadium',
    effects: [
      {
        effect: {
          stat: 'Sinbadium Ore Gain',
          operator: '',
          value: 1.5,
          unit: 'x',
        },
        gilded: 2,
        polychrome: 4,
      },
    ],
  },
  {
    id: 'turbanite_ore',
    sourceId: 'Turbanite Ore Card',
    name: 'Turbanite Ore',
    category: 'ore',
    index: 77,
    entity: 'turbanite',
    effects: [
      {
        effect: {
          stat: 'Turbanite Ore Gain',
          operator: '',
          value: 1.5,
          unit: 'x',
        },
        gilded: 2,
        polychrome: 4,
      },
    ],
  },
  {
    id: 'carriagum_ore',
    sourceId: 'Carriagum Ore Card',
    name: 'Carriagum Ore',
    category: 'ore',
    index: 78,
    entity: 'carriagum',
    effects: [
      {
        effect: {
          stat: 'Carriagum Ore Gain',
          operator: '',
          value: 1.5,
          unit: 'x',
        },
        gilded: 2,
        polychrome: 4,
      },
    ],
  },
  {
    id: 'crystal_rose_ore',
    sourceId: 'Crystal-Rose Ore Card',
    name: 'Crystal-Rose Ore',
    category: 'ore',
    index: 79,
    entity: 'crystal_rose',
    effects: [
      {
        effect: {
          stat: 'Crystal-Rose Ore Gain',
          operator: '',
          value: 1.5,
          unit: 'x',
        },
        gilded: 2,
        polychrome: 4,
      },
    ],
  },
  {
    id: 'frogstone_ore',
    sourceId: 'Frogstone Ore Card',
    name: 'Frogstone Ore',
    category: 'ore',
    index: 80,
    entity: 'frogstone',
    effects: [
      {
        effect: {
          stat: 'Frogstone Ore Gain',
          operator: '',
          value: 1.5,
          unit: 'x',
        },
        gilded: 2,
        polychrome: 4,
      },
    ],
  },
  {
    id: 'slipperite_ore',
    sourceId: 'Slipperite Ore Card',
    name: 'Slipperite Ore',
    category: 'ore',
    index: 81,
    entity: 'slipperite',
    effects: [
      {
        effect: {
          stat: 'Slipperite Ore Gain',
          operator: '',
          value: 1.5,
          unit: 'x',
        },
        gilded: 2,
        polychrome: 4,
      },
    ],
  },
  {
    id: 'jellystone_ore',
    sourceId: 'Jellystone Ore Card',
    name: 'Jellystone Ore',
    category: 'ore',
    index: 82,
    entity: 'jellystone',
    effects: [
      {
        effect: {
          stat: 'Jellystone Ore Gain',
          operator: '',
          value: 1.5,
          unit: 'x',
        },
        gilded: 2,
        polychrome: 4,
      },
    ],
  },
  {
    id: 'lollipopite_ore',
    sourceId: 'Lollipopite Ore Card',
    name: 'Lollipopite Ore',
    category: 'ore',
    index: 83,
    entity: 'lollipopite',
    effects: [
      {
        effect: {
          stat: 'Lollipopite Ore Gain',
          operator: '',
          value: 1.5,
          unit: 'x',
        },
        gilded: 2,
        polychrome: 4,
      },
    ],
  },
  {
    id: 'mintium_ore',
    sourceId: 'Mintium Ore Card',
    name: 'Mintium Ore',
    category: 'ore',
    index: 84,
    entity: 'mintium',
    effects: [
      {
        effect: {
          stat: 'Mintium Ore Gain',
          operator: '',
          value: 1.5,
          unit: 'x',
        },
        gilded: 2,
        polychrome: 4,
      },
    ],
  },
  {
    id: 'neopolium_ore',
    sourceId: 'Neopolium Ore Card',
    name: 'Neopolium Ore',
    category: 'ore',
    index: 85,
    entity: 'neopolium',
    effects: [
      {
        effect: {
          stat: 'Neopolium Ore Gain',
          operator: '',
          value: 1.5,
          unit: 'x',
        },
        gilded: 2,
        polychrome: 4,
      },
    ],
  },
  {
    id: 'tin_bar',
    sourceId: 'Tin Bar Card',
    name: 'Tin Bar',
    category: 'bar',
    index: 0,
    entity: 'tin_bar',
    effects: [
      {
        effect: { stat: 'Tin Bar Gain', operator: '', value: 1.5, unit: 'x' },
        gilded: 2,
        polychrome: 4,
      },
    ],
  },
  {
    id: 'copper_bar',
    sourceId: 'Copper Bar Card',
    name: 'Copper Bar',
    category: 'bar',
    index: 1,
    entity: 'copper_bar',
    effects: [
      {
        effect: {
          stat: 'Copper Bar Gain',
          operator: '',
          value: 1.5,
          unit: 'x',
        },
        gilded: 2,
        polychrome: 4,
      },
    ],
  },
  {
    id: 'mithril_bar',
    sourceId: 'Mithril Bar Card',
    name: 'Mithril Bar',
    category: 'bar',
    index: 2,
    entity: 'mithril_bar',
    effects: [
      {
        effect: {
          stat: 'Mithril Bar Gain',
          operator: '',
          value: 1.5,
          unit: 'x',
        },
        gilded: 2,
        polychrome: 4,
      },
    ],
  },
  {
    id: 'adamant_bar',
    sourceId: 'Adamant Bar Card',
    name: 'Adamant Bar',
    category: 'bar',
    index: 3,
    entity: 'adamant_bar',
    effects: [
      {
        effect: {
          stat: 'Adamant Bar Gain',
          operator: '',
          value: 1.5,
          unit: 'x',
        },
        gilded: 2,
        polychrome: 4,
      },
    ],
  },
  {
    id: 'runite_bar',
    sourceId: 'Runite Bar Card',
    name: 'Runite Bar',
    category: 'bar',
    index: 4,
    entity: 'runite_bar',
    effects: [
      {
        effect: {
          stat: 'Runite Bar Gain',
          operator: '',
          value: 1.5,
          unit: 'x',
        },
        gilded: 2,
        polychrome: 4,
      },
    ],
  },
  {
    id: 'citrine_bar',
    sourceId: 'Citrine Bar Card',
    name: 'Citrine Bar',
    category: 'bar',
    index: 5,
    entity: 'citrine_bar',
    effects: [
      {
        effect: {
          stat: 'Citrine Bar Gain',
          operator: '',
          value: 1.5,
          unit: 'x',
        },
        gilded: 2,
        polychrome: 4,
      },
    ],
  },
  {
    id: 'amethyst_bar',
    sourceId: 'Amethyst Bar Card',
    name: 'Amethyst Bar',
    category: 'bar',
    index: 6,
    entity: 'amethyst_bar',
    effects: [
      {
        effect: {
          stat: 'Amethyst Bar Gain',
          operator: '',
          value: 1.5,
          unit: 'x',
        },
        gilded: 2,
        polychrome: 4,
      },
    ],
  },
  {
    id: 'topaz_bar',
    sourceId: 'Topaz Bar Card',
    name: 'Topaz Bar',
    category: 'bar',
    index: 7,
    entity: 'topaz_bar',
    effects: [
      {
        effect: { stat: 'Topaz Bar Gain', operator: '', value: 1.5, unit: 'x' },
        gilded: 2,
        polychrome: 4,
      },
    ],
  },
  {
    id: 'obsidian_bar',
    sourceId: 'Obsidian Bar Card',
    name: 'Obsidian Bar',
    category: 'bar',
    index: 8,
    entity: 'obsidian_bar',
    effects: [
      {
        effect: {
          stat: 'Obsidian Bar Gain',
          operator: '',
          value: 1.5,
          unit: 'x',
        },
        gilded: 2,
        polychrome: 4,
      },
    ],
  },
  {
    id: 'demonite_bar',
    sourceId: 'Demonite Bar Card',
    name: 'Demonite Bar',
    category: 'bar',
    index: 9,
    entity: 'demonite_bar',
    effects: [
      {
        effect: {
          stat: 'Demonite Bar Gain',
          operator: '',
          value: 1.5,
          unit: 'x',
        },
        gilded: 2,
        polychrome: 4,
      },
    ],
  },
  {
    id: 'vr_tin_bar',
    sourceId: 'VR-Tin Bar Card',
    name: 'VR-Tin Bar',
    category: 'bar',
    index: 10,
    entity: 'vr_tin_bar',
    effects: [
      {
        effect: {
          stat: 'VR-Tin Bar Gain',
          operator: '',
          value: 1.5,
          unit: 'x',
        },
        gilded: 2,
        polychrome: 4,
      },
    ],
  },
  {
    id: 'vr_amethyst_bar',
    sourceId: 'VR-Amethyst Bar Card',
    name: 'VR-Amethyst Bar',
    category: 'bar',
    index: 11,
    entity: 'vr_amethyst_bar',
    effects: [
      {
        effect: {
          stat: 'VR-Amethyst Bar Gain',
          operator: '',
          value: 1.5,
          unit: 'x',
        },
        gilded: 2,
        polychrome: 4,
      },
    ],
  },
  {
    id: 'vr_demonite_bar',
    sourceId: 'VR-Demonite Bar Card',
    name: 'VR-Demonite Bar',
    category: 'bar',
    index: 12,
    entity: 'vr_demonite_bar',
    effects: [
      {
        effect: {
          stat: 'VR-Demonite Bar Gain',
          operator: '',
          value: 1.5,
          unit: 'x',
        },
        gilded: 2,
        polychrome: 4,
      },
    ],
  },
  {
    id: 'vr_error_bar',
    sourceId: 'VR-ERROR Bar Card',
    name: 'VR-ERROR Bar',
    category: 'bar',
    index: 13,
    entity: 'vr_error_bar',
    effects: [
      {
        effect: {
          stat: 'VR-ERROR Bar Gain',
          operator: '',
          value: 1.5,
          unit: 'x',
        },
        gilded: 2,
        polychrome: 4,
      },
    ],
  },
  {
    id: 'lunarium_bar',
    sourceId: 'Lunarium Bar Card',
    name: 'Lunarium Bar',
    category: 'bar',
    index: 14,
    entity: 'lunarium_bar',
    effects: [
      {
        effect: {
          stat: 'Lunarium Bar Gain',
          operator: '',
          value: 1.5,
          unit: 'x',
        },
        gilded: 2,
        polychrome: 4,
      },
    ],
  },
  {
    id: 'earth_c_137_bar',
    sourceId: 'Earth-C-137 Bar Card',
    name: 'Earth-C-137 Bar',
    category: 'bar',
    index: 15,
    entity: 'earth_c_137_bar',
    effects: [
      {
        effect: {
          stat: 'Earth-C-137 Bar Gain',
          operator: '',
          value: 1.5,
          unit: 'x',
        },
        gilded: 2,
        polychrome: 4,
      },
    ],
  },
  {
    id: 'meteorite_bar',
    sourceId: 'Meteorite Bar Card',
    name: 'Meteorite Bar',
    category: 'bar',
    index: 16,
    entity: 'meteorite_bar',
    effects: [
      {
        effect: {
          stat: 'Meteorite Bar Gain',
          operator: '',
          value: 1.5,
          unit: 'x',
        },
        gilded: 2,
        polychrome: 4,
      },
    ],
  },
  {
    id: 'singularity_bar',
    sourceId: 'Singularity Bar Card',
    name: 'Singularity Bar',
    category: 'bar',
    index: 17,
    entity: 'singularity_bar',
    effects: [
      {
        effect: {
          stat: 'Singularity Bar Gain',
          operator: '',
          value: 1.5,
          unit: 'x',
        },
        gilded: 2,
        polychrome: 4,
      },
    ],
  },
  {
    id: 'halium_bar',
    sourceId: 'Halium Bar Card',
    name: 'Halium Bar',
    category: 'bar',
    index: 18,
    entity: 'halium_bar',
    effects: [
      {
        effect: {
          stat: 'Halium Bar Gain',
          operator: '',
          value: 1.5,
          unit: 'x',
        },
        gilded: 2,
        polychrome: 4,
      },
    ],
  },
  {
    id: 'blasphemite_bar',
    sourceId: 'Blasphemite Bar Card',
    name: 'Blasphemite Bar',
    category: 'bar',
    index: 19,
    entity: 'blasphemite_bar',
    effects: [
      {
        effect: {
          stat: 'Blasphemite Bar Gain',
          operator: '',
          value: 1.5,
          unit: 'x',
        },
        gilded: 2,
        polychrome: 4,
      },
    ],
  },
  {
    id: 'angelite_bar',
    sourceId: 'Angelite Bar Card',
    name: 'Angelite Bar',
    category: 'bar',
    index: 20,
    entity: 'angelite_bar',
    effects: [
      {
        effect: {
          stat: 'Angelite Bar Gain',
          operator: '',
          value: 1.5,
          unit: 'x',
        },
        gilded: 2,
        polychrome: 4,
      },
    ],
  },
  {
    id: 'elysium_bar',
    sourceId: 'Elysium Bar Card',
    name: 'Elysium Bar',
    category: 'bar',
    index: 21,
    entity: 'elysium_bar',
    effects: [
      {
        effect: {
          stat: 'Elysium Bar Gain',
          operator: '',
          value: 1.5,
          unit: 'x',
        },
        gilded: 2,
        polychrome: 4,
      },
    ],
  },
  {
    id: 'enemite_bar',
    sourceId: 'Enemite Bar Card',
    name: 'Enemite Bar',
    category: 'bar',
    index: 22,
    entity: 'enemite_bar',
    effects: [
      {
        effect: {
          stat: 'Enemite Bar Gain',
          operator: '',
          value: 1.5,
          unit: 'x',
        },
        gilded: 2,
        polychrome: 4,
      },
    ],
  },
  {
    id: 'beepboopium_bar',
    sourceId: 'Beepboopium Bar Card',
    name: 'Beepboopium Bar',
    category: 'bar',
    index: 23,
    entity: 'beepboopium_bar',
    effects: [
      {
        effect: {
          stat: 'Beepboopium Bar Gain',
          operator: '',
          value: 1.5,
          unit: 'x',
        },
        gilded: 2,
        polychrome: 4,
      },
    ],
  },
  {
    id: 'radion_73_bar',
    sourceId: 'Radion-73 Bar Card',
    name: 'Radion-73 Bar',
    category: 'bar',
    index: 24,
    entity: 'radion_73_bar',
    effects: [
      {
        effect: {
          stat: 'Radion-73 Bar Gain',
          operator: '',
          value: 1.5,
          unit: 'x',
        },
        gilded: 2,
        polychrome: 4,
      },
    ],
  },
  {
    id: 'cranium_bar',
    sourceId: 'Cranium Bar Card',
    name: 'Cranium Bar',
    category: 'bar',
    index: 25,
    entity: 'cranium_bar',
    effects: [
      {
        effect: {
          stat: 'Cranium Bar Gain',
          operator: '',
          value: 1.5,
          unit: 'x',
        },
        gilded: 2,
        polychrome: 4,
      },
    ],
  },
  {
    id: 'lapis_bar',
    sourceId: 'Lapis Bar Card',
    name: 'Lapis Bar',
    category: 'bar',
    index: 26,
    entity: 'lapis_bar',
    effects: [
      {
        effect: { stat: 'Lapis Bar Gain', operator: '', value: 1.5, unit: 'x' },
        gilded: 2,
        polychrome: 4,
      },
    ],
  },
  {
    id: 'quartz_bar',
    sourceId: 'Quartz Bar Card',
    name: 'Quartz Bar',
    category: 'bar',
    index: 27,
    entity: 'quartz_bar',
    effects: [
      {
        effect: {
          stat: 'Quartz Bar Gain',
          operator: '',
          value: 1.5,
          unit: 'x',
        },
        gilded: 2,
        polychrome: 4,
      },
    ],
  },
  {
    id: 'glacialite_bar',
    sourceId: 'Glacialite Bar Card',
    name: 'Glacialite Bar',
    category: 'bar',
    index: 28,
    entity: 'glacialite_bar',
    effects: [
      {
        effect: {
          stat: 'Glacialite Bar Gain',
          operator: '',
          value: 1.5,
          unit: 'x',
        },
        gilded: 2,
        polychrome: 4,
      },
    ],
  },
  {
    id: 'twinklestone_bar',
    sourceId: 'Twinklestone Bar Card',
    name: 'Twinklestone Bar',
    category: 'bar',
    index: 29,
    entity: 'twinklestone_bar',
    effects: [
      {
        effect: {
          stat: 'Twinklestone Bar Gain',
          operator: '',
          value: 1.5,
          unit: 'x',
        },
        gilded: 2,
        polychrome: 4,
      },
    ],
  },
  {
    id: 'sandcasium_bar',
    sourceId: 'Sandcasium Bar Card',
    name: 'Sandcasium Bar',
    category: 'bar',
    index: 30,
    entity: 'sandcasium_bar',
    effects: [
      {
        effect: {
          stat: 'Sandcasium Bar Gain',
          operator: '',
          value: 1.5,
          unit: 'x',
        },
        gilded: 2,
        polychrome: 4,
      },
    ],
  },
  {
    id: 'clamite_bar',
    sourceId: 'Clamite Bar Card',
    name: 'Clamite Bar',
    category: 'bar',
    index: 31,
    entity: 'clamite_bar',
    effects: [
      {
        effect: {
          stat: 'Clamite Bar Gain',
          operator: '',
          value: 1.5,
          unit: 'x',
        },
        gilded: 2,
        polychrome: 4,
      },
    ],
  },
  {
    id: 'thunderstone_bar',
    sourceId: 'Thunderstone Bar Card',
    name: 'Thunderstone Bar',
    category: 'bar',
    index: 32,
    entity: 'thunderstone_bar',
    effects: [
      {
        effect: {
          stat: 'Thunderstone Bar Gain',
          operator: '',
          value: 1.5,
          unit: 'x',
        },
        gilded: 2,
        polychrome: 4,
      },
    ],
  },
  {
    id: 'crabrock_bar',
    sourceId: 'Crabrock Bar Card',
    name: 'Crabrock Bar',
    category: 'bar',
    index: 33,
    entity: 'crabrock_bar',
    effects: [
      {
        effect: {
          stat: 'Crabrock Bar Gain',
          operator: '',
          value: 1.5,
          unit: 'x',
        },
        gilded: 2,
        polychrome: 4,
      },
    ],
  },
  {
    id: 'hailstone_bar',
    sourceId: 'Hailstone Bar Card',
    name: 'Hailstone Bar',
    category: 'bar',
    index: 34,
    entity: 'hailstone_bar',
    effects: [
      {
        effect: {
          stat: 'Hailstone Bar Gain',
          operator: '',
          value: 1.5,
          unit: 'x',
        },
        gilded: 2,
        polychrome: 4,
      },
    ],
  },
  {
    id: 'frostbite_bar',
    sourceId: 'Frostbite Bar Card',
    name: 'Frostbite Bar',
    category: 'bar',
    index: 35,
    entity: 'frostbite_bar',
    effects: [
      {
        effect: {
          stat: 'Frostbite Bar Gain',
          operator: '',
          value: 1.5,
          unit: 'x',
        },
        gilded: 2,
        polychrome: 4,
      },
    ],
  },
  {
    id: 'icebloom_bar',
    sourceId: 'Icebloom Bar Card',
    name: 'Icebloom Bar',
    category: 'bar',
    index: 36,
    entity: 'icebloom_bar',
    effects: [
      {
        effect: {
          stat: 'Icebloom Bar Gain',
          operator: '',
          value: 1.5,
          unit: 'x',
        },
        gilded: 2,
        polychrome: 4,
      },
    ],
  },
  {
    id: 'pinguinus_bar',
    sourceId: 'Pinguinus Bar Card',
    name: 'Pinguinus Bar',
    category: 'bar',
    index: 37,
    entity: 'pinguinus_bar',
    effects: [
      {
        effect: {
          stat: 'Pinguinus Bar Gain',
          operator: '',
          value: 1.5,
          unit: 'x',
        },
        gilded: 2,
        polychrome: 4,
      },
    ],
  },
  {
    id: 'macawrock_bar',
    sourceId: 'Macawrock Bar Card',
    name: 'Macawrock Bar',
    category: 'bar',
    index: 38,
    entity: 'macawrock_bar',
    effects: [
      {
        effect: {
          stat: 'Macawrock Bar Gain',
          operator: '',
          value: 1.5,
          unit: 'x',
        },
        gilded: 2,
        polychrome: 4,
      },
    ],
  },
  {
    id: 'cocore_bar',
    sourceId: 'Cocore Bar Card',
    name: 'Cocore Bar',
    category: 'bar',
    index: 39,
    entity: 'cocore_bar',
    effects: [
      {
        effect: {
          stat: 'Cocore Bar Gain',
          operator: '',
          value: 1.5,
          unit: 'x',
        },
        gilded: 2,
        polychrome: 4,
      },
    ],
  },
  {
    id: 'rafflenium_bar',
    sourceId: 'Rafflenium Bar Card',
    name: 'Rafflenium Bar',
    category: 'bar',
    index: 40,
    entity: 'rafflenium_bar',
    effects: [
      {
        effect: {
          stat: 'Rafflenium Bar Gain',
          operator: '',
          value: 1.5,
          unit: 'x',
        },
        gilded: 2,
        polychrome: 4,
      },
    ],
  },
  {
    id: 'carnivorian_bar',
    sourceId: 'Carnivorian Bar Card',
    name: 'Carnivorian Bar',
    category: 'bar',
    index: 41,
    entity: 'carnivorian_bar',
    effects: [
      {
        effect: {
          stat: 'Carnivorian Bar Gain',
          operator: '',
          value: 1.5,
          unit: 'x',
        },
        gilded: 2,
        polychrome: 4,
      },
    ],
  },
  {
    id: 'infernite_bar',
    sourceId: 'Infernite Bar Card',
    name: 'Infernite Bar',
    category: 'bar',
    index: 42,
    entity: 'infernite_bar',
    effects: [
      {
        effect: {
          stat: 'Infernite Bar Gain',
          operator: '',
          value: 1.5,
          unit: 'x',
        },
        gilded: 2,
        polychrome: 4,
      },
    ],
  },
  {
    id: 'blood_onyx_bar',
    sourceId: 'Blood-Onyx Bar Card',
    name: 'Blood-Onyx Bar',
    category: 'bar',
    index: 43,
    entity: 'blood_onyx_bar',
    effects: [
      {
        effect: {
          stat: 'Blood-Onyx Bar Gain',
          operator: '',
          value: 1.5,
          unit: 'x',
        },
        gilded: 2,
        polychrome: 4,
      },
    ],
  },
  {
    id: 'cyrogem_bar',
    sourceId: 'Cyrogem Bar Card',
    name: 'Cyrogem Bar',
    category: 'bar',
    index: 44,
    entity: 'cyrogem_bar',
    effects: [
      {
        effect: {
          stat: 'Cyrogem Bar Gain',
          operator: '',
          value: 1.5,
          unit: 'x',
        },
        gilded: 2,
        polychrome: 4,
      },
    ],
  },
  {
    id: 'pinnaclite_bar',
    sourceId: 'Pinnaclite Bar Card',
    name: 'Pinnaclite Bar',
    category: 'bar',
    index: 45,
    entity: 'pinnaclite_bar',
    effects: [
      {
        effect: {
          stat: 'Pinnaclite Bar Gain',
          operator: '',
          value: 1.5,
          unit: 'x',
        },
        gilded: 2,
        polychrome: 4,
      },
    ],
  },
  {
    id: 'omeletite_bar',
    sourceId: 'Omeletite Bar Card',
    name: 'Omeletite Bar',
    category: 'bar',
    index: 46,
    entity: 'omeletite_bar',
    effects: [
      {
        effect: {
          stat: 'Omeletite Bar Gain',
          operator: '',
          value: 1.5,
          unit: 'x',
        },
        gilded: 2,
        polychrome: 4,
      },
    ],
  },
  {
    id: 'resinite_bar',
    sourceId: 'Resinite Bar Card',
    name: 'Resinite Bar',
    category: 'bar',
    index: 47,
    entity: 'resinite_bar',
    effects: [
      {
        effect: {
          stat: 'Resinite Bar Gain',
          operator: '',
          value: 1.5,
          unit: 'x',
        },
        gilded: 2,
        polychrome: 4,
      },
    ],
  },
  {
    id: 'impactium_bar',
    sourceId: 'Impactium Bar Card',
    name: 'Impactium Bar',
    category: 'bar',
    index: 48,
    entity: 'impactium_bar',
    effects: [
      {
        effect: {
          stat: 'Impactium Bar Gain',
          operator: '',
          value: 1.5,
          unit: 'x',
        },
        gilded: 2,
        polychrome: 4,
      },
    ],
  },
  {
    id: 'tricerastone_bar',
    sourceId: 'Tricerastone Bar Card',
    name: 'Tricerastone Bar',
    category: 'bar',
    index: 49,
    entity: 'tricerastone_bar',
    effects: [
      {
        effect: {
          stat: 'Tricerastone Bar Gain',
          operator: '',
          value: 1.5,
          unit: 'x',
        },
        gilded: 2,
        polychrome: 4,
      },
    ],
  },
  {
    id: 'duelysium_bar',
    sourceId: 'Duelysium Bar Card',
    name: 'Duelysium Bar',
    category: 'bar',
    index: 50,
    entity: 'duelysium_bar',
    effects: [
      {
        effect: {
          stat: 'Duelysium Bar Gain',
          operator: '',
          value: 1.5,
          unit: 'x',
        },
        gilded: 2,
        polychrome: 4,
      },
    ],
  },
  {
    id: 'arcusite_bar',
    sourceId: 'Arcusite Bar Card',
    name: 'Arcusite Bar',
    category: 'bar',
    index: 51,
    entity: 'arcusite_bar',
    effects: [
      {
        effect: {
          stat: 'Arcusite Bar Gain',
          operator: '',
          value: 1.5,
          unit: 'x',
        },
        gilded: 2,
        polychrome: 4,
      },
    ],
  },
  {
    id: 'phalanxite_bar',
    sourceId: 'Phalanxite Bar Card',
    name: 'Phalanxite Bar',
    category: 'bar',
    index: 52,
    entity: 'phalanxite_bar',
    effects: [
      {
        effect: {
          stat: 'Phalanxite Bar Gain',
          operator: '',
          value: 1.5,
          unit: 'x',
        },
        gilded: 2,
        polychrome: 4,
      },
    ],
  },
  {
    id: 'guardium_bar',
    sourceId: 'Guardium Bar Card',
    name: 'Guardium Bar',
    category: 'bar',
    index: 53,
    entity: 'guardium_bar',
    effects: [
      {
        effect: {
          stat: 'Guardium Bar Gain',
          operator: '',
          value: 1.5,
          unit: 'x',
        },
        gilded: 2,
        polychrome: 4,
      },
    ],
  },
  {
    id: 'cognite_bar',
    sourceId: 'Cognite Bar Card',
    name: 'Cognite Bar',
    category: 'bar',
    index: 54,
    entity: 'cognite_bar',
    effects: [
      {
        effect: {
          stat: 'Cognite Bar Gain',
          operator: '',
          value: 1.5,
          unit: 'x',
        },
        gilded: 2,
        polychrome: 4,
      },
    ],
  },
  {
    id: 'telophite_bar',
    sourceId: 'Telophite Bar Card',
    name: 'Telophite Bar',
    category: 'bar',
    index: 55,
    entity: 'telophite_bar',
    effects: [
      {
        effect: {
          stat: 'Telophite Bar Gain',
          operator: '',
          value: 1.5,
          unit: 'x',
        },
        gilded: 2,
        polychrome: 4,
      },
    ],
  },
  {
    id: 'steamstone_bar',
    sourceId: 'Steamstone Bar Card',
    name: 'Steamstone Bar',
    category: 'bar',
    index: 56,
    entity: 'steamstone_bar',
    effects: [
      {
        effect: {
          stat: 'Steamstone Bar Gain',
          operator: '',
          value: 1.5,
          unit: 'x',
        },
        gilded: 2,
        polychrome: 4,
      },
    ],
  },
  {
    id: 'equinine_bar',
    sourceId: 'Equinine Bar Card',
    name: 'Equinine Bar',
    category: 'bar',
    index: 57,
    entity: 'equinine_bar',
    effects: [
      {
        effect: {
          stat: 'Equinine Bar Gain',
          operator: '',
          value: 1.5,
          unit: 'x',
        },
        gilded: 2,
        polychrome: 4,
      },
    ],
  },
  {
    id: 'dynamite_bar',
    sourceId: 'Dynamite Bar Card',
    name: 'Dynamite Bar',
    category: 'bar',
    index: 58,
    entity: 'dynamite_bar',
    effects: [
      {
        effect: {
          stat: 'Dynamite Bar Gain',
          operator: '',
          value: 1.5,
          unit: 'x',
        },
        gilded: 2,
        polychrome: 4,
      },
    ],
  },
  {
    id: 'genevium_bar',
    sourceId: 'Genevium Bar Card',
    name: 'Genevium Bar',
    category: 'bar',
    index: 59,
    entity: 'genevium_bar',
    effects: [
      {
        effect: {
          stat: 'Genevium Bar Gain',
          operator: '',
          value: 1.5,
          unit: 'x',
        },
        gilded: 2,
        polychrome: 4,
      },
    ],
  },
  {
    id: 'manhattite_bar',
    sourceId: 'Manhattite Bar Card',
    name: 'Manhattite Bar',
    category: 'bar',
    index: 60,
    entity: 'manhattite_bar',
    effects: [
      {
        effect: {
          stat: 'Manhattite Bar Gain',
          operator: '',
          value: 1.5,
          unit: 'x',
        },
        gilded: 2,
        polychrome: 4,
      },
    ],
  },
  {
    id: 'rationium_bar',
    sourceId: 'Rationium Bar Card',
    name: 'Rationium Bar',
    category: 'bar',
    index: 61,
    entity: 'rationium_bar',
    effects: [
      {
        effect: {
          stat: 'Rationium Bar Gain',
          operator: '',
          value: 1.5,
          unit: 'x',
        },
        gilded: 2,
        polychrome: 4,
      },
    ],
  },
  {
    id: 'vaporium_bar',
    sourceId: 'Vaporium Bar Card',
    name: 'Vaporium Bar',
    category: 'bar',
    index: 62,
    entity: 'vaporium_bar',
    effects: [
      {
        effect: {
          stat: 'Vaporium Bar Gain',
          operator: '',
          value: 1.5,
          unit: 'x',
        },
        gilded: 2,
        polychrome: 4,
      },
    ],
  },
  {
    id: 'palmite_bar',
    sourceId: 'Palmite Bar Card',
    name: 'Palmite Bar',
    category: 'bar',
    index: 63,
    entity: 'palmite_bar',
    effects: [
      {
        effect: {
          stat: 'Palmite Bar Gain',
          operator: '',
          value: 1.5,
          unit: 'x',
        },
        gilded: 2,
        polychrome: 4,
      },
    ],
  },
  {
    id: 'ransomite_bar',
    sourceId: 'Ransomite Bar Card',
    name: 'Ransomite Bar',
    category: 'bar',
    index: 64,
    entity: 'ransomite_bar',
    effects: [
      {
        effect: {
          stat: 'Ransomite Bar Gain',
          operator: '',
          value: 1.5,
          unit: 'x',
        },
        gilded: 2,
        polychrome: 4,
      },
    ],
  },
  {
    id: 'mvpd_1988_bar',
    sourceId: 'MVPD-1988 Bar Card',
    name: 'MVPD-1988 Bar',
    category: 'bar',
    index: 65,
    entity: 'mvpd_1988_bar',
    effects: [
      {
        effect: {
          stat: 'MVPD-1988 Bar Gain',
          operator: '',
          value: 1.5,
          unit: 'x',
        },
        gilded: 2,
        polychrome: 4,
      },
    ],
  },
  {
    id: 'chronite_bar',
    sourceId: 'Chronite Bar Card',
    name: 'Chronite Bar',
    category: 'bar',
    index: 66,
    entity: 'chronite_bar',
    effects: [
      {
        effect: {
          stat: 'Chronite Bar Gain',
          operator: '',
          value: 1.5,
          unit: 'x',
        },
        gilded: 2,
        polychrome: 4,
      },
    ],
  },
  {
    id: 'hattium_bar',
    sourceId: 'Hattium Bar Card',
    name: 'Hattium Bar',
    category: 'bar',
    index: 67,
    entity: 'hattium_bar',
    effects: [
      {
        effect: {
          stat: 'Hattium Bar Gain',
          operator: '',
          value: 1.5,
          unit: 'x',
        },
        gilded: 2,
        polychrome: 4,
      },
    ],
  },
  {
    id: 'pishalvite_bar',
    sourceId: 'Pishalvite Bar Card',
    name: 'Pishalvite Bar',
    category: 'bar',
    index: 68,
    entity: 'pishalvite_bar',
    effects: [
      {
        effect: {
          stat: 'Pishalvite Bar Gain',
          operator: '',
          value: 1.5,
          unit: 'x',
        },
        gilded: 2,
        polychrome: 4,
      },
    ],
  },
  {
    id: 'teatimium_bar',
    sourceId: 'Teatimium Bar Card',
    name: 'Teatimium Bar',
    category: 'bar',
    index: 69,
    entity: 'teatimium_bar',
    effects: [
      {
        effect: {
          stat: 'Teatimium Bar Gain',
          operator: '',
          value: 1.5,
          unit: 'x',
        },
        gilded: 2,
        polychrome: 4,
      },
    ],
  },
  {
    id: 'rumium_bar',
    sourceId: 'Rumium Bar Card',
    name: 'Rumium Bar',
    category: 'bar',
    index: 70,
    entity: 'rumium_bar',
    effects: [
      {
        effect: {
          stat: 'Rumium Bar Gain',
          operator: '',
          value: 1.5,
          unit: 'x',
        },
        gilded: 2,
        polychrome: 4,
      },
    ],
  },
  {
    id: 'anchorium_bar',
    sourceId: 'Anchorium Bar Card',
    name: 'Anchorium Bar',
    category: 'bar',
    index: 71,
    entity: 'anchorium_bar',
    effects: [
      {
        effect: {
          stat: 'Anchorium Bar Gain',
          operator: '',
          value: 1.5,
          unit: 'x',
        },
        gilded: 2,
        polychrome: 4,
      },
    ],
  },
  {
    id: 'mateyum_bar',
    sourceId: 'Mateyum Bar Card',
    name: 'Mateyum Bar',
    category: 'bar',
    index: 72,
    entity: 'mateyum_bar',
    effects: [
      {
        effect: {
          stat: 'Mateyum Bar Gain',
          operator: '',
          value: 1.5,
          unit: 'x',
        },
        gilded: 2,
        polychrome: 4,
      },
    ],
  },
  {
    id: 'hookite_bar',
    sourceId: 'Hookite Bar Card',
    name: 'Hookite Bar',
    category: 'bar',
    index: 73,
    entity: 'hookite_bar',
    effects: [
      {
        effect: {
          stat: 'Hookite Bar Gain',
          operator: '',
          value: 1.5,
          unit: 'x',
        },
        gilded: 2,
        polychrome: 4,
      },
    ],
  },
  {
    id: 'carpetite_bar',
    sourceId: 'Carpetite Bar Card',
    name: 'Carpetite Bar',
    category: 'bar',
    index: 74,
    entity: 'carpetite_bar',
    effects: [
      {
        effect: {
          stat: 'Carpetite Bar Gain',
          operator: '',
          value: 1.5,
          unit: 'x',
        },
        gilded: 2,
        polychrome: 4,
      },
    ],
  },
  {
    id: 'djinnium_bar',
    sourceId: 'Djinnium Bar Card',
    name: 'Djinnium Bar',
    category: 'bar',
    index: 75,
    entity: 'djinnium_bar',
    effects: [
      {
        effect: {
          stat: 'Djinnium Bar Gain',
          operator: '',
          value: 1.5,
          unit: 'x',
        },
        gilded: 2,
        polychrome: 4,
      },
    ],
  },
  {
    id: 'sinbadium_bar',
    sourceId: 'Sinbadium Bar Card',
    name: 'Sinbadium Bar',
    category: 'bar',
    index: 76,
    entity: 'sinbadium_bar',
    effects: [
      {
        effect: {
          stat: 'Sinbadium Bar Gain',
          operator: '',
          value: 1.5,
          unit: 'x',
        },
        gilded: 2,
        polychrome: 4,
      },
    ],
  },
  {
    id: 'turbanite_bar',
    sourceId: 'Turbanite Bar Card',
    name: 'Turbanite Bar',
    category: 'bar',
    index: 77,
    entity: 'turbanite_bar',
    effects: [
      {
        effect: {
          stat: 'Turbanite Bar Gain',
          operator: '',
          value: 1.5,
          unit: 'x',
        },
        gilded: 2,
        polychrome: 4,
      },
    ],
  },
  {
    id: 'carriagum_bar',
    sourceId: 'Carriagum Bar Card',
    name: 'Carriagum Bar',
    category: 'bar',
    index: 78,
    entity: 'carriagum_bar',
    effects: [
      {
        effect: {
          stat: 'Carriagum Bar Gain',
          operator: '',
          value: 1.5,
          unit: 'x',
        },
        gilded: 2,
        polychrome: 4,
      },
    ],
  },
  {
    id: 'crystal_rose_bar',
    sourceId: 'Crystal-Rose Bar Card',
    name: 'Crystal-Rose Bar',
    category: 'bar',
    index: 79,
    entity: 'crystal_rose_bar',
    effects: [
      {
        effect: {
          stat: 'Crystal-Rose Bar Gain',
          operator: '',
          value: 1.5,
          unit: 'x',
        },
        gilded: 2,
        polychrome: 4,
      },
    ],
  },
  {
    id: 'frogstone_bar',
    sourceId: 'Frogstone Bar Card',
    name: 'Frogstone Bar',
    category: 'bar',
    index: 80,
    entity: 'frogstone_bar',
    effects: [
      {
        effect: {
          stat: 'Frogstone Bar Gain',
          operator: '',
          value: 1.5,
          unit: 'x',
        },
        gilded: 2,
        polychrome: 4,
      },
    ],
  },
  {
    id: 'slipperite_bar',
    sourceId: 'Slipperite Bar Card',
    name: 'Slipperite Bar',
    category: 'bar',
    index: 81,
    entity: 'slipperite_bar',
    effects: [
      {
        effect: {
          stat: 'Slipperite Bar Gain',
          operator: '',
          value: 1.5,
          unit: 'x',
        },
        gilded: 2,
        polychrome: 4,
      },
    ],
  },
  {
    id: 'jellystone_bar',
    sourceId: 'Jellystone Bar Card',
    name: 'Jellystone Bar',
    category: 'bar',
    index: 82,
    entity: 'jellystone_bar',
    effects: [
      {
        effect: {
          stat: 'Jellystone Bar Gain',
          operator: '',
          value: 1.5,
          unit: 'x',
        },
        gilded: 2,
        polychrome: 4,
      },
    ],
  },
  {
    id: 'lollipopite_bar',
    sourceId: 'Lollipopite Bar Card',
    name: 'Lollipopite Bar',
    category: 'bar',
    index: 83,
    entity: 'lollipopite_bar',
    effects: [
      {
        effect: {
          stat: 'Lollipopite Bar Gain',
          operator: '',
          value: 1.5,
          unit: 'x',
        },
        gilded: 2,
        polychrome: 4,
      },
    ],
  },
  {
    id: 'mintium_bar',
    sourceId: 'Mintium Bar Card',
    name: 'Mintium Bar',
    category: 'bar',
    index: 84,
    entity: 'mintium_bar',
    effects: [
      {
        effect: {
          stat: 'Mintium Bar Gain',
          operator: '',
          value: 1.5,
          unit: 'x',
        },
        gilded: 2,
        polychrome: 4,
      },
    ],
  },
  {
    id: 'neopolium_bar',
    sourceId: 'Neopolium Bar Card',
    name: 'Neopolium Bar',
    category: 'bar',
    index: 85,
    entity: 'neopolium_bar',
    effects: [
      {
        effect: {
          stat: 'Neopolium Bar Gain',
          operator: '',
          value: 1.5,
          unit: 'x',
        },
        gilded: 2,
        polychrome: 4,
      },
    ],
  },
  {
    id: 'stone_vein',
    sourceId: 'Stone Vein Card',
    name: 'Stone Vein',
    category: 'vein',
    index: 0,
    entity: 'stone_vein',
    effects: [
      {
        effect: {
          stat: 'Stone Vein Gain',
          operator: '',
          value: 1.5,
          unit: 'x',
        },
        gilded: 2,
        polychrome: 4,
      },
    ],
  },
  {
    id: 'magma_vein',
    sourceId: 'Magma Vein Card',
    name: 'Magma Vein',
    category: 'vein',
    index: 1,
    entity: 'magma_vein',
    effects: [
      {
        effect: {
          stat: 'Magma Vein Gain',
          operator: '',
          value: 1.5,
          unit: 'x',
        },
        gilded: 2,
        polychrome: 4,
      },
    ],
  },
  {
    id: 'virtual_vein',
    sourceId: 'Virtual Vein Card',
    name: 'Virtual Vein',
    category: 'vein',
    index: 2,
    entity: 'virtual_vein',
    effects: [
      {
        effect: {
          stat: 'Virtual Vein Gain',
          operator: '',
          value: 1.5,
          unit: 'x',
        },
        gilded: 2,
        polychrome: 4,
      },
    ],
  },
  {
    id: 'space_vein',
    sourceId: 'Space Vein Card',
    name: 'Space Vein',
    category: 'vein',
    index: 3,
    entity: 'space_vein',
    effects: [
      {
        effect: {
          stat: 'Space Vein Gain',
          operator: '',
          value: 1.5,
          unit: 'x',
        },
        gilded: 2,
        polychrome: 4,
      },
    ],
  },
  {
    id: 'cloud_vein',
    sourceId: 'Cloud Vein Card',
    name: 'Cloud Vein',
    category: 'vein',
    index: 4,
    entity: 'cloud_vein',
    effects: [
      {
        effect: {
          stat: 'Cloud Vein Gain',
          operator: '',
          value: 1.5,
          unit: 'x',
        },
        gilded: 2,
        polychrome: 4,
      },
    ],
  },
  {
    id: 'atomic_vein',
    sourceId: 'Atomic Vein Card',
    name: 'Atomic Vein',
    category: 'vein',
    index: 5,
    entity: 'atomic_vein',
    effects: [
      {
        effect: {
          stat: 'Atomic Vein Gain',
          operator: '',
          value: 1.5,
          unit: 'x',
        },
        gilded: 2,
        polychrome: 4,
      },
    ],
  },
  {
    id: 'deepsea_vein',
    sourceId: 'Deepsea Vein Card',
    name: 'Deepsea Vein',
    category: 'vein',
    index: 6,
    entity: 'deepsea_vein',
    effects: [
      {
        effect: {
          stat: 'Deepsea Vein Gain',
          operator: '',
          value: 1.5,
          unit: 'x',
        },
        gilded: 2,
        polychrome: 4,
      },
    ],
  },
  {
    id: 'beach_vein',
    sourceId: 'Beach Vein Card',
    name: 'Beach Vein',
    category: 'vein',
    index: 7,
    entity: 'beach_vein',
    effects: [
      {
        effect: {
          stat: 'Beach Vein Gain',
          operator: '',
          value: 1.5,
          unit: 'x',
        },
        gilded: 2,
        polychrome: 4,
      },
    ],
  },
  {
    id: 'valley_vein',
    sourceId: 'Valley Vein Card',
    name: 'Valley Vein',
    category: 'vein',
    index: 8,
    entity: 'valley_vein',
    effects: [
      {
        effect: {
          stat: 'Valley Vein Gain',
          operator: '',
          value: 1.5,
          unit: 'x',
        },
        gilded: 2,
        polychrome: 4,
      },
    ],
  },
  {
    id: 'jungle_vein',
    sourceId: 'Jungle Vein Card',
    name: 'Jungle Vein',
    category: 'vein',
    index: 9,
    entity: 'jungle_vein',
    effects: [
      {
        effect: {
          stat: 'Jungle Vein Gain',
          operator: '',
          value: 1.5,
          unit: 'x',
        },
        gilded: 2,
        polychrome: 4,
      },
    ],
  },
  {
    id: 'volcano_vein',
    sourceId: 'Volcano Vein Card',
    name: 'Volcano Vein',
    category: 'vein',
    index: 10,
    entity: 'volcano_vein',
    effects: [
      {
        effect: {
          stat: 'Volcano Vein Gain',
          operator: '',
          value: 1.5,
          unit: 'x',
        },
        gilded: 2,
        polychrome: 4,
      },
    ],
  },
  {
    id: 'jurassic_vein',
    sourceId: 'Jurassic Vein Card',
    name: 'Jurassic Vein',
    category: 'vein',
    index: 11,
    entity: 'jurassic_vein',
    effects: [
      {
        effect: {
          stat: 'Jurassic Vein Gain',
          operator: '',
          value: 1.5,
          unit: 'x',
        },
        gilded: 2,
        polychrome: 4,
      },
    ],
  },
  {
    id: 'roman_vein',
    sourceId: 'Roman Vein Card',
    name: 'Roman Vein',
    category: 'vein',
    index: 12,
    entity: 'roman_vein',
    effects: [
      {
        effect: {
          stat: 'Roman Vein Gain',
          operator: '',
          value: 1.5,
          unit: 'x',
        },
        gilded: 2,
        polychrome: 4,
      },
    ],
  },
  {
    id: 'industrial_vein',
    sourceId: 'Industrial Vein Card',
    name: 'Industrial Vein',
    category: 'vein',
    index: 13,
    entity: 'industrial_vein',
    effects: [
      {
        effect: {
          stat: 'Industrial Vein Gain',
          operator: '',
          value: 1.5,
          unit: 'x',
        },
        gilded: 2,
        polychrome: 4,
      },
    ],
  },
  {
    id: 'warfront_vein',
    sourceId: 'Warfront Vein Card',
    name: 'Warfront Vein',
    category: 'vein',
    index: 14,
    entity: 'warfront_vein',
    effects: [
      {
        effect: {
          stat: 'Warfront Vein Gain',
          operator: '',
          value: 1.5,
          unit: 'x',
        },
        gilded: 2,
        polychrome: 4,
      },
    ],
  },
  {
    id: 'neon_vein',
    sourceId: 'Neon Vein Card',
    name: 'Neon Vein',
    category: 'vein',
    index: 15,
    entity: 'neon_vein',
    effects: [
      {
        effect: { stat: 'Neon Vein Gain', operator: '', value: 1.5, unit: 'x' },
        gilded: 2,
        polychrome: 4,
      },
    ],
  },
  {
    id: 'wonderland_vein',
    sourceId: 'Wonderland Vein Card',
    name: 'Wonderland Vein',
    category: 'vein',
    index: 16,
    entity: 'wonderland_vein',
    effects: [
      {
        effect: {
          stat: 'Wonderland Vein Gain',
          operator: '',
          value: 1.5,
          unit: 'x',
        },
        gilded: 2,
        polychrome: 4,
      },
    ],
  },
  {
    id: 'pirate_vein',
    sourceId: 'Pirate Vein Card',
    name: 'Pirate Vein',
    category: 'vein',
    index: 17,
    entity: 'pirate_vein',
    effects: [
      {
        effect: {
          stat: 'Pirate Vein Gain',
          operator: '',
          value: 1.5,
          unit: 'x',
        },
        gilded: 2,
        polychrome: 4,
      },
    ],
  },
  {
    id: 'arabian_vein',
    sourceId: 'Arabian Vein Card',
    name: 'Arabian Vein',
    category: 'vein',
    index: 18,
    entity: 'arabian_vein',
    effects: [
      {
        effect: {
          stat: 'Arabian Vein Gain',
          operator: '',
          value: 1.5,
          unit: 'x',
        },
        gilded: 2,
        polychrome: 4,
      },
    ],
  },
  {
    id: 'enchanted_vein',
    sourceId: 'Enchanted Vein Card',
    name: 'Enchanted Vein',
    category: 'vein',
    index: 19,
    entity: 'enchanted_vein',
    effects: [
      {
        effect: {
          stat: 'Enchanted Vein Gain',
          operator: '',
          value: 1.5,
          unit: 'x',
        },
        gilded: 2,
        polychrome: 4,
      },
    ],
  },
  {
    id: 'candyland_vein',
    sourceId: 'Candyland Vein Card',
    name: 'Candyland Vein',
    category: 'vein',
    index: 20,
    entity: 'candyland_vein',
    effects: [
      {
        effect: {
          stat: 'Candyland Vein Gain',
          operator: '',
          value: 1.5,
          unit: 'x',
        },
        gilded: 2,
        polychrome: 4,
      },
    ],
  },
  {
    id: 'aries_star',
    sourceId: 'Aries Star Card',
    name: 'Aries',
    category: 'star',
    index: 0,
    entity: 'aries',
    effects: [
      {
        effect: {
          stat: 'Aries Star Gain',
          operator: '',
          value: 1.5,
          unit: 'x',
        },
        gilded: 2,
        polychrome: 4,
      },
    ],
  },
  {
    id: 'taurus_star',
    sourceId: 'Taurus Star Card',
    name: 'Taurus',
    category: 'star',
    index: 1,
    entity: 'taurus',
    effects: [
      {
        effect: {
          stat: 'Taurus Star Gain',
          operator: '',
          value: 1.5,
          unit: 'x',
        },
        gilded: 2,
        polychrome: 4,
      },
    ],
  },
  {
    id: 'gemini_star',
    sourceId: 'Gemini Star Card',
    name: 'Gemini',
    category: 'star',
    index: 2,
    entity: 'gemini',
    effects: [
      {
        effect: {
          stat: 'Gemini Star Gain',
          operator: '',
          value: 1.5,
          unit: 'x',
        },
        gilded: 2,
        polychrome: 4,
      },
    ],
  },
  {
    id: 'cancer_star',
    sourceId: 'Cancer Star Card',
    name: 'Cancer',
    category: 'star',
    index: 3,
    entity: 'cancer',
    effects: [
      {
        effect: {
          stat: 'Cancer Star Gain',
          operator: '',
          value: 1.5,
          unit: 'x',
        },
        gilded: 2,
        polychrome: 4,
      },
    ],
  },
  {
    id: 'leo_star',
    sourceId: 'Leo Star Card',
    name: 'Leo',
    category: 'star',
    index: 4,
    entity: 'leo',
    effects: [
      {
        effect: { stat: 'Leo Star Gain', operator: '', value: 1.5, unit: 'x' },
        gilded: 2,
        polychrome: 4,
      },
    ],
  },
  {
    id: 'virgo_star',
    sourceId: 'Virgo Star Card',
    name: 'Virgo',
    category: 'star',
    index: 5,
    entity: 'virgo',
    effects: [
      {
        effect: {
          stat: 'Virgo Star Gain',
          operator: '',
          value: 1.5,
          unit: 'x',
        },
        gilded: 2,
        polychrome: 4,
      },
    ],
  },
  {
    id: 'libra_star',
    sourceId: 'Libra Star Card',
    name: 'Libra',
    category: 'star',
    index: 6,
    entity: 'libra',
    effects: [
      {
        effect: {
          stat: 'Libra Star Gain',
          operator: '',
          value: 1.5,
          unit: 'x',
        },
        gilded: 2,
        polychrome: 4,
      },
    ],
  },
  {
    id: 'scorpio_star',
    sourceId: 'Scorpio Star Card',
    name: 'Scorpio',
    category: 'star',
    index: 7,
    entity: 'scorpio',
    effects: [
      {
        effect: {
          stat: 'Scorpio Star Gain',
          operator: '',
          value: 1.5,
          unit: 'x',
        },
        gilded: 2,
        polychrome: 4,
      },
    ],
  },
  {
    id: 'sagittarius_star',
    sourceId: 'Sagittarius Star Card',
    name: 'Sagittarius',
    category: 'star',
    index: 8,
    entity: 'sagittarius',
    effects: [
      {
        effect: {
          stat: 'Sagittarius Star Gain',
          operator: '',
          value: 1.5,
          unit: 'x',
        },
        gilded: 2,
        polychrome: 4,
      },
    ],
  },
  {
    id: 'capricorn_star',
    sourceId: 'Capricorn Star Card',
    name: 'Capricorn',
    category: 'star',
    index: 9,
    entity: 'capricorn',
    effects: [
      {
        effect: {
          stat: 'Capricorn Star Gain',
          operator: '',
          value: 1.5,
          unit: 'x',
        },
        gilded: 2,
        polychrome: 4,
      },
    ],
  },
  {
    id: 'aquarius_star',
    sourceId: 'Aquarius Star Card',
    name: 'Aquarius',
    category: 'star',
    index: 10,
    entity: 'aquarius',
    effects: [
      {
        effect: {
          stat: 'Aquarius Star Gain',
          operator: '',
          value: 1.5,
          unit: 'x',
        },
        gilded: 2,
        polychrome: 4,
      },
    ],
  },
  {
    id: 'pisces_star',
    sourceId: 'Pisces Star Card',
    name: 'Pisces',
    category: 'star',
    index: 11,
    entity: 'pisces',
    effects: [
      {
        effect: {
          stat: 'Pisces Star Gain',
          operator: '',
          value: 1.5,
          unit: 'x',
        },
        gilded: 2,
        polychrome: 4,
      },
    ],
  },
  {
    id: 'ophiuchus_star',
    sourceId: 'Ophiuchus Star Card',
    name: 'Ophiuchus',
    category: 'star',
    index: 12,
    entity: 'ophiuchus',
    effects: [
      {
        effect: {
          stat: 'Ophiuchus Star Gain',
          operator: '',
          value: 1.5,
          unit: 'x',
        },
        gilded: 2,
        polychrome: 4,
      },
    ],
  },
  {
    id: 'orion_star',
    sourceId: 'Orion Star Card',
    name: 'Orion',
    category: 'star',
    index: 13,
    entity: 'orion',
    effects: [
      {
        effect: {
          stat: 'Orion Star Gain',
          operator: '',
          value: 1.5,
          unit: 'x',
        },
        gilded: 2,
        polychrome: 4,
      },
    ],
  },
  {
    id: 'hercules_star',
    sourceId: 'Hercules Star Card',
    name: 'Hercules',
    category: 'star',
    index: 14,
    entity: 'hercules',
    effects: [
      {
        effect: {
          stat: 'Hercules Star Gain',
          operator: '',
          value: 1.5,
          unit: 'x',
        },
        gilded: 2,
        polychrome: 4,
      },
    ],
  },
  {
    id: 'draco_star',
    sourceId: 'Draco Star Card',
    name: 'Draco',
    category: 'star',
    index: 15,
    entity: 'draco',
    effects: [
      {
        effect: {
          stat: 'Draco Star Gain',
          operator: '',
          value: 1.5,
          unit: 'x',
        },
        gilded: 2,
        polychrome: 4,
      },
    ],
  },
  {
    id: 'cetus_star',
    sourceId: 'Cetus Star Card',
    name: 'Cetus',
    category: 'star',
    index: 16,
    entity: 'cetus',
    effects: [
      {
        effect: {
          stat: 'Cetus Star Gain',
          operator: '',
          value: 1.5,
          unit: 'x',
        },
        gilded: 2,
        polychrome: 4,
      },
    ],
  },
  {
    id: 'phoenix_star',
    sourceId: 'Phoenix Star Card',
    name: 'Phoenix',
    category: 'star',
    index: 17,
    entity: 'phoenix',
    effects: [
      {
        effect: {
          stat: 'Phoenix Star Gain',
          operator: '',
          value: 1.5,
          unit: 'x',
        },
        gilded: 2,
        polychrome: 4,
      },
    ],
  },
  {
    id: 'eridanus_star',
    sourceId: 'Eridanus Star Card',
    name: 'Eridanus',
    category: 'star',
    index: 18,
    entity: 'eridanus',
    effects: [
      {
        effect: {
          stat: 'Eridanus Star Gain',
          operator: '',
          value: 1.5,
          unit: 'x',
        },
        gilded: 2,
        polychrome: 4,
      },
    ],
  },
  {
    id: 'lynx_star',
    sourceId: 'Lynx Star Card',
    name: 'Lynx',
    category: 'star',
    index: 19,
    entity: 'lynx',
    effects: [
      {
        effect: { stat: 'Lynx Star Gain', operator: '', value: 1.5, unit: 'x' },
        gilded: 2,
        polychrome: 4,
      },
    ],
  },
  {
    id: 'vulpecula_star',
    sourceId: 'Vulpecula Star Card',
    name: 'Vulpecula',
    category: 'star',
    index: 20,
    entity: 'vulpecula',
    effects: [
      {
        effect: {
          stat: 'Vulpecula Star Gain',
          operator: '',
          value: 1.5,
          unit: 'x',
        },
        gilded: 2,
        polychrome: 4,
      },
    ],
  },
  {
    id: 'corvus_star',
    sourceId: 'Corvus Star Card',
    name: 'Corvus',
    category: 'star',
    index: 21,
    entity: 'corvus',
    effects: [
      {
        effect: {
          stat: 'Corvus Star Gain',
          operator: '',
          value: 1.5,
          unit: 'x',
        },
        gilded: 2,
        polychrome: 4,
      },
    ],
  },
  {
    id: 'hydra_star',
    sourceId: 'Hydra Star Card',
    name: 'Hydra',
    category: 'star',
    index: 22,
    entity: 'hydra',
    effects: [
      {
        effect: {
          stat: 'Hydra Star Gain',
          operator: '',
          value: 1.5,
          unit: 'x',
        },
        gilded: 2,
        polychrome: 4,
      },
    ],
  },
  {
    id: 'guppy_fish',
    sourceId: 'Guppy Fish Card',
    name: 'Guppy',
    category: 'fish',
    index: 0,
    entity: 'guppy',
    effects: [
      {
        effect: {
          stat: 'Guppy Fish Gain',
          operator: '',
          value: 1.5,
          unit: 'x',
        },
        gilded: 2,
        polychrome: 4,
      },
    ],
  },
  {
    id: 'bass_fish',
    sourceId: 'Bass Fish Card',
    name: 'Bass',
    category: 'fish',
    index: 1,
    entity: 'bass',
    effects: [
      {
        effect: { stat: 'Bass Fish Gain', operator: '', value: 1.5, unit: 'x' },
        gilded: 2,
        polychrome: 4,
      },
    ],
  },
  {
    id: 'catfish_fish',
    sourceId: 'Catfish Fish Card',
    name: 'Catfish',
    category: 'fish',
    index: 2,
    entity: 'catfish',
    effects: [
      {
        effect: {
          stat: 'Catfish Fish Gain',
          operator: '',
          value: 1.5,
          unit: 'x',
        },
        gilded: 2,
        polychrome: 4,
      },
    ],
  },
  {
    id: 'golden_trout_fish',
    sourceId: 'Golden Trout Fish Card',
    name: 'Golden Trout',
    category: 'fish',
    index: 3,
    entity: 'golden_trout',
    effects: [
      {
        effect: {
          stat: 'Golden Trout Fish Gain',
          operator: '',
          value: 1.5,
          unit: 'x',
        },
        gilded: 2,
        polychrome: 4,
      },
    ],
  },
  {
    id: 'sandscale_carp_fish',
    sourceId: 'Sandscale Carp Fish Card',
    name: 'Sandscale Carp',
    category: 'fish',
    index: 4,
    entity: 'sandscale_carp',
    effects: [
      {
        effect: {
          stat: 'Sandscale Carp Fish Gain',
          operator: '',
          value: 1.5,
          unit: 'x',
        },
        gilded: 2,
        polychrome: 4,
      },
    ],
  },
  {
    id: 'armored_roller_fish',
    sourceId: 'Armored Roller Fish Card',
    name: 'Armored Roller',
    category: 'fish',
    index: 5,
    entity: 'armored_roller',
    effects: [
      {
        effect: {
          stat: 'Armored Roller Fish Gain',
          operator: '',
          value: 1.5,
          unit: 'x',
        },
        gilded: 2,
        polychrome: 4,
      },
    ],
  },
  {
    id: 'spiny_puffer_fish',
    sourceId: 'Spiny Puffer Fish Card',
    name: 'Spiny Puffer',
    category: 'fish',
    index: 6,
    entity: 'spiny_puffer',
    effects: [
      {
        effect: {
          stat: 'Spiny Puffer Fish Gain',
          operator: '',
          value: 1.5,
          unit: 'x',
        },
        gilded: 2,
        polychrome: 4,
      },
    ],
  },
  {
    id: 'scarabshoe_crab_fish',
    sourceId: 'Scarabshoe Crab Fish Card',
    name: 'Scarabshoe Crab',
    category: 'fish',
    index: 7,
    entity: 'scarabshoe_crab',
    effects: [
      {
        effect: {
          stat: 'Scarabshoe Crab Fish Gain',
          operator: '',
          value: 1.5,
          unit: 'x',
        },
        gilded: 2,
        polychrome: 4,
      },
    ],
  },
  {
    id: 'snow_bellied_swarmer_fish',
    sourceId: 'Snow-bellied Swarmer Fish Card',
    name: 'Snow-bellied Swarmer',
    category: 'fish',
    index: 8,
    entity: 'snow_bellied_swarmer',
    effects: [
      {
        effect: {
          stat: 'Snow-bellied Swarmer Fish Gain',
          operator: '',
          value: 1.5,
          unit: 'x',
        },
        gilded: 2,
        polychrome: 4,
      },
    ],
  },
  {
    id: 'frostshell_crab_fish',
    sourceId: 'Frostshell Crab Fish Card',
    name: 'Frostshell Crab',
    category: 'fish',
    index: 9,
    entity: 'frostshell_crab',
    effects: [
      {
        effect: {
          stat: 'Frostshell Crab Fish Gain',
          operator: '',
          value: 1.5,
          unit: 'x',
        },
        gilded: 2,
        polychrome: 4,
      },
    ],
  },
  {
    id: 'frostdrip_spearfish_fish',
    sourceId: 'Frostdrip Spearfish Fish Card',
    name: 'Frostdrip Spearfish',
    category: 'fish',
    index: 10,
    entity: 'frostdrip_spearfish',
    effects: [
      {
        effect: {
          stat: 'Frostdrip Spearfish Fish Gain',
          operator: '',
          value: 1.5,
          unit: 'x',
        },
        gilded: 2,
        polychrome: 4,
      },
    ],
  },
  {
    id: 'auroreel_fish',
    sourceId: 'Auroreel Fish Card',
    name: 'Auroreel',
    category: 'fish',
    index: 11,
    entity: 'auroreel',
    effects: [
      {
        effect: {
          stat: 'Auroreel Fish Gain',
          operator: '',
          value: 1.5,
          unit: 'x',
        },
        gilded: 2,
        polychrome: 4,
      },
    ],
  },
  {
    id: 'coralstar_fish',
    sourceId: 'Coralstar Fish Card',
    name: 'Coralstar',
    category: 'fish',
    index: 12,
    entity: 'coralstar',
    effects: [
      {
        effect: {
          stat: 'Coralstar Fish Gain',
          operator: '',
          value: 1.5,
          unit: 'x',
        },
        gilded: 2,
        polychrome: 4,
      },
    ],
  },
  {
    id: 'anchorfin_stingray_fish',
    sourceId: 'Anchorfin Stingray Fish Card',
    name: 'Anchorfin Stingray',
    category: 'fish',
    index: 13,
    entity: 'anchorfin_stingray',
    effects: [
      {
        effect: {
          stat: 'Anchorfin Stingray Fish Gain',
          operator: '',
          value: 1.5,
          unit: 'x',
        },
        gilded: 2,
        polychrome: 4,
      },
    ],
  },
  {
    id: 'pearlescent_tetra_fish',
    sourceId: 'Pearlescent Tetra Fish Card',
    name: 'Pearlescent Tetra',
    category: 'fish',
    index: 14,
    entity: 'pearlescent_tetra',
    effects: [
      {
        effect: {
          stat: 'Pearlescent Tetra Fish Gain',
          operator: '',
          value: 1.5,
          unit: 'x',
        },
        gilded: 2,
        polychrome: 4,
      },
    ],
  },
  {
    id: 'gem_whale_fish',
    sourceId: 'Gem Whale Fish Card',
    name: 'Gem Whale',
    category: 'fish',
    index: 15,
    entity: 'gem_whale',
    effects: [
      {
        effect: {
          stat: 'Gem Whale Fish Gain',
          operator: '',
          value: 1.5,
          unit: 'x',
        },
        gilded: 2,
        polychrome: 4,
      },
    ],
  },
  {
    id: 'ionizing_eel_fish',
    sourceId: 'Ionizing Eel Fish Card',
    name: 'Ionizing Eel',
    category: 'fish',
    index: 16,
    entity: 'ionizing_eel',
    effects: [
      {
        effect: {
          stat: 'Ionizing Eel Fish Gain',
          operator: '',
          value: 1.5,
          unit: 'x',
        },
        gilded: 2,
        polychrome: 4,
      },
    ],
  },
  {
    id: 'gammangler_fish_fish',
    sourceId: 'Gammangler Fish Fish Card',
    name: 'Gammangler Fish',
    category: 'fish',
    index: 17,
    entity: 'gammangler_fish',
    effects: [
      {
        effect: {
          stat: 'Gammangler Fish Fish Gain',
          operator: '',
          value: 1.5,
          unit: 'x',
        },
        gilded: 2,
        polychrome: 4,
      },
    ],
  },
  {
    id: 'elephant_s_blob_fish',
    sourceId: "Elephant's Blob Fish Card",
    name: "Elephant's Blob",
    category: 'fish',
    index: 18,
    entity: 'elephant_s_blob',
    effects: [
      {
        effect: {
          stat: "Elephant's Blob Fish Gain",
          operator: '',
          value: 1.5,
          unit: 'x',
        },
        gilded: 2,
        polychrome: 4,
      },
    ],
  },
  {
    id: 'wastefish_fish',
    sourceId: 'Wastefish Fish Card',
    name: 'Wastefish',
    category: 'fish',
    index: 19,
    entity: 'wastefish',
    effects: [
      {
        effect: {
          stat: 'Wastefish Fish Gain',
          operator: '',
          value: 1.5,
          unit: 'x',
        },
        gilded: 2,
        polychrome: 4,
      },
    ],
  },
  {
    id: 'hadal_crusher_fish',
    sourceId: 'Hadal Crusher Fish Card',
    name: 'Hadal Crusher',
    category: 'fish',
    index: 20,
    entity: 'hadal_crusher',
    effects: [
      {
        effect: {
          stat: 'Hadal Crusher Fish Gain',
          operator: '',
          value: 1.5,
          unit: 'x',
        },
        gilded: 2,
        polychrome: 4,
      },
    ],
  },
  {
    id: 'live_sea_mine_fish',
    sourceId: 'Live Sea Mine Fish Card',
    name: 'Live Sea Mine',
    category: 'fish',
    index: 21,
    entity: 'live_sea_mine',
    effects: [
      {
        effect: {
          stat: 'Live Sea Mine Fish Gain',
          operator: '',
          value: 1.5,
          unit: 'x',
        },
        gilded: 2,
        polychrome: 4,
      },
    ],
  },
  {
    id: 'ventilator_remora_fish',
    sourceId: 'Ventilator Remora Fish Card',
    name: 'Ventilator Remora',
    category: 'fish',
    index: 22,
    entity: 'ventilator_remora',
    effects: [
      {
        effect: {
          stat: 'Ventilator Remora Fish Gain',
          operator: '',
          value: 1.5,
          unit: 'x',
        },
        gilded: 2,
        polychrome: 4,
      },
    ],
  },
  {
    id: 'wreckshell_pilferer_fish',
    sourceId: 'Wreckshell Pilferer Fish Card',
    name: 'Wreckshell Pilferer',
    category: 'fish',
    index: 23,
    entity: 'wreckshell_pilferer',
    effects: [
      {
        effect: {
          stat: 'Wreckshell Pilferer Fish Gain',
          operator: '',
          value: 1.5,
          unit: 'x',
        },
        gilded: 2,
        polychrome: 4,
      },
    ],
  },
  {
    id: 'stonescale_carp_fish',
    sourceId: 'Stonescale Carp Fish Card',
    name: 'Stonescale Carp',
    category: 'fish',
    index: 24,
    entity: 'stonescale_carp',
    effects: [
      {
        effect: {
          stat: 'Stonescale Carp Fish Gain',
          operator: '',
          value: 1.5,
          unit: 'x',
        },
        gilded: 2,
        polychrome: 4,
      },
    ],
  },
  {
    id: 'sturgem_fish',
    sourceId: 'Sturgem Fish Card',
    name: 'Sturgem',
    category: 'fish',
    index: 25,
    entity: 'sturgem',
    effects: [
      {
        effect: {
          stat: 'Sturgem Fish Gain',
          operator: '',
          value: 1.5,
          unit: 'x',
        },
        gilded: 2,
        polychrome: 4,
      },
    ],
  },
  {
    id: 'conductive_eel_fish',
    sourceId: 'Conductive Eel Fish Card',
    name: 'Conductive Eel',
    category: 'fish',
    index: 26,
    entity: 'conductive_eel',
    effects: [
      {
        effect: {
          stat: 'Conductive Eel Fish Gain',
          operator: '',
          value: 1.5,
          unit: 'x',
        },
        gilded: 2,
        polychrome: 4,
      },
    ],
  },
  {
    id: 'arapaim_al_fish',
    sourceId: 'Arapaim-al Fish Card',
    name: 'Arapaim-al',
    category: 'fish',
    index: 27,
    entity: 'arapaim_al',
    effects: [
      {
        effect: {
          stat: 'Arapaim-al Fish Gain',
          operator: '',
          value: 1.5,
          unit: 'x',
        },
        gilded: 2,
        polychrome: 4,
      },
    ],
  },
  {
    id: 'molten_archerfish_fish',
    sourceId: 'Molten Archerfish Fish Card',
    name: 'Molten Archerfish',
    category: 'fish',
    index: 28,
    entity: 'molten_archerfish',
    effects: [
      {
        effect: {
          stat: 'Molten Archerfish Fish Gain',
          operator: '',
          value: 1.5,
          unit: 'x',
        },
        gilded: 2,
        polychrome: 4,
      },
    ],
  },
  {
    id: 'lava_snail_fish',
    sourceId: 'Lava Snail Fish Card',
    name: 'Lava Snail',
    category: 'fish',
    index: 29,
    entity: 'lava_snail',
    effects: [
      {
        effect: {
          stat: 'Lava Snail Fish Gain',
          operator: '',
          value: 1.5,
          unit: 'x',
        },
        gilded: 2,
        polychrome: 4,
      },
    ],
  },
  {
    id: 'obsidian_tooth_barracuda_fish',
    sourceId: 'Obsidian-Tooth Barracuda Fish Card',
    name: 'Obsidian-Tooth Barracuda',
    category: 'fish',
    index: 30,
    entity: 'obsidian_tooth_barracuda',
    effects: [
      {
        effect: {
          stat: 'Obsidian-Tooth Barracuda Fish Gain',
          operator: '',
          value: 1.5,
          unit: 'x',
        },
        gilded: 2,
        polychrome: 4,
      },
    ],
  },
  {
    id: 'basalturtle_fish',
    sourceId: 'Basalturtle Fish Card',
    name: 'Basalturtle',
    category: 'fish',
    index: 31,
    entity: 'basalturtle',
    effects: [
      {
        effect: {
          stat: 'Basalturtle Fish Gain',
          operator: '',
          value: 1.5,
          unit: 'x',
        },
        gilded: 2,
        polychrome: 4,
      },
    ],
  },
  {
    id: 'sunglazed_flying_fish_fish',
    sourceId: 'Sunglazed Flying Fish Fish Card',
    name: 'Sunglazed Flying Fish',
    category: 'fish',
    index: 32,
    entity: 'sunglazed_flying_fish',
    effects: [
      {
        effect: {
          stat: 'Sunglazed Flying Fish Fish Gain',
          operator: '',
          value: 1.5,
          unit: 'x',
        },
        gilded: 2,
        polychrome: 4,
      },
    ],
  },
  {
    id: 'cloudcutter_manta_fish',
    sourceId: 'Cloudcutter Manta Fish Card',
    name: 'Cloudcutter Manta',
    category: 'fish',
    index: 33,
    entity: 'cloudcutter_manta',
    effects: [
      {
        effect: {
          stat: 'Cloudcutter Manta Fish Gain',
          operator: '',
          value: 1.5,
          unit: 'x',
        },
        gilded: 2,
        polychrome: 4,
      },
    ],
  },
  {
    id: 'shocksailfish_fish',
    sourceId: 'Shocksailfish Fish Card',
    name: 'Shocksailfish',
    category: 'fish',
    index: 34,
    entity: 'shocksailfish',
    effects: [
      {
        effect: {
          stat: 'Shocksailfish Fish Gain',
          operator: '',
          value: 1.5,
          unit: 'x',
        },
        gilded: 2,
        polychrome: 4,
      },
    ],
  },
  {
    id: 'lunar_sunfish_fish',
    sourceId: 'Lunar Sunfish Fish Card',
    name: 'Lunar Sunfish',
    category: 'fish',
    index: 35,
    entity: 'lunar_sunfish',
    effects: [
      {
        effect: {
          stat: 'Lunar Sunfish Fish Gain',
          operator: '',
          value: 1.5,
          unit: 'x',
        },
        gilded: 2,
        polychrome: 4,
      },
    ],
  },
  {
    id: 'lanternfish_comet_fish',
    sourceId: 'Lanternfish Comet Fish Card',
    name: 'Lanternfish Comet',
    category: 'fish',
    index: 36,
    entity: 'lanternfish_comet',
    effects: [
      {
        effect: {
          stat: 'Lanternfish Comet Fish Gain',
          operator: '',
          value: 1.5,
          unit: 'x',
        },
        gilded: 2,
        polychrome: 4,
      },
    ],
  },
  {
    id: 'ufo_fish',
    sourceId: 'UFO Fish Card',
    name: 'UFO',
    category: 'fish',
    index: 37,
    entity: 'ufo',
    effects: [
      {
        effect: { stat: 'UFO Fish Gain', operator: '', value: 1.5, unit: 'x' },
        gilded: 2,
        polychrome: 4,
      },
    ],
  },
  {
    id: 'sub_solar_squid_fish',
    sourceId: 'Sub-Solar Squid Fish Card',
    name: 'Sub-Solar Squid',
    category: 'fish',
    index: 38,
    entity: 'sub_solar_squid',
    effects: [
      {
        effect: {
          stat: 'Sub-Solar Squid Fish Gain',
          operator: '',
          value: 1.5,
          unit: 'x',
        },
        gilded: 2,
        polychrome: 4,
      },
    ],
  },
  {
    id: 'planetary_jellyfish_fish',
    sourceId: 'Planetary Jellyfish Fish Card',
    name: 'Planetary Jellyfish',
    category: 'fish',
    index: 39,
    entity: 'planetary_jellyfish',
    effects: [
      {
        effect: {
          stat: 'Planetary Jellyfish Fish Gain',
          operator: '',
          value: 1.5,
          unit: 'x',
        },
        gilded: 2,
        polychrome: 4,
      },
    ],
  },
  {
    id: 'heliocentric_clam_fish',
    sourceId: 'Heliocentric Clam Fish Card',
    name: 'Heliocentric Clam',
    category: 'fish',
    index: 40,
    entity: 'heliocentric_clam',
    effects: [
      {
        effect: {
          stat: 'Heliocentric Clam Fish Gain',
          operator: '',
          value: 1.5,
          unit: 'x',
        },
        gilded: 2,
        polychrome: 4,
      },
    ],
  },
  {
    id: 'gamma_rayburst_shrimp_fish',
    sourceId: 'Gamma Rayburst Shrimp Fish Card',
    name: 'Gamma Rayburst Shrimp',
    category: 'fish',
    index: 41,
    entity: 'gamma_rayburst_shrimp',
    effects: [
      {
        effect: {
          stat: 'Gamma Rayburst Shrimp Fish Gain',
          operator: '',
          value: 1.5,
          unit: 'x',
        },
        gilded: 2,
        polychrome: 4,
      },
    ],
  },
  {
    id: 'galaxia_whale_fish',
    sourceId: 'Galaxia Whale Fish Card',
    name: 'Galaxia Whale',
    category: 'fish',
    index: 42,
    entity: 'galaxia_whale',
    effects: [
      {
        effect: {
          stat: 'Galaxia Whale Fish Gain',
          operator: '',
          value: 1.5,
          unit: 'x',
        },
        gilded: 2,
        polychrome: 4,
      },
    ],
  },
  {
    id: 'dark_matter_blackdragon_fish',
    sourceId: 'Dark Matter Blackdragon Fish Card',
    name: 'Dark Matter Blackdragon',
    category: 'fish',
    index: 43,
    entity: 'dark_matter_blackdragon',
    effects: [
      {
        effect: {
          stat: 'Dark Matter Blackdragon Fish Gain',
          operator: '',
          value: 1.5,
          unit: 'x',
        },
        gilded: 2,
        polychrome: 4,
      },
    ],
  },
  {
    id: 'rainbow_trout_legendary_fish',
    sourceId: 'Rainbow Trout Legendary Fish Card',
    name: 'Rainbow Trout',
    category: 'legendary_fish',
    index: 0,
    entity: 'rainbow_trout',
    effects: [
      {
        effect: {
          stat: 'Rainbow Floor Multi',
          operator: '+',
          value: 25,
          unit: '%',
        },
        gilded: 50,
        polychrome: 100,
      },
    ],
  },
  {
    id: 'dune_s_eelworm_legendary_fish',
    sourceId: "Dune's Eelworm Legendary Fish Card",
    name: "Dune's Eelworm",
    category: 'legendary_fish',
    index: 1,
    entity: 'dune_s_eelworm',
    effects: [
      {
        effect: {
          stat: 'Golden Portal Multi',
          operator: '+',
          value: 40,
          unit: '%',
        },
        gilded: 80,
        polychrome: 140,
      },
    ],
  },
  {
    id: 'glacial_shellstealer_legendary_fish',
    sourceId: 'Glacial Shellstealer Legendary Fish Card',
    name: 'Glacial Shellstealer',
    category: 'legendary_fish',
    index: 2,
    entity: 'glacial_shellstealer',
    effects: [
      {
        effect: {
          stat: 'Rainbow Vein Multi',
          operator: '+',
          value: 30,
          unit: '%',
        },
        gilded: 60,
        polychrome: 100,
      },
    ],
  },
  {
    id: 'megalodon_legendary_fish',
    sourceId: 'Megalodon Legendary Fish Card',
    name: 'Megalodon',
    category: 'legendary_fish',
    index: 3,
    entity: 'megalodon',
    effects: [
      {
        effect: {
          stat: 'Star Supernova Multi',
          operator: '+',
          value: 35,
          unit: '%',
        },
        gilded: 70,
        polychrome: 125,
      },
    ],
  },
  {
    id: 'radioactive_slug_legendary_fish',
    sourceId: 'Radioactive Slug Legendary Fish Card',
    name: 'Radioactive Slug',
    category: 'legendary_fish',
    index: 4,
    entity: 'radioactive_slug',
    effects: [
      {
        effect: { stat: 'Bomb Damage', operator: '+', value: 300, unit: '%' },
        gilded: 500,
        polychrome: 1100,
      },
      {
        effect: {
          stat: 'Experience Gain',
          operator: '+',
          value: 300,
          unit: '%',
        },
        gilded: 500,
        polychrome: 1100,
      },
    ],
  },
  {
    id: 'cthulhu_legendary_fish',
    sourceId: 'Cthulhu Legendary Fish Card',
    name: 'Cthulhu',
    category: 'legendary_fish',
    index: 5,
    entity: 'cthulhu',
    effects: [
      {
        effect: {
          stat: 'Divine Relics Cap',
          operator: '+',
          value: 1,
          unit: '',
        },
        gilded: 2,
        polychrome: 4,
      },
    ],
  },
  {
    id: 'glimmering_geoduck_legendary_fish',
    sourceId: 'Glimmering Geoduck Legendary Fish Card',
    name: 'Glimmering Geoduck',
    category: 'legendary_fish',
    index: 6,
    entity: 'glimmering_geoduck',
    effects: [
      {
        effect: {
          stat: 'Banked Freebie Cap',
          operator: '+',
          value: 14,
          unit: '%',
        },
        gilded: 28,
        polychrome: 52,
      },
    ],
  },
  {
    id: 'laviathan_legendary_fish',
    sourceId: 'Laviathan Legendary Fish Card',
    name: 'Laviathan',
    category: 'legendary_fish',
    index: 7,
    entity: 'laviathan',
    effects: [
      {
        effect: {
          stat: 'Bar Output Multiplier',
          operator: '+',
          value: 40,
          unit: '%',
        },
        gilded: 80,
        polychrome: 140,
      },
    ],
  },
  {
    id: 'storm_serpent_legendary_fish',
    sourceId: 'Storm Serpent Legendary Fish Card',
    name: 'Storm Serpent',
    category: 'legendary_fish',
    index: 8,
    entity: 'storm_serpent',
    effects: [
      {
        effect: {
          stat: 'Super Stonks Multiplier',
          operator: '+',
          value: 14,
          unit: '%',
        },
        gilded: 28,
        polychrome: 56,
      },
    ],
  },
  {
    id: 'melting_gibbous_legendary_fish',
    sourceId: 'Melting Gibbous Legendary Fish Card',
    name: 'Melting Gibbous',
    category: 'legendary_fish',
    index: 9,
    entity: 'melting_gibbous',
    effects: [
      {
        effect: {
          stat: 'Gems From Freebie',
          operator: '+',
          value: 10,
          unit: '%',
        },
        gilded: 20,
        polychrome: 30,
      },
    ],
  },
  {
    id: 'blackened_basker_legendary_fish',
    sourceId: 'Blackened Basker Legendary Fish Card',
    name: 'Blackened Basker',
    category: 'legendary_fish',
    index: 10,
    entity: 'blackened_basker',
    effects: [
      {
        effect: {
          stat: 'Super Stonks Chance',
          operator: '+',
          value: 0.15,
          unit: '%',
        },
        gilded: 0.3,
        polychrome: 0.6,
      },
    ],
  },
  {
    id: 'basic_bomb',
    sourceId: 'Basic Bomb Card',
    name: 'Basic Bomb',
    category: 'bomb',
    index: 0,
    entity: 'basic_bomb',
    effects: [
      {
        effect: {
          stat: 'Bomb Recharge Bonus Chance',
          operator: '+',
          value: 50,
          unit: '%',
        },
        gilded: 100,
        polychrome: 100,
      },
      {
        effect: {
          stat: 'Bomb Recharge Bonus Count',
          operator: '+',
          value: 1,
          unit: '',
        },
        gilded: 1,
        polychrome: 2,
      },
    ],
  },
  {
    id: 'chain_bomb',
    sourceId: 'Chain Bomb Card',
    name: 'Chain Bomb',
    category: 'bomb',
    index: 1,
    entity: 'chain_bomb',
    effects: [
      {
        effect: {
          stat: 'Bomb Recharge Bonus Chance',
          operator: '+',
          value: 50,
          unit: '%',
        },
        gilded: 100,
        polychrome: 100,
      },
      {
        effect: {
          stat: 'Bomb Recharge Bonus Count',
          operator: '+',
          value: 1,
          unit: '',
        },
        gilded: 1,
        polychrome: 2,
      },
    ],
  },
  {
    id: 'bomb_of_plenty',
    sourceId: 'Bomb of Plenty Card',
    name: 'Bomb of Plenty',
    category: 'bomb',
    index: 2,
    entity: 'bomb_of_plenty',
    effects: [
      {
        effect: {
          stat: 'Bomb Recharge Bonus Chance',
          operator: '+',
          value: 50,
          unit: '%',
        },
        gilded: 100,
        polychrome: 100,
      },
      {
        effect: {
          stat: 'Bomb Recharge Bonus Count',
          operator: '+',
          value: 1,
          unit: '',
        },
        gilded: 1,
        polychrome: 2,
      },
    ],
  },
  {
    id: 'exp_bomb',
    sourceId: 'Exp Bomb Card',
    name: 'Exp Bomb',
    category: 'bomb',
    index: 3,
    entity: 'exp_bomb',
    effects: [
      {
        effect: {
          stat: 'Bomb Recharge Bonus Chance',
          operator: '+',
          value: 50,
          unit: '%',
        },
        gilded: 100,
        polychrome: 100,
      },
      {
        effect: {
          stat: 'Bomb Recharge Bonus Count',
          operator: '+',
          value: 1,
          unit: '',
        },
        gilded: 1,
        polychrome: 2,
      },
    ],
  },
  {
    id: 'megabomb',
    sourceId: 'MEGABOMB Card',
    name: 'MEGABOMB',
    category: 'bomb',
    index: 4,
    entity: 'megabomb',
    effects: [
      {
        effect: {
          stat: 'Bomb Recharge Bonus Chance',
          operator: '+',
          value: 50,
          unit: '%',
        },
        gilded: 100,
        polychrome: 100,
      },
      {
        effect: {
          stat: 'Bomb Recharge Bonus Count',
          operator: '+',
          value: 1,
          unit: '',
        },
        gilded: 1,
        polychrome: 2,
      },
    ],
  },
  {
    id: 'infinity_bomb',
    sourceId: 'Infinity Bomb Card',
    name: 'Infinity Bomb',
    category: 'bomb',
    index: 5,
    entity: 'infinity_bomb',
    effects: [
      {
        effect: {
          stat: 'Bomb Recharge Bonus Chance',
          operator: '+',
          value: 50,
          unit: '%',
        },
        gilded: 100,
        polychrome: 100,
      },
      {
        effect: {
          stat: 'Bomb Recharge Bonus Count',
          operator: '+',
          value: 1,
          unit: '',
        },
        gilded: 1,
        polychrome: 2,
      },
    ],
  },
  {
    id: 'transmuter_bomb',
    sourceId: 'Transmuter Bomb Card',
    name: 'Transmuter Bomb',
    category: 'bomb',
    index: 6,
    entity: 'transmuter_bomb',
    effects: [
      {
        effect: {
          stat: 'Bomb Recharge Bonus Chance',
          operator: '+',
          value: 50,
          unit: '%',
        },
        gilded: 100,
        polychrome: 100,
      },
      {
        effect: {
          stat: 'Bomb Recharge Bonus Count',
          operator: '+',
          value: 1,
          unit: '',
        },
        gilded: 1,
        polychrome: 2,
      },
    ],
  },
  {
    id: 'gem_bomb',
    sourceId: 'Gem Bomb Card',
    name: 'Gem Bomb',
    category: 'bomb',
    index: 7,
    entity: 'gem_bomb',
    effects: [
      {
        effect: {
          stat: 'Bomb Recharge Bonus Chance',
          operator: '+',
          value: 50,
          unit: '%',
        },
        gilded: 100,
        polychrome: 100,
      },
      {
        effect: {
          stat: 'Bomb Recharge Bonus Count',
          operator: '+',
          value: 1,
          unit: '',
        },
        gilded: 1,
        polychrome: 2,
      },
    ],
  },
  {
    id: 'cherry_bomb',
    sourceId: 'Cherry Bomb Card',
    name: 'Cherry Bomb',
    category: 'bomb',
    index: 8,
    entity: 'cherry_bomb',
    effects: [
      {
        effect: {
          stat: 'Bomb Recharge Bonus Chance',
          operator: '+',
          value: 50,
          unit: '%',
        },
        gilded: 100,
        polychrome: 100,
      },
      {
        effect: {
          stat: 'Bomb Recharge Bonus Count',
          operator: '+',
          value: 1,
          unit: '',
        },
        gilded: 1,
        polychrome: 2,
      },
    ],
  },
  {
    id: 'battery_bomb',
    sourceId: 'Battery Bomb Card',
    name: 'Battery Bomb',
    category: 'bomb',
    index: 9,
    entity: 'battery_bomb',
    effects: [
      {
        effect: {
          stat: 'Bomb Recharge Bonus Chance',
          operator: '+',
          value: 50,
          unit: '%',
        },
        gilded: 100,
        polychrome: 100,
      },
      {
        effect: {
          stat: 'Bomb Recharge Bonus Count',
          operator: '+',
          value: 1,
          unit: '',
        },
        gilded: 1,
        polychrome: 2,
      },
    ],
  },
  {
    id: 'd20_bomb',
    sourceId: 'D20 Bomb Card',
    name: 'D20 Bomb',
    category: 'bomb',
    index: 10,
    entity: 'd20_bomb',
    effects: [
      {
        effect: {
          stat: 'Bomb Recharge Bonus Chance',
          operator: '+',
          value: 50,
          unit: '%',
        },
        gilded: 100,
        polychrome: 100,
      },
      {
        effect: {
          stat: 'Bomb Recharge Bonus Count',
          operator: '+',
          value: 1,
          unit: '',
        },
        gilded: 1,
        polychrome: 2,
      },
    ],
  },
  {
    id: 'founders_bomb',
    sourceId: 'Founders Bomb Card',
    name: 'Founders Bomb',
    category: 'bomb',
    index: 11,
    entity: 'founders_bomb',
    effects: [
      {
        effect: {
          stat: 'Bomb Recharge Bonus Chance',
          operator: '+',
          value: 50,
          unit: '%',
        },
        gilded: 100,
        polychrome: 100,
      },
      {
        effect: {
          stat: 'Bomb Recharge Bonus Count',
          operator: '+',
          value: 1,
          unit: '',
        },
        gilded: 1,
        polychrome: 2,
      },
    ],
  },
  {
    id: 'veinmorpher_bomb',
    sourceId: 'Veinmorpher Bomb Card',
    name: 'Veinmorpher Bomb',
    category: 'bomb',
    index: 12,
    entity: 'veinmorpher_bomb',
    effects: [
      {
        effect: {
          stat: 'Bomb Recharge Bonus Chance',
          operator: '+',
          value: 50,
          unit: '%',
        },
        gilded: 100,
        polychrome: 100,
      },
      {
        effect: {
          stat: 'Bomb Recharge Bonus Count',
          operator: '+',
          value: 1,
          unit: '',
        },
        gilded: 1,
        polychrome: 2,
      },
    ],
  },
  {
    id: 'crab_pet',
    sourceId: 'Crab Pet Card',
    name: 'Crab',
    category: 'pet',
    index: 0,
    entity: 'crab',
    effects: [
      {
        effect: { stat: 'Bomb Capacity', operator: '+', value: 5, unit: '%' },
        gilded: 10,
        polychrome: 15,
      },
    ],
  },
  {
    id: 'dwarf_pet',
    sourceId: 'Dwarf Pet Card',
    name: 'Dwarf',
    category: 'pet',
    index: 1,
    entity: 'dwarf',
    effects: [
      {
        effect: {
          stat: 'Pickaxe Super Crit Chance',
          operator: '+',
          value: 3,
          unit: '%',
        },
        gilded: 6,
        polychrome: 10,
      },
      {
        effect: {
          stat: 'Pickaxe Ultra Crit Chance',
          operator: '+',
          value: 3,
          unit: '%',
        },
        gilded: 6,
        polychrome: 10,
      },
    ],
  },
  {
    id: 'duck_pet',
    sourceId: 'Duck Pet Card',
    name: 'Duck',
    category: 'pet',
    index: 2,
    entity: 'duck',
    effects: [
      {
        effect: {
          stat: 'Lootbug Spawn Rate',
          operator: '+',
          value: 5,
          unit: '%',
        },
        gilded: 10,
        polychrome: 15,
      },
    ],
  },
  {
    id: 'rabbit_pet',
    sourceId: 'Rabbit Pet Card',
    name: 'Rabbit',
    category: 'pet',
    index: 3,
    entity: 'rabbit',
    effects: [
      {
        effect: {
          stat: 'Contract Upgrade Cost Reduction',
          operator: 'x',
          value: 0.94,
          unit: '',
        },
        gilded: 0.88,
        polychrome: 0.8,
      },
    ],
  },
  {
    id: 'penguin_pet',
    sourceId: 'Penguin Pet Card',
    name: 'Penguin',
    category: 'pet',
    index: 4,
    entity: 'penguin',
    effects: [
      {
        effect: {
          stat: 'Golden Floor Multi',
          operator: '+',
          value: 1,
          unit: 'x',
        },
        gilded: 2,
        polychrome: 4,
      },
    ],
  },
  {
    id: 'axolotl_pet',
    sourceId: 'Axolotl Pet Card',
    name: 'Axolotl',
    category: 'pet',
    index: 5,
    entity: 'axolotl',
    effects: [
      {
        effect: { stat: 'Bar Craft Cost', operator: '+', value: -3, unit: '%' },
        gilded: -6,
        polychrome: -10,
      },
    ],
  },
  {
    id: 'whale_pet',
    sourceId: 'Whale Pet Card',
    name: 'Whale',
    category: 'pet',
    index: 6,
    entity: 'whale',
    effects: [
      {
        effect: {
          stat: 'Triple Lootbug Chance',
          operator: '+',
          value: 5,
          unit: '%',
        },
        gilded: 10,
        polychrome: 15,
      },
    ],
  },
  {
    id: 'totem_pet',
    sourceId: 'Totem Pet Card',
    name: 'Totem',
    category: 'pet',
    index: 7,
    entity: 'totem',
    effects: [
      {
        effect: {
          stat: 'Vein Spawn Rate',
          operator: '+',
          value: 10,
          unit: '%',
        },
        gilded: 20,
        polychrome: 30,
      },
    ],
  },
  {
    id: 'happy_bot_pet',
    sourceId: 'Happy-Bot Pet Card',
    name: 'Happy-Bot',
    category: 'pet',
    index: 8,
    entity: 'happy_bot',
    effects: [
      {
        effect: {
          stat: 'All Artifact Caps',
          operator: '+',
          value: 1,
          unit: '',
        },
        gilded: 2,
        polychrome: 3,
      },
    ],
  },
  {
    id: 'leprechaun_pet',
    sourceId: 'Leprechaun Pet Card',
    name: 'Leprechaun',
    category: 'pet',
    index: 9,
    entity: 'leprechaun',
    effects: [
      {
        effect: {
          stat: 'Rainbow Floor Multiplier',
          operator: '+',
          value: 10,
          unit: '%',
        },
        gilded: 20,
        polychrome: 30,
      },
    ],
  },
  {
    id: 'starfish_pet',
    sourceId: 'Starfish Pet Card',
    name: 'Starfish',
    category: 'pet',
    index: 10,
    entity: 'starfish',
    effects: [
      {
        effect: {
          stat: 'Super Star Spawn Rate',
          operator: '+',
          value: 5,
          unit: '%',
        },
        gilded: 10,
        polychrome: 15,
      },
    ],
  },
  {
    id: 'dino_pet',
    sourceId: 'Dino Pet Card',
    name: 'Dino',
    category: 'pet',
    index: 11,
    entity: 'dino',
    effects: [
      {
        effect: {
          stat: 'Experience Gain',
          operator: '',
          value: 1.5,
          unit: 'x',
        },
        gilded: 2,
        polychrome: 4,
      },
    ],
  },
  {
    id: 'mr_nibbles_pet',
    sourceId: 'Mr Nibbles Pet Card',
    name: 'Mr Nibbles',
    category: 'pet',
    index: 12,
    entity: 'mr_nibbles',
    effects: [
      {
        effect: {
          stat: 'Tiny Notice Chance',
          operator: '+',
          value: 1,
          unit: '%',
        },
        gilded: 2,
        polychrome: 4,
      },
    ],
  },
  {
    id: 'nagini_pet',
    sourceId: 'Nagini Pet Card',
    name: 'Nagini',
    category: 'pet',
    index: 13,
    entity: 'nagini',
    effects: [
      {
        effect: {
          stat: 'Galactic Floor Chance',
          operator: '+',
          value: 1,
          unit: '%',
        },
        gilded: 2,
        polychrome: 4,
      },
    ],
  },
  {
    id: 'butterfly_pet',
    sourceId: 'Butterfly Pet Card',
    name: 'Butterfly',
    category: 'pet',
    index: 14,
    entity: 'butterfly',
    effects: [
      {
        effect: {
          stat: 'Rainbow portal Multiplier',
          operator: '+',
          value: 12,
          unit: '%',
        },
        gilded: 24,
        polychrome: 50,
      },
    ],
  },
  {
    id: 'rhino_pet',
    sourceId: 'Rhino Pet Card',
    name: 'Rhino',
    category: 'pet',
    index: 15,
    entity: 'rhino',
    effects: [
      {
        effect: {
          stat: 'Essence Super Shiny Chance',
          operator: '+',
          value: 1,
          unit: '%',
        },
        gilded: 2,
        polychrome: 4,
      },
    ],
  },
  {
    id: 'bear_drone',
    sourceId: 'Bear Drone Card',
    name: 'Bear Drone',
    category: 'drone',
    index: 0,
    entity: 'bomb_bear',
    effects: [
      {
        effect: {
          stat: 'Grade Cap for Bear Drone',
          operator: '+',
          value: 2,
          unit: '',
        },
        gilded: 5,
        polychrome: 10,
      },
    ],
  },
  {
    id: 'chain_drone',
    sourceId: 'Chain Drone Card',
    name: 'Chain Drone',
    category: 'drone',
    index: 1,
    entity: 'chain_bomber',
    effects: [
      {
        effect: {
          stat: 'Grade Cap for Chain Drone',
          operator: '+',
          value: 2,
          unit: '',
        },
        gilded: 5,
        polychrome: 10,
      },
    ],
  },
  {
    id: 'midas_drone',
    sourceId: 'Midas Drone Card',
    name: 'Midas Drone',
    category: 'drone',
    index: 2,
    entity: 'midas',
    effects: [
      {
        effect: {
          stat: 'Grade Cap for Midas Drone',
          operator: '+',
          value: 2,
          unit: '',
        },
        gilded: 5,
        polychrome: 10,
      },
    ],
  },
  {
    id: 'frogger_drone',
    sourceId: 'Frogger Drone Card',
    name: 'Frogger Drone',
    category: 'drone',
    index: 3,
    entity: 'frogger',
    effects: [
      {
        effect: {
          stat: 'Grade Cap for Frogger Drone',
          operator: '+',
          value: 2,
          unit: '',
        },
        gilded: 5,
        polychrome: 10,
      },
    ],
  },
  {
    id: 'veinseeker_drone',
    sourceId: 'Veinseeker Drone Card',
    name: 'Veinseeker Drone',
    category: 'drone',
    index: 4,
    entity: 'veinseeker',
    effects: [
      {
        effect: {
          stat: 'Grade Cap for Veinseeker Drone',
          operator: '+',
          value: 2,
          unit: '',
        },
        gilded: 5,
        polychrome: 10,
      },
    ],
  },
  {
    id: 'starburst_drone',
    sourceId: 'Starburst Drone Card',
    name: 'Starburst Drone',
    category: 'drone',
    index: 5,
    entity: 'starburst',
    effects: [
      {
        effect: {
          stat: 'Grade Cap for Starburst Drone',
          operator: '+',
          value: 2,
          unit: '',
        },
        gilded: 5,
        polychrome: 10,
      },
    ],
  },
  {
    id: 'elixir_drone',
    sourceId: 'Elixir Drone Card',
    name: 'Elixir Drone',
    category: 'drone',
    index: 6,
    entity: 'elixir',
    effects: [
      {
        effect: {
          stat: 'Grade Cap for Elixir Drone',
          operator: '+',
          value: 2,
          unit: '',
        },
        gilded: 5,
        polychrome: 10,
      },
    ],
  },
  {
    id: 'void_drone',
    sourceId: 'Void Drone Card',
    name: 'Void Drone',
    category: 'drone',
    index: 7,
    entity: 'void',
    effects: [
      {
        effect: {
          stat: 'Grade Cap for Void Drone',
          operator: '+',
          value: 2,
          unit: '',
        },
        gilded: 5,
        polychrome: 10,
      },
    ],
  },
  {
    id: 'angler_drone',
    sourceId: 'Angler Drone Card',
    name: 'Angler Drone',
    category: 'drone',
    index: 8,
    entity: 'angler',
    effects: [
      {
        effect: {
          stat: 'Grade Cap for Angler Drone',
          operator: '+',
          value: 2,
          unit: '',
        },
        gilded: 5,
        polychrome: 10,
      },
    ],
  },
  {
    id: 'prism_drone',
    sourceId: 'Prism Drone Card',
    name: 'Prism Drone',
    category: 'drone',
    index: 9,
    entity: 'prism',
    effects: [
      {
        effect: {
          stat: 'Grade Cap for Prism Drone',
          operator: '+',
          value: 2,
          unit: '',
        },
        gilded: 5,
        polychrome: 10,
      },
    ],
  },
  {
    id: 'minotaur_drone',
    sourceId: 'Minotaur Drone Card',
    name: 'Minotaur Drone',
    category: 'drone',
    index: 10,
    entity: 'minotaur',
    effects: [
      {
        effect: {
          stat: 'Grade Cap for Minotaur Drone',
          operator: '+',
          value: 2,
          unit: '',
        },
        gilded: 5,
        polychrome: 10,
      },
    ],
  },
  {
    id: 'super_star_misc',
    sourceId: 'Super Star Misc Card',
    name: 'Super Star',
    category: 'misc',
    index: 0,
    effects: [
      {
        effect: {
          stat: 'All Star Value',
          operator: '',
          value: 1.05,
          unit: 'x',
        },
        gilded: 1.1,
        polychrome: 1.2,
      },
    ],
  },
  {
    id: 'novagiant_combo_misc',
    sourceId: 'Novagiant Combo Misc Card',
    name: 'Novagiant Combo',
    category: 'misc',
    index: 24,
    effects: [
      {
        effect: {
          stat: 'Novagiant Combo Multiplier',
          operator: '',
          value: 1.08,
          unit: 'x',
        },
        gilded: 1.16,
        polychrome: 1.24,
      },
    ],
  },
  {
    id: 'miner_name_misc',
    sourceId: 'Miner Name Misc Card',
    name: 'Miner Name',
    category: 'misc',
    index: 1,
    effects: [
      {
        effect: {
          stat: 'Experience Gain',
          operator: '',
          value: 1.1,
          unit: 'x',
        },
        gilded: 1.2,
        polychrome: 1.4,
      },
    ],
  },
  {
    id: 'lootbug_misc',
    sourceId: 'Lootbug Misc Card',
    name: 'Lootbug',
    category: 'misc',
    index: 2,
    effects: [
      {
        effect: {
          stat: 'Lootbug Loot Multiplier',
          operator: '',
          value: 1.1,
          unit: 'x',
        },
        gilded: 1.2,
        polychrome: 1.3,
      },
    ],
  },
  {
    id: 'golden_lootbug_misc',
    sourceId: 'Golden Lootbug Misc Card',
    name: 'Golden Lootbug',
    category: 'misc',
    index: 41,
    effects: [
      {
        effect: {
          stat: 'Golden Lootbug Chance',
          operator: '+',
          value: 2,
          unit: '%',
        },
        gilded: 4,
        polychrome: 6,
      },
    ],
  },
  {
    id: 'prestige_misc',
    sourceId: 'Prestige Misc Card',
    name: 'Prestige',
    category: 'misc',
    index: 3,
    effects: [
      {
        effect: {
          stat: 'Floor Clear Req',
          operator: '',
          value: 0.95,
          unit: 'x',
        },
        gilded: 0.9,
        polychrome: 0.8,
      },
    ],
  },
  {
    id: 'freebie_misc',
    sourceId: 'Freebie Misc Card',
    name: 'Freebie',
    category: 'misc',
    index: 4,
    effects: [
      {
        effect: { stat: 'Freebie Gems', operator: '+', value: 1, unit: '' },
        gilded: 2,
        polychrome: 4,
      },
    ],
  },
  {
    id: 'stonks_misc',
    sourceId: 'Stonks Misc Card',
    name: 'Stonks',
    category: 'misc',
    index: 7,
    effects: [
      {
        effect: {
          stat: 'Stonks Multiplier',
          operator: '',
          value: 1.1,
          unit: 'x',
        },
        gilded: 1.2,
        polychrome: 1.3,
      },
    ],
  },
  {
    id: 'super_stonks_misc',
    sourceId: 'Super Stonks Misc Card',
    name: 'Super Stonks',
    category: 'misc',
    index: 29,
    effects: [
      {
        effect: {
          stat: 'Super Stonks Chance',
          operator: '+',
          value: 0.5,
          unit: '%',
        },
        gilded: 1,
        polychrome: 2,
      },
    ],
  },
  {
    id: 'ultra_stonks_misc',
    sourceId: 'Ultra Stonks Misc Card',
    name: 'Ultra Stonks',
    category: 'misc',
    index: 35,
    effects: [
      {
        effect: {
          stat: 'Ultra Stonks Chance',
          operator: '+',
          value: 0.5,
          unit: '%',
        },
        gilded: 1,
        polychrome: 2,
      },
    ],
  },
  {
    id: 'contract_misc',
    sourceId: 'Contract Misc Card',
    name: 'Contract',
    category: 'misc',
    index: 5,
    effects: [
      {
        effect: {
          stat: 'Contract Point gain',
          operator: '+',
          value: 1,
          unit: '',
        },
        gilded: 2,
        polychrome: 3,
      },
    ],
  },
  {
    id: 'void_portal_misc',
    sourceId: 'Void Portal Misc Card',
    name: 'Void Portal',
    category: 'misc',
    index: 6,
    effects: [
      {
        effect: {
          stat: 'Void Portal Multiplier',
          operator: '',
          value: 1.05,
          unit: 'x',
        },
        gilded: 1.1,
        polychrome: 1.2,
      },
    ],
  },
  {
    id: 'golden_void_portal_misc',
    sourceId: 'Golden Void Portal Misc Card',
    name: 'Golden Void Portal',
    category: 'misc',
    index: 23,
    effects: [
      {
        effect: {
          stat: 'Golden Void Portal Multiplier',
          operator: '',
          value: 1.08,
          unit: 'x',
        },
        gilded: 1.16,
        polychrome: 1.24,
      },
    ],
  },
  {
    id: 'rainbow_void_portal_misc',
    sourceId: 'Rainbow Void Portal Misc Card',
    name: 'Rainbow Void Portal',
    category: 'misc',
    index: 30,
    effects: [
      {
        effect: {
          stat: 'Rainbow Void Portal Multiplier',
          operator: '',
          value: 1.08,
          unit: 'x',
        },
        gilded: 1.16,
        polychrome: 1.24,
      },
    ],
  },
  {
    id: 'galactic_void_portal_misc',
    sourceId: 'Galactic Void Portal Misc Card',
    name: 'Galactic Void Portal',
    category: 'misc',
    index: 42,
    effects: [
      {
        effect: {
          stat: 'Galactic Void Portal Multi',
          operator: '+',
          value: 8,
          unit: '%',
        },
        gilded: 16,
        polychrome: 24,
        stacking: 'multiply',
      },
    ],
  },
  {
    id: 'world_1_misc',
    sourceId: 'World 1 Misc Card',
    name: 'World 1',
    category: 'misc',
    index: 8,
    effects: [
      {
        effect: {
          stat: 'Golden Floor Multiplier',
          operator: '',
          value: 1.06,
          unit: 'x',
        },
        gilded: 1.12,
        polychrome: 1.24,
      },
    ],
  },
  {
    id: 'world_2_misc',
    sourceId: 'World 2 Misc Card',
    name: 'World 2',
    category: 'misc',
    index: 9,
    effects: [
      {
        effect: {
          stat: 'Rainbow Floor Multiplier',
          operator: '',
          value: 1.06,
          unit: 'x',
        },
        gilded: 1.12,
        polychrome: 1.24,
      },
    ],
  },
  {
    id: 'world_3_misc',
    sourceId: 'World 3 Misc Card',
    name: 'World 3',
    category: 'misc',
    index: 10,
    effects: [
      {
        effect: {
          stat: 'Galactic Rainbow Floor Multiplier',
          operator: '',
          value: 1.06,
          unit: 'x',
        },
        gilded: 1.12,
        polychrome: 1.24,
      },
    ],
  },
  {
    id: 'world_4_misc',
    sourceId: 'World 4 Misc Card',
    name: 'World 4',
    category: 'misc',
    index: 31,
    effects: [
      {
        effect: {
          stat: 'All Floor Multi',
          operator: '',
          value: 1.06,
          unit: 'x',
        },
        gilded: 1.12,
        polychrome: 1.24,
      },
    ],
  },
  {
    id: 'golden_ore_misc',
    sourceId: 'Golden Ore Misc Card',
    name: 'Golden Ore',
    category: 'misc',
    index: 13,
    effects: [
      {
        effect: {
          stat: 'Golden Ore Multiplier',
          operator: '',
          value: 1.06,
          unit: 'x',
        },
        gilded: 1.12,
        polychrome: 1.24,
      },
    ],
  },
  {
    id: 'rainbow_ore_misc',
    sourceId: 'Rainbow Ore Misc Card',
    name: 'Rainbow Ore',
    category: 'misc',
    index: 48,
    effects: [
      {
        effect: {
          stat: 'Rainbow Ore Multiplier',
          operator: '',
          value: 1.06,
          unit: 'x',
        },
        gilded: 1.12,
        polychrome: 1.24,
      },
    ],
  },
  {
    id: 'sushi_misc',
    sourceId: 'Sushi Misc Card',
    name: 'Sushi',
    category: 'misc',
    index: 14,
    effects: [
      {
        effect: {
          stat: 'Sushi Ticks',
          operator: '+',
          value: 5,
          unit: '',
          itemUpgrade: true,
        },
        gilded: 10,
        polychrome: 20,
      },
    ],
  },
  {
    id: 'arch_ability_misc',
    sourceId: 'Arch Ability Misc Card',
    name: 'Arch Ability',
    category: 'misc',
    index: 15,
    effects: [
      {
        effect: {
          stat: 'Arch Ability Cooldown',
          operator: '+',
          value: -3,
          unit: '%',
        },
        gilded: -6,
        polychrome: -10,
      },
    ],
  },
  {
    id: 'golden_vein_misc',
    sourceId: 'Golden Vein Misc Card',
    name: 'Golden Vein',
    category: 'misc',
    index: 16,
    effects: [
      {
        effect: {
          stat: 'Golden Vein Multiplier',
          operator: '',
          value: 1.08,
          unit: 'x',
        },
        gilded: 1.16,
        polychrome: 1.24,
      },
    ],
  },
  {
    id: 'rainbow_vein_misc',
    sourceId: 'Rainbow Vein Misc Card',
    name: 'Rainbow Vein',
    category: 'misc',
    index: 17,
    effects: [
      {
        effect: {
          stat: 'Rainbow Vein Multiplier',
          operator: '',
          value: 1.08,
          unit: 'x',
        },
        gilded: 1.16,
        polychrome: 1.24,
      },
    ],
  },
  {
    id: 'gleaming_vein_misc',
    sourceId: 'Gleaming Vein Misc Card',
    name: 'Gleaming Vein',
    category: 'misc',
    index: 26,
    effects: [
      {
        effect: {
          stat: 'Gleaming Vein Multiplier',
          operator: '',
          value: 1.08,
          unit: 'x',
        },
        gilded: 1.16,
        polychrome: 1.24,
      },
    ],
  },
  {
    id: 'fuel_misc',
    sourceId: 'Fuel Misc Card',
    name: 'Fuel',
    category: 'misc',
    index: 18,
    effects: [
      {
        effect: { stat: 'Fuel Duration', operator: '', value: 1.02, unit: 'x' },
        gilded: 1.05,
        polychrome: 1.1,
      },
    ],
  },
  {
    id: 'blue_cow_misc',
    sourceId: 'Blue Cow Misc Card',
    name: 'Blue Cow',
    category: 'misc',
    index: 12,
    effects: [
      {
        effect: {
          stat: 'Drone Experience Gain',
          operator: '',
          value: 5,
          unit: '%',
        },
        gilded: 10,
        polychrome: 15,
      },
    ],
  },
  {
    id: 'alex_misc',
    sourceId: 'Alex Misc Card',
    name: 'Alex',
    category: 'misc',
    index: 11,
    effects: [
      {
        effect: { stat: 'Pickaxe Damage', operator: '', value: 1.1, unit: 'x' },
        gilded: 1.2,
        polychrome: 1.4,
      },
    ],
  },
  {
    id: 'frozen_ara_misc',
    sourceId: 'FrozenAra Misc Card',
    name: 'FrozenAra',
    category: 'misc',
    index: 21,
    effects: [
      {
        effect: {
          stat: '10x Contract Chance',
          operator: '',
          value: 0.1,
          unit: '%',
        },
        gilded: 0.2,
        polychrome: 0.3,
      },
    ],
  },
  {
    id: 'celio_s_hat_misc',
    sourceId: "Celio's Hat Misc Card",
    name: "Celio's Hat",
    category: 'misc',
    index: 22,
    effects: [
      {
        effect: {
          stat: 'Prestige Point Gain',
          operator: '',
          value: 1.1,
          unit: 'x',
        },
        gilded: 1.2,
        polychrome: 1.4,
      },
    ],
  },
  {
    id: 'vydn_misc',
    sourceId: 'Vydn Misc Card',
    name: 'Vydn',
    category: 'misc',
    index: 32,
    effects: [
      {
        effect: { stat: 'Coal Capacity', operator: '', value: 1.04, unit: 'x' },
        gilded: 1.08,
        polychrome: 1.12,
      },
    ],
  },
  {
    id: 'lute_misc',
    sourceId: 'Lute Misc Card',
    name: 'Lute',
    category: 'misc',
    index: 33,
    effects: [
      {
        effect: {
          stat: 'Rainbow Floor Multi',
          operator: '+',
          value: 3,
          unit: '%',
        },
        gilded: 6,
        polychrome: 10,
        stacking: 'multiply',
      },
    ],
  },
  {
    id: 'julk_misc',
    sourceId: 'Julk Misc Card',
    name: 'Julk',
    category: 'misc',
    index: 34,
    effects: [
      {
        effect: {
          stat: 'Ore Sell Price',
          operator: '',
          value: 1.04,
          unit: 'x',
        },
        gilded: 1.08,
        polychrome: 1.12,
      },
    ],
  },
  {
    id: 'tellacon_misc',
    sourceId: 'Tellacon Misc Card',
    name: 'Tellacon',
    category: 'misc',
    index: 45,
    effects: [
      {
        effect: {
          stat: 'Vein Income Multi',
          operator: '',
          value: 1.02,
          unit: 'x',
        },
        gilded: 1.04,
        polychrome: 1.08,
      },
    ],
  },
  {
    id: 'buns_misc',
    sourceId: 'Buns Misc Card',
    name: 'Buns',
    category: 'misc',
    index: 46,
    effects: [
      {
        effect: { stat: 'Pet Quest Req', operator: '+', value: -1, unit: '%' },
        gilded: -2,
        polychrome: -4,
        since: '2.2.50',
      },
    ],
  },
  {
    id: 'fishing_rod_misc',
    sourceId: 'Fishing Rod Misc Card',
    name: 'Fishing Rod',
    category: 'misc',
    index: 19,
    effects: [
      {
        effect: {
          stat: 'Fishing Rod Power',
          operator: '',
          value: 1.02,
          unit: 'x',
        },
        gilded: 1.05,
        polychrome: 1.1,
      },
    ],
  },
  {
    id: 'code_misc',
    sourceId: 'Code Misc Card',
    name: 'Code',
    category: 'misc',
    index: 20,
    effects: [
      {
        effect: { stat: 'Item Duration', operator: '', value: 1.01, unit: 'x' },
        gilded: 1.03,
        polychrome: 1.06,
      },
    ],
  },
  {
    id: 'yummy_pizza_misc',
    sourceId: 'Yummy Pizza Misc Card',
    name: 'Yummy Pizza',
    category: 'misc',
    index: 25,
    effects: [
      {
        effect: {
          stat: 'All Floor Multiplier',
          operator: '',
          value: 1.01,
          unit: 'x',
        },
        gilded: 1.02,
        polychrome: 1.03,
      },
    ],
  },
  {
    id: 'lootfrog_misc',
    sourceId: 'Lootfrog Misc Card',
    name: 'Lootfrog',
    category: 'misc',
    index: 27,
    effects: [
      {
        effect: {
          stat: 'Lootfrog Capacity',
          operator: '+',
          value: 1,
          unit: '',
        },
        gilded: 2,
        polychrome: 4,
      },
    ],
  },
  {
    id: 'golden_lootfrog_misc',
    sourceId: 'Golden Lootfrog Misc Card',
    name: 'Golden Lootfrog',
    category: 'misc',
    index: 28,
    effects: [
      {
        effect: {
          stat: 'Golden Lootfrogs Chance',
          operator: '+',
          value: 0.5,
          unit: '%',
        },
        gilded: 1,
        polychrome: 2,
      },
    ],
  },
  {
    id: 'big_lootfrog_misc',
    sourceId: 'Big Lootfrog Misc Card',
    name: 'Big Lootfrog',
    category: 'misc',
    index: 36,
    effects: [
      {
        effect: {
          stat: 'Big Lootfrog Multi',
          operator: '',
          value: 1.09,
          unit: 'x',
        },
        gilded: 1.18,
        polychrome: 1.27,
      },
    ],
  },
  {
    id: 'massive_lootfrog_misc',
    sourceId: 'Massive Lootfrog Misc Card',
    name: 'Massive Lootfrog',
    category: 'misc',
    index: 43,
    effects: [
      {
        effect: {
          stat: 'Massive Lootfrog Chance',
          operator: '+',
          value: 0.2,
          unit: '%',
        },
        gilded: 0.4,
        polychrome: 0.6,
      },
    ],
  },
  {
    id: 'floor_73_misc',
    sourceId: 'Floor 73 Misc Card',
    name: 'Floor 73',
    category: 'misc',
    index: 37,
    effects: [
      {
        effect: {
          stat: 'Golden Floor Multi',
          operator: '',
          value: 1.02,
          unit: 'x',
        },
        gilded: 1.04,
        polychrome: 1.06,
      },
    ],
  },
  {
    id: 'relic_misc',
    sourceId: 'Relic Misc Card',
    name: 'Relic',
    category: 'misc',
    index: 38,
    effects: [
      {
        effect: {
          stat: 'Extra Relic Chest Chance',
          operator: '+',
          value: 1,
          unit: '%',
        },
        gilded: 2,
        polychrome: 3,
      },
    ],
  },
  {
    id: 'bone_misc',
    sourceId: 'Bone Misc Card',
    name: 'Bone',
    category: 'misc',
    index: 39,
    effects: [
      {
        effect: { stat: 'Bomb Damage', operator: '', value: 1.05, unit: 'x' },
        gilded: 1.1,
        polychrome: 1.15,
      },
    ],
  },
  {
    id: 'store_misc',
    sourceId: 'Store Misc Card',
    name: 'Store',
    category: 'misc',
    index: 40,
    effects: [
      {
        effect: { stat: 'Freebie Timer', operator: '+', value: -2, unit: 's' },
        gilded: -4,
        polychrome: -6,
      },
    ],
  },
  {
    id: 'cookie_clicker_misc',
    sourceId: 'Cookie Clicker Misc Card',
    name: 'Cookie Clicker',
    category: 'misc',
    index: 44,
    effects: [
      {
        effect: {
          stat: 'Wizard Loot Multi',
          operator: '+',
          value: 1,
          unit: '%',
        },
        gilded: 2,
        polychrome: 4,
        stacking: 'multiply',
      },
    ],
  },
  {
    id: 'mana_misc',
    sourceId: 'Mana Misc Card',
    name: 'Mana',
    category: 'misc',
    index: 47,
    effects: [
      {
        effect: { stat: 'Mana Cap', operator: '+', value: 2, unit: '%' },
        gilded: 4,
        polychrome: 7,
      },
    ],
  },
  {
    id: 'pet_pet_misc',
    sourceId: 'Pet Pet Misc Card',
    name: 'Pet Pet',
    category: 'misc',
    effects: [
      {
        effect: {
          stat: 'Pet Level Up Chance',
          operator: '+',
          value: 1,
          unit: '%',
        },
        gilded: 2,
        polychrome: 4,
      },
    ],
    since: '2.2.50',
  },
  {
    id: 't1_dirt_arch',
    sourceId: 'T1Dirt Arch Card',
    name: 'Tier 1 Dirt',
    category: 'arch',
    index: 0,
    entity: 't1_dirt',
    effects: [
      {
        effect: { stat: 'Health', operator: '+', value: -10, unit: '%' },
        gilded: -20,
        polychrome: -35,
      },
      {
        effect: { stat: 'Exp', operator: '+', value: 10, unit: '%' },
        gilded: 20,
        polychrome: 35,
      },
      {
        effect: { stat: 'Loot', operator: '+', value: 10, unit: '%' },
        gilded: 20,
        polychrome: 35,
      },
    ],
  },
  {
    id: 't2_dirt_arch',
    sourceId: 'T2Dirt Arch Card',
    name: 'Tier 2 Dirt',
    category: 'arch',
    index: 1,
    entity: 't2_dirt',
    effects: [
      {
        effect: { stat: 'Health', operator: '+', value: -10, unit: '%' },
        gilded: -20,
        polychrome: -35,
      },
      {
        effect: { stat: 'Exp', operator: '+', value: 10, unit: '%' },
        gilded: 20,
        polychrome: 35,
      },
      {
        effect: { stat: 'Loot', operator: '+', value: 10, unit: '%' },
        gilded: 20,
        polychrome: 35,
      },
    ],
  },
  {
    id: 't3_dirt_arch',
    sourceId: 'T3Dirt Arch Card',
    name: 'Tier 3 Dirt',
    category: 'arch',
    index: 2,
    entity: 't3_dirt',
    effects: [
      {
        effect: { stat: 'Health', operator: '+', value: -10, unit: '%' },
        gilded: -20,
        polychrome: -35,
      },
      {
        effect: { stat: 'Exp', operator: '+', value: 10, unit: '%' },
        gilded: 20,
        polychrome: 35,
      },
      {
        effect: { stat: 'Loot', operator: '+', value: 10, unit: '%' },
        gilded: 20,
        polychrome: 35,
      },
    ],
  },
  {
    id: 't4_dirt_arch',
    sourceId: 'T4Dirt Arch Card',
    name: 'Tier 4 Dirt',
    category: 'arch',
    index: 21,
    entity: 't4_dirt',
    effects: [
      {
        effect: { stat: 'Health', operator: '+', value: -10, unit: '%' },
        gilded: -20,
        polychrome: -35,
      },
      {
        effect: { stat: 'Exp', operator: '+', value: 10, unit: '%' },
        gilded: 20,
        polychrome: 35,
      },
      {
        effect: { stat: 'Loot', operator: '+', value: 10, unit: '%' },
        gilded: 20,
        polychrome: 35,
      },
    ],
  },
  {
    id: 't1_common_arch',
    sourceId: 'T1Common Arch Card',
    name: 'Tier 1 Common',
    category: 'arch',
    index: 3,
    entity: 't1_common',
    effects: [
      {
        effect: { stat: 'Health', operator: '+', value: -10, unit: '%' },
        gilded: -20,
        polychrome: -35,
      },
      {
        effect: { stat: 'Exp', operator: '+', value: 10, unit: '%' },
        gilded: 20,
        polychrome: 35,
      },
      {
        effect: { stat: 'Loot', operator: '+', value: 10, unit: '%' },
        gilded: 20,
        polychrome: 35,
      },
    ],
  },
  {
    id: 't2_common_arch',
    sourceId: 'T2Common Arch Card',
    name: 'Tier 2 Common',
    category: 'arch',
    index: 4,
    entity: 't2_common',
    effects: [
      {
        effect: { stat: 'Health', operator: '+', value: -10, unit: '%' },
        gilded: -20,
        polychrome: -35,
      },
      {
        effect: { stat: 'Exp', operator: '+', value: 10, unit: '%' },
        gilded: 20,
        polychrome: 35,
      },
      {
        effect: { stat: 'Loot', operator: '+', value: 10, unit: '%' },
        gilded: 20,
        polychrome: 35,
      },
    ],
  },
  {
    id: 't3_common_arch',
    sourceId: 'T3Common Arch Card',
    name: 'Tier 3 Common',
    category: 'arch',
    index: 5,
    entity: 't3_common',
    effects: [
      {
        effect: { stat: 'Health', operator: '+', value: -10, unit: '%' },
        gilded: -20,
        polychrome: -35,
      },
      {
        effect: { stat: 'Exp', operator: '+', value: 10, unit: '%' },
        gilded: 20,
        polychrome: 35,
      },
      {
        effect: { stat: 'Loot', operator: '+', value: 10, unit: '%' },
        gilded: 20,
        polychrome: 35,
      },
    ],
  },
  {
    id: 't4_common_arch',
    sourceId: 'T4Common Arch Card',
    name: 'Tier 4 Common',
    category: 'arch',
    index: 22,
    entity: 't4_common',
    effects: [
      {
        effect: { stat: 'Health', operator: '+', value: -10, unit: '%' },
        gilded: -20,
        polychrome: -35,
      },
      {
        effect: { stat: 'Exp', operator: '+', value: 10, unit: '%' },
        gilded: 20,
        polychrome: 35,
      },
      {
        effect: { stat: 'Loot', operator: '+', value: 10, unit: '%' },
        gilded: 20,
        polychrome: 35,
      },
    ],
  },
  {
    id: 't1_rare_arch',
    sourceId: 'T1Rare Arch Card',
    name: 'Tier 1 Rare',
    category: 'arch',
    index: 6,
    entity: 't1_rare',
    effects: [
      {
        effect: { stat: 'Health', operator: '+', value: -10, unit: '%' },
        gilded: -20,
        polychrome: -35,
      },
      {
        effect: { stat: 'Exp', operator: '+', value: 10, unit: '%' },
        gilded: 20,
        polychrome: 35,
      },
      {
        effect: { stat: 'Loot', operator: '+', value: 10, unit: '%' },
        gilded: 20,
        polychrome: 35,
      },
    ],
  },
  {
    id: 't2_rare_arch',
    sourceId: 'T2Rare Arch Card',
    name: 'Tier 2 Rare',
    category: 'arch',
    index: 7,
    entity: 't2_rare',
    effects: [
      {
        effect: { stat: 'Health', operator: '+', value: -10, unit: '%' },
        gilded: -20,
        polychrome: -35,
      },
      {
        effect: { stat: 'Exp', operator: '+', value: 10, unit: '%' },
        gilded: 20,
        polychrome: 35,
      },
      {
        effect: { stat: 'Loot', operator: '+', value: 10, unit: '%' },
        gilded: 20,
        polychrome: 35,
      },
    ],
  },
  {
    id: 't3_rare_arch',
    sourceId: 'T3Rare Arch Card',
    name: 'Tier 3 Rare',
    category: 'arch',
    index: 8,
    entity: 't3_rare',
    effects: [
      {
        effect: { stat: 'Health', operator: '+', value: -10, unit: '%' },
        gilded: -20,
        polychrome: -35,
      },
      {
        effect: { stat: 'Exp', operator: '+', value: 10, unit: '%' },
        gilded: 20,
        polychrome: 35,
      },
      {
        effect: { stat: 'Loot', operator: '+', value: 10, unit: '%' },
        gilded: 20,
        polychrome: 35,
      },
    ],
  },
  {
    id: 't4_rare_arch',
    sourceId: 'T4Rare Arch Card',
    name: 'Tier 4 Rare',
    category: 'arch',
    index: 23,
    entity: 't4_rare',
    effects: [
      {
        effect: { stat: 'Health', operator: '+', value: -10, unit: '%' },
        gilded: -20,
        polychrome: -35,
      },
      {
        effect: { stat: 'Exp', operator: '+', value: 10, unit: '%' },
        gilded: 20,
        polychrome: 35,
      },
      {
        effect: { stat: 'Loot', operator: '+', value: 10, unit: '%' },
        gilded: 20,
        polychrome: 35,
      },
    ],
  },
  {
    id: 't1_epic_arch',
    sourceId: 'T1Epic Arch Card',
    name: 'Tier 1 Epic',
    category: 'arch',
    index: 9,
    entity: 't1_epic',
    effects: [
      {
        effect: { stat: 'Health', operator: '+', value: -10, unit: '%' },
        gilded: -20,
        polychrome: -35,
      },
      {
        effect: { stat: 'Exp', operator: '+', value: 10, unit: '%' },
        gilded: 20,
        polychrome: 35,
      },
      {
        effect: { stat: 'Loot', operator: '+', value: 10, unit: '%' },
        gilded: 20,
        polychrome: 35,
      },
    ],
  },
  {
    id: 't2_epic_arch',
    sourceId: 'T2Epic Arch Card',
    name: 'Tier 2 Epic',
    category: 'arch',
    index: 10,
    entity: 't2_epic',
    effects: [
      {
        effect: { stat: 'Health', operator: '+', value: -10, unit: '%' },
        gilded: -20,
        polychrome: -35,
      },
      {
        effect: { stat: 'Exp', operator: '+', value: 10, unit: '%' },
        gilded: 20,
        polychrome: 35,
      },
      {
        effect: { stat: 'Loot', operator: '+', value: 10, unit: '%' },
        gilded: 20,
        polychrome: 35,
      },
    ],
  },
  {
    id: 't3_epic_arch',
    sourceId: 'T3Epic Arch Card',
    name: 'Tier 3 Epic',
    category: 'arch',
    index: 11,
    entity: 't3_epic',
    effects: [
      {
        effect: { stat: 'Health', operator: '+', value: -10, unit: '%' },
        gilded: -20,
        polychrome: -35,
      },
      {
        effect: { stat: 'Exp', operator: '+', value: 10, unit: '%' },
        gilded: 20,
        polychrome: 35,
      },
      {
        effect: { stat: 'Loot', operator: '+', value: 10, unit: '%' },
        gilded: 20,
        polychrome: 35,
      },
    ],
  },
  {
    id: 't4_epic_arch',
    sourceId: 'T4Epic Arch Card',
    name: 'Tier 4 Epic',
    category: 'arch',
    index: 24,
    entity: 't4_epic',
    effects: [
      {
        effect: { stat: 'Health', operator: '+', value: -10, unit: '%' },
        gilded: -20,
        polychrome: -35,
      },
      {
        effect: { stat: 'Exp', operator: '+', value: 10, unit: '%' },
        gilded: 20,
        polychrome: 35,
      },
      {
        effect: { stat: 'Loot', operator: '+', value: 10, unit: '%' },
        gilded: 20,
        polychrome: 35,
      },
    ],
  },
  {
    id: 't1_legendary_arch',
    sourceId: 'T1Legendary Arch Card',
    name: 'Tier 1 Legendary',
    category: 'arch',
    index: 12,
    entity: 't1_legendary',
    effects: [
      {
        effect: { stat: 'Health', operator: '+', value: -10, unit: '%' },
        gilded: -20,
        polychrome: -35,
      },
      {
        effect: { stat: 'Exp', operator: '+', value: 10, unit: '%' },
        gilded: 20,
        polychrome: 35,
      },
      {
        effect: { stat: 'Loot', operator: '+', value: 10, unit: '%' },
        gilded: 20,
        polychrome: 35,
      },
    ],
  },
  {
    id: 't2_legendary_arch',
    sourceId: 'T2Legendary Arch Card',
    name: 'Tier 2 Legendary',
    category: 'arch',
    index: 13,
    entity: 't2_legendary',
    effects: [
      {
        effect: { stat: 'Health', operator: '+', value: -10, unit: '%' },
        gilded: -20,
        polychrome: -35,
      },
      {
        effect: { stat: 'Exp', operator: '+', value: 10, unit: '%' },
        gilded: 20,
        polychrome: 35,
      },
      {
        effect: { stat: 'Loot', operator: '+', value: 10, unit: '%' },
        gilded: 20,
        polychrome: 35,
      },
    ],
  },
  {
    id: 't3_legendary_arch',
    sourceId: 'T3Legendary Arch Card',
    name: 'Tier 3 Legendary',
    category: 'arch',
    index: 14,
    entity: 't3_legendary',
    effects: [
      {
        effect: { stat: 'Health', operator: '+', value: -10, unit: '%' },
        gilded: -20,
        polychrome: -35,
      },
      {
        effect: { stat: 'Exp', operator: '+', value: 10, unit: '%' },
        gilded: 20,
        polychrome: 35,
      },
      {
        effect: { stat: 'Loot', operator: '+', value: 10, unit: '%' },
        gilded: 20,
        polychrome: 35,
      },
    ],
  },
  {
    id: 't4_legendary_arch',
    sourceId: 'T4Legendary Arch Card',
    name: 'Tier 4 Legendary',
    category: 'arch',
    index: 25,
    entity: 't4_legendary',
    effects: [
      {
        effect: { stat: 'Health', operator: '+', value: -10, unit: '%' },
        gilded: -20,
        polychrome: -35,
      },
      {
        effect: { stat: 'Exp', operator: '+', value: 10, unit: '%' },
        gilded: 20,
        polychrome: 35,
      },
      {
        effect: { stat: 'Loot', operator: '+', value: 10, unit: '%' },
        gilded: 20,
        polychrome: 35,
      },
    ],
  },
  {
    id: 't1_mythic_arch',
    sourceId: 'T1Mythic Arch Card',
    name: 'Tier 1 Mythic',
    category: 'arch',
    index: 15,
    entity: 't1_mythic',
    effects: [
      {
        effect: { stat: 'Health', operator: '+', value: -10, unit: '%' },
        gilded: -20,
        polychrome: -35,
      },
      {
        effect: { stat: 'Exp', operator: '+', value: 10, unit: '%' },
        gilded: 20,
        polychrome: 35,
      },
      {
        effect: { stat: 'Loot', operator: '+', value: 10, unit: '%' },
        gilded: 20,
        polychrome: 35,
      },
    ],
  },
  {
    id: 't2_mythic_arch',
    sourceId: 'T2Mythic Arch Card',
    name: 'Tier 2 Mythic',
    category: 'arch',
    index: 16,
    entity: 't2_mythic',
    effects: [
      {
        effect: { stat: 'Health', operator: '+', value: -10, unit: '%' },
        gilded: -20,
        polychrome: -35,
      },
      {
        effect: { stat: 'Exp', operator: '+', value: 10, unit: '%' },
        gilded: 20,
        polychrome: 35,
      },
      {
        effect: { stat: 'Loot', operator: '+', value: 10, unit: '%' },
        gilded: 20,
        polychrome: 35,
      },
    ],
  },
  {
    id: 't3_mythic_arch',
    sourceId: 'T3Mythic Arch Card',
    name: 'Tier 3 Mythic',
    category: 'arch',
    index: 17,
    entity: 't3_mythic',
    effects: [
      {
        effect: { stat: 'Health', operator: '+', value: -10, unit: '%' },
        gilded: -20,
        polychrome: -35,
      },
      {
        effect: { stat: 'Exp', operator: '+', value: 10, unit: '%' },
        gilded: 20,
        polychrome: 35,
      },
      {
        effect: { stat: 'Loot', operator: '+', value: 10, unit: '%' },
        gilded: 20,
        polychrome: 35,
      },
    ],
  },
  {
    id: 't4_mythic_arch',
    sourceId: 'T4Mythic Arch Card',
    name: 'Tier 4 Mythic',
    category: 'arch',
    index: 26,
    entity: 't4_mythic',
    effects: [
      {
        effect: { stat: 'Health', operator: '+', value: -10, unit: '%' },
        gilded: -20,
        polychrome: -35,
      },
      {
        effect: { stat: 'Exp', operator: '+', value: 10, unit: '%' },
        gilded: 20,
        polychrome: 35,
      },
      {
        effect: { stat: 'Loot', operator: '+', value: 10, unit: '%' },
        gilded: 20,
        polychrome: 35,
      },
    ],
  },
  {
    id: 't1_divine_arch',
    sourceId: 'T1Divine Arch Card',
    name: 'Tier 1 Divine',
    category: 'arch',
    index: 18,
    entity: 't1_divine',
    effects: [
      {
        effect: { stat: 'Health', operator: '+', value: -10, unit: '%' },
        gilded: -20,
        polychrome: -35,
      },
      {
        effect: { stat: 'Exp', operator: '+', value: 10, unit: '%' },
        gilded: 20,
        polychrome: 35,
      },
      {
        effect: { stat: 'Loot', operator: '+', value: 10, unit: '%' },
        gilded: 20,
        polychrome: 35,
      },
    ],
  },
  {
    id: 't2_divine_arch',
    sourceId: 'T2Divine Arch Card',
    name: 'Tier 2 Divine',
    category: 'arch',
    index: 19,
    entity: 't2_divine',
    effects: [
      {
        effect: { stat: 'Health', operator: '+', value: -10, unit: '%' },
        gilded: -20,
        polychrome: -35,
      },
      {
        effect: { stat: 'Exp', operator: '+', value: 10, unit: '%' },
        gilded: 20,
        polychrome: 35,
      },
      {
        effect: { stat: 'Loot', operator: '+', value: 10, unit: '%' },
        gilded: 20,
        polychrome: 35,
      },
    ],
  },
  {
    id: 't3_divine_arch',
    sourceId: 'T3Divine Arch Card',
    name: 'Tier 3 Divine',
    category: 'arch',
    index: 20,
    entity: 't3_divine',
    effects: [
      {
        effect: { stat: 'Health', operator: '+', value: -10, unit: '%' },
        gilded: -20,
        polychrome: -35,
      },
      {
        effect: { stat: 'Exp', operator: '+', value: 10, unit: '%' },
        gilded: 20,
        polychrome: 35,
      },
      {
        effect: { stat: 'Loot', operator: '+', value: 10, unit: '%' },
        gilded: 20,
        polychrome: 35,
      },
    ],
  },
  {
    id: 't4_divine_arch',
    sourceId: 'T4Divine Arch Card',
    name: 'Tier 4 Divine',
    category: 'arch',
    index: 27,
    entity: 't4_divine',
    effects: [
      {
        effect: { stat: 'Health', operator: '+', value: -10, unit: '%' },
        gilded: -20,
        polychrome: -35,
      },
      {
        effect: { stat: 'Exp', operator: '+', value: 10, unit: '%' },
        gilded: 20,
        polychrome: 35,
      },
      {
        effect: { stat: 'Loot', operator: '+', value: 10, unit: '%' },
        gilded: 20,
        polychrome: 35,
      },
    ],
  },
  {
    id: 'soft_essence',
    sourceId: 'Soft Essence Card',
    name: 'Soft Essence',
    category: 'essence',
    entity: 'soft_essence',
    effects: [
      {
        effect: {
          stat: 'Soft Essence Max Loot',
          operator: '+',
          value: 1,
          unit: '',
        },
        gilded: 2,
        polychrome: 4,
      },
    ],
  },
  {
    id: 'dense_essence',
    sourceId: 'Dense Essence Card',
    name: 'Dense Essence',
    category: 'essence',
    entity: 'dense_essence',
    effects: [
      {
        effect: {
          stat: 'Dense Essence Max Loot',
          operator: '+',
          value: 1,
          unit: '',
        },
        gilded: 2,
        polychrome: 4,
      },
    ],
  },
  {
    id: 'jagged_essence',
    sourceId: 'Jagged Essence Card',
    name: 'Jagged Essence',
    category: 'essence',
    entity: 'jagged_essence',
    effects: [
      {
        effect: {
          stat: 'Jagged Essence Max Loot',
          operator: '+',
          value: 1,
          unit: '',
        },
        gilded: 2,
        polychrome: 4,
      },
    ],
  },
  {
    id: 'necrotic_essence',
    sourceId: 'Necrotic Essence Card',
    name: 'Necrotic Essence',
    category: 'essence',
    entity: 'necrotic_essence',
    effects: [
      {
        effect: {
          stat: 'Necrotic Essence Max Loot',
          operator: '+',
          value: 1,
          unit: '',
        },
        gilded: 2,
        polychrome: 4,
      },
    ],
  },
  {
    id: 'ash_rune',
    sourceId: 'Ash Rune Card',
    name: 'Ash Rune',
    category: 'rune',
    entity: 'ash_rune',
    effects: [
      {
        effect: {
          stat: 'Ash Rune Craft Multiplier',
          operator: '+',
          value: 15,
          unit: '%',
        },
        gilded: 30,
        polychrome: 50,
      },
    ],
  },
  {
    id: 'brine_rune',
    sourceId: 'Brine Rune Card',
    name: 'Brine Rune',
    category: 'rune',
    entity: 'brine_rune',
    effects: [
      {
        effect: {
          stat: 'Brine Rune Craft Multiplier',
          operator: '+',
          value: 15,
          unit: '%',
        },
        gilded: 30,
        polychrome: 50,
      },
    ],
  },
  {
    id: 'chasm_rune',
    sourceId: 'Chasm Rune Card',
    name: 'Chasm Rune',
    category: 'rune',
    entity: 'chasm_rune',
    effects: [
      {
        effect: {
          stat: 'Chasm Rune Craft Multiplier',
          operator: '+',
          value: 15,
          unit: '%',
        },
        gilded: 30,
        polychrome: 50,
      },
    ],
  },
  {
    id: 'drift_rune',
    sourceId: 'Drift Rune Card',
    name: 'Drift Rune',
    category: 'rune',
    entity: 'drift_rune',
    effects: [
      {
        effect: {
          stat: 'Drift Rune Craft Multiplier',
          operator: '+',
          value: 15,
          unit: '%',
        },
        gilded: 30,
        polychrome: 50,
      },
    ],
  },
  {
    id: 'echo_rune',
    sourceId: 'Echo Rune Card',
    name: 'Echo Rune',
    category: 'rune',
    entity: 'echo_rune',
    effects: [
      {
        effect: {
          stat: 'Echo Rune Craft Multiplier',
          operator: '+',
          value: 15,
          unit: '%',
        },
        gilded: 30,
        polychrome: 50,
      },
    ],
  },
  {
    id: 'runic_surge_spell',
    sourceId: 'Runic Surge Spell Card',
    name: 'Runic Surge',
    category: 'spell',
    index: 0,
    entity: 'runic_surge',
    effects: [
      {
        effect: {
          stat: 'Runic Surge Spell Effect',
          operator: '+',
          value: 10,
          unit: '%',
        },
        gilded: 20,
        polychrome: 35,
      },
    ],
  },
  {
    id: 'rainbow_rift_spell',
    sourceId: 'Rainbow Rift Spell Card',
    name: 'Rainbow Rift',
    category: 'spell',
    index: 1,
    entity: 'rainbow_rift',
    effects: [
      {
        effect: {
          stat: 'Rainbow Rift Spell Effect',
          operator: '+',
          value: 10,
          unit: '%',
        },
        gilded: 20,
        polychrome: 35,
      },
    ],
  },
  {
    id: 'manaflow_spell',
    sourceId: 'Manaflow Spell Card',
    name: 'Manaflow',
    category: 'spell',
    index: 2,
    entity: 'manaflow',
    effects: [
      {
        effect: {
          stat: 'Manaflow Spell Effect',
          operator: '+',
          value: 10,
          unit: '%',
        },
        gilded: 20,
        polychrome: 35,
      },
    ],
  },
  {
    id: 'radiancy_spell',
    sourceId: 'Radiancy Spell Card',
    name: 'Radiancy',
    category: 'spell',
    index: 3,
    entity: 'radiancy',
    effects: [
      {
        effect: {
          stat: 'Radiancy Spell Effect',
          operator: '+',
          value: 10,
          unit: '%',
        },
        gilded: 20,
        polychrome: 35,
      },
    ],
  },
  {
    id: 'prismism_spell',
    sourceId: 'Prismism Spell Card',
    name: 'Prismism',
    category: 'spell',
    index: 4,
    entity: 'prismism',
    effects: [
      {
        effect: {
          stat: 'Prismism Spell Effect',
          operator: '+',
          value: 10,
          unit: '%',
        },
        gilded: 20,
        polychrome: 35,
      },
    ],
  },
  {
    id: 'veinboyant_spell',
    sourceId: 'Veinboyant Spell Card',
    name: 'Veinboyant',
    category: 'spell',
    index: 5,
    entity: 'veinboyant',
    effects: [
      {
        effect: {
          stat: 'Veinboyant Spell Effect',
          operator: '+',
          value: 10,
          unit: '%',
        },
        gilded: 20,
        polychrome: 35,
      },
    ],
  },
  {
    id: 'diggy_diggy_hole_spell',
    sourceId: 'Diggy Diggy Hole Spell Card',
    name: 'Diggy Diggy Hole',
    category: 'spell',
    index: 6,
    entity: 'diggy_diggy_hole',
    effects: [
      {
        effect: {
          stat: 'Diggy Diggy Hole Spell Effect',
          operator: '+',
          value: 10,
          unit: '%',
        },
        gilded: 20,
        polychrome: 35,
      },
    ],
  },
  {
    id: 'blue_giant_spell',
    sourceId: 'Blue Giant Spell Card',
    name: 'Blue Giant',
    category: 'spell',
    index: 7,
    entity: 'blue_giant',
    effects: [
      {
        effect: {
          stat: 'Blue Giant Spell Effect',
          operator: '+',
          value: 10,
          unit: '%',
        },
        gilded: 20,
        polychrome: 35,
      },
    ],
  },
  {
    id: 'draconic_hoard_spell',
    sourceId: 'Draconic Hoard Spell Card',
    name: 'Draconic Hoard',
    category: 'spell',
    index: 8,
    entity: 'draconic_hoard',
    effects: [
      {
        effect: {
          stat: 'Draconic Hoard Spell Effect',
          operator: '+',
          value: 10,
          unit: '%',
        },
        gilded: 20,
        polychrome: 35,
      },
    ],
  },
  {
    id: 'rainbow_road_spell',
    sourceId: 'Rainbow Road Spell Card',
    name: 'Rainbow Road',
    category: 'spell',
    index: 9,
    entity: 'rainbow_road',
    effects: [
      {
        effect: {
          stat: 'Rainbow Road Spell Effect',
          operator: '+',
          value: 10,
          unit: '%',
        },
        gilded: 20,
        polychrome: 35,
      },
    ],
  },
  {
    id: 'party_fever_spell',
    sourceId: 'Party Fever Spell Card',
    name: 'Party Fever',
    category: 'spell',
    index: 10,
    entity: 'party_fever',
    effects: [
      {
        effect: {
          stat: 'Party Fever Spell Effect',
          operator: '+',
          value: 10,
          unit: '%',
        },
        gilded: 20,
        polychrome: 35,
      },
    ],
  },
  {
    id: 'bomb_s_blessing_spell',
    sourceId: "Bomb's Blessing Spell Card",
    name: "Bomb's Blessing",
    category: 'spell',
    index: 11,
    entity: 'bomb_s_blessing',
    effects: [
      {
        effect: {
          stat: "Bomb's Blessing Spell Effect",
          operator: '+',
          value: 10,
          unit: '%',
        },
        gilded: 20,
        polychrome: 35,
      },
    ],
  },
  {
    id: 'bug_magnet_spell',
    sourceId: 'Bug Magnet Spell Card',
    name: 'Bug Magnet',
    category: 'spell',
    index: 12,
    entity: 'bug_magnet',
    effects: [
      {
        effect: {
          stat: 'Bug Magnet Spell Effect',
          operator: '+',
          value: 10,
          unit: '%',
        },
        gilded: 20,
        polychrome: 35,
      },
    ],
  },
  {
    id: 'white_orb',
    sourceId: 'White Orb Card',
    name: 'White Orb',
    category: 'orb',
    entity: 'white_orb',
    effects: [
      {
        effect: {
          stat: 'White Orb Trade Multiplier',
          operator: '+',
          value: 15,
          unit: '%',
        },
        gilded: 30,
        polychrome: 50,
      },
    ],
  },
  {
    id: 'green_orb',
    sourceId: 'Green Orb Card',
    name: 'Green Orb',
    category: 'orb',
    entity: 'green_orb',
    effects: [
      {
        effect: {
          stat: 'Green Orb Trade Multiplier',
          operator: '+',
          value: 15,
          unit: '%',
        },
        gilded: 30,
        polychrome: 50,
      },
    ],
  },
  {
    id: 'purple_orb',
    sourceId: 'Purple Orb Card',
    name: 'Purple Orb',
    category: 'orb',
    entity: 'purple_orb',
    effects: [
      {
        effect: {
          stat: 'Purple Orb Trade Multiplier',
          operator: '+',
          value: 15,
          unit: '%',
        },
        gilded: 30,
        polychrome: 50,
      },
    ],
  },
  {
    id: 'orange_orb',
    sourceId: 'Orange Orb Card',
    name: 'Orange Orb',
    category: 'orb',
    entity: 'orange_orb',
    effects: [
      {
        effect: {
          stat: 'Orange Orb Trade Multiplier',
          operator: '+',
          value: 15,
          unit: '%',
        },
        gilded: 30,
        polychrome: 50,
      },
    ],
  },
  {
    id: 'red_orb',
    sourceId: 'Red Orb Card',
    name: 'Red Orb',
    category: 'orb',
    entity: 'red_orb',
    effects: [
      {
        effect: {
          stat: 'Red Orb Trade Multiplier',
          operator: '+',
          value: 15,
          unit: '%',
        },
        gilded: 30,
        polychrome: 50,
      },
    ],
  },
  {
    id: 'yellow_orb',
    sourceId: 'Yellow Orb Card',
    name: 'Yellow Orb',
    category: 'orb',
    entity: 'yellow_orb',
    effects: [
      {
        effect: {
          stat: 'Yellow Orb Trade Multiplier',
          operator: '+',
          value: 15,
          unit: '%',
        },
        gilded: 30,
        polychrome: 50,
      },
    ],
  },
];
