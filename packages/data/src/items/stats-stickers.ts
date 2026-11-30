import type { StatListing } from '../schema/stat-listing';
import type { WikiSource } from '../schema/source';

// Extracted from the {{Stat}} source lists on Stats/Stickers-Unlisted (descriptions left out).

export const source = {
  page: 'Stats/Stickers-Unlisted',
  revid: 28486,
  permalink: 'https://shminer.miraheze.org/w/index.php?oldid=28486',
  fetched: '2026-11-28',
  gameVersion: null,
} as const satisfies WikiSource;

export const stickerStatMenus = [
  {
    stat: '10x Relics from Gifts Chance',
    menus: [
      {
        menu: 'Stickers',
        stacking: 'add',
        marker: 'add',
        sources: [{ name: 'Relic Sticker' }],
      },
    ],
  },
  {
    stat: '10x Skill Bits from Gifts Chance',
    menus: [
      {
        menu: 'Stickers',
        stacking: 'add',
        marker: 'add',
        sources: [{ name: 'Skill Bit Sticker' }],
      },
    ],
  },
  {
    stat: '10x Gems from Gifts Chance',
    menus: [
      {
        menu: 'Stickers',
        stacking: 'add',
        marker: 'add',
        sources: [{ name: 'Gem Sticker' }],
      },
    ],
  },
  {
    stat: '10x Fuel from Gifts Chance',
    menus: [
      {
        menu: 'Stickers',
        stacking: 'add',
        marker: 'add',
        sources: [{ name: 'Fuel Sticker' }],
      },
    ],
  },
  {
    stat: '10x Cherry Charges from Gifts Chance',
    menus: [
      {
        menu: 'Stickers',
        stacking: 'add',
        marker: 'add',
        sources: [{ name: 'Cherry Sticker' }],
      },
    ],
  },
  {
    stat: '10x Sushi from Gifts Chance',
    menus: [
      {
        menu: 'Stickers',
        stacking: 'add',
        marker: 'add',
        sources: [{ name: 'Sushi Sticker' }],
      },
    ],
  },
  {
    stat: '10x Steak from Gifts Chance',
    menus: [
      {
        menu: 'Stickers',
        stacking: 'add',
        marker: 'add',
        sources: [{ name: 'Steak Sticker' }],
      },
    ],
  },
  {
    stat: '10x Candy from Gifts Chance',
    menus: [
      {
        menu: 'Stickers',
        stacking: 'add',
        marker: 'add',
        sources: [{ name: 'Candy Sticker' }],
      },
    ],
  },
  {
    stat: '10x Frogspawn from Gifts Chance',
    menus: [
      {
        menu: 'Stickers',
        stacking: 'add',
        marker: 'add',
        sources: [{ name: 'Frogspawn Sticker' }],
      },
    ],
  },
] satisfies readonly StatListing[];
