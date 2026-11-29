import type { WikiSource } from '../schema/source';
import type { Sticker } from './schema';

// Extracted from the Stickers article (effect and unlock tables).

export const source = {
  page: 'Stickers',
  revid: 31650,
  permalink: 'https://shminer.miraheze.org/w/index.php?oldid=31650',
  fetched: '2026-11-28',
  gameVersion: '2.2.23',
} as const satisfies WikiSource;

/** Each sticker adds `perSticker` to `stat`, up to `max`. */
export const stickers = [
  {
    id: 'gem',
    name: 'Gem',
    stat: '10x Gems from Gifts Chance',
    unit: '%',
    perSticker: 0.5,
    max: 75,
  },
  {
    id: 'freebie',
    name: 'Freebie',
    stat: 'Banked Freebie Cap',
    unit: '',
    perSticker: 1,
    max: 150,
  },
  {
    id: 'lootbug',
    name: 'Lootbug',
    stat: 'Banked Lootbug Cap',
    unit: '',
    perSticker: 1,
    max: 150,
  },
  {
    id: 'relic',
    name: 'Relic',
    stat: '10x Relics from Gifts Chance',
    unit: '%',
    perSticker: 0.5,
    max: 75,
  },
  {
    id: 'skill_bit',
    name: 'Skill Bit',
    stat: '10x Skill Bits from Gifts Chance',
    unit: '%',
    perSticker: 0.5,
    max: 75,
  },
  {
    id: 'fuel',
    name: 'Fuel',
    stat: '10x Fuel from Gifts Chance',
    unit: '%',
    perSticker: 0.5,
    max: 75,
  },
  {
    id: 'cherry',
    name: 'Cherry',
    stat: '10x Cherry Charges from Gifts Chance',
    unit: '%',
    perSticker: 0.5,
    max: 75,
    unlock: {
      mode: 'AND',
      criteria: [
        {
          criteriaMenu: 'Worlds',
          criteriaId: 'World 3 Unlocked',
          operator: '>=',
          criterion: 1,
        },
      ],
    },
  },
  {
    id: 'sushi',
    name: 'Sushi',
    stat: '10x Sushi from Gifts Chance',
    unit: '%',
    perSticker: 0.5,
    max: 75,
    unlock: {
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
  {
    id: 'steak',
    name: 'Steak',
    stat: '10x Steak from Gifts Chance',
    unit: '%',
    perSticker: 0.5,
    max: 75,
    unlock: {
      mode: 'AND',
      criteria: [
        {
          criteriaMenu: 'Ore',
          criteriaId: 'Golden Ore Chance',
          operator: '>=',
          criterion: 3,
        },
      ],
    },
  },
  {
    id: 'candy',
    name: 'Candy',
    stat: '10x Candy from Gifts Chance',
    unit: '%',
    perSticker: 0.5,
    max: 75,
    unlock: {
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
    id: 'frogspawn',
    name: 'Frogspawn',
    stat: '10x Frogspawn from Gifts Chance',
    unit: '%',
    perSticker: 0.5,
    max: 75,
    unlock: {
      mode: 'AND',
      criteria: [
        {
          criteriaMenu: 'Stargazing',
          criteriaId: 'Black Hole',
          operator: '>=',
          criterion: 1,
        },
      ],
    },
  },
  {
    id: 'golden_frog',
    name: 'Golden Frog',
    stat: 'Golden Lootfrog Chance',
    unit: '%',
    perSticker: 0.02,
    max: 3,
    unlock: {
      mode: 'AND',
      criteria: [
        {
          criteriaMenu: 'Stargazing',
          criteriaId: 'Black Hole',
          operator: '>=',
          criterion: 1,
        },
      ],
    },
  },
] satisfies readonly Sticker[];
