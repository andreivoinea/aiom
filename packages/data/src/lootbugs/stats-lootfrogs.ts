import type { StatListing } from '../schema/stat-listing';
import type { WikiSource } from '../schema/source';

// Extracted from the {{Stat}} source lists on Stats/Lootfrogs (descriptions left out).

export const source = {
  page: 'Stats/Lootfrogs',
  revid: 29810,
  permalink: 'https://shminer.miraheze.org/w/index.php?oldid=29810',
  fetched: '2026-11-28',
  gameVersion: null,
} as const satisfies WikiSource;

export const lootfrogStatMenus = [
  {
    stat: 'Lootfrogs Caught',
    menus: [
      {
        menu: 'Lootfrogs',
        stacking: 'multiply',
        sources: [{ name: 'Catch Lootfrogs' }],
      },
    ],
  },
  {
    stat: 'Golden Lootfrogs Caught',
    menus: [
      {
        menu: 'Lootfrogs',
        stacking: 'multiply',
        sources: [{ name: 'Catch Golden Lootfrogs' }],
      },
    ],
  },
  {
    stat: 'Lootfrog Capacity',
    base: { value: 5, unit: '' },
    menus: [
      {
        menu: 'Store',
        stacking: 'add',
        marker: 'add',
        sources: [{ name: 'Frog Frenzy Bundle' }],
      },
      {
        menu: 'Skill-Tree',
        stacking: 'add',
        marker: 'add',
        sources: [{ name: 'Frog Frenzy Skill' }],
      },
      {
        menu: 'Cards',
        stacking: 'add',
        marker: 'add',
        sources: [{ name: 'Lootfrog Misc Card' }],
      },
    ],
  },
  {
    stat: 'Lootfrog Loot Multiplier',
    menus: [
      {
        menu: 'Store',
        stacking: 'multiply',
        sources: [{ name: 'Frog Frenzy Bundle' }],
      },
      {
        menu: 'Workshop',
        stacking: 'multiply',
        sources: [{ name: 'World 4: Lootfrog Loot Multi' }],
      },
      {
        menu: 'Cards',
        stacking: 'multiply',
        sources: [
          { name: 'Infernal Butterfly Pet Card' },
          { name: 'Infernal Frogger Drone Card' },
        ],
      },
      {
        menu: 'Upgrades',
        stacking: 'multiply',
        sources: [{ name: 'Mateyum Bar Upgrade' }],
      },
    ],
  },
  {
    stat: 'Gems from Lootfrogs',
    menus: [
      {
        menu: 'Drones',
        stacking: 'multiply',
        sources: [{ name: 'Coal Upgrade' }],
      },
    ],
  },
  {
    stat: 'Golden Lootfrog Chance',
    menus: [
      {
        menu: 'Challenges',
        stacking: 'add',
        marker: 'add',
        sources: [{ name: 'Golden Frog Chance' }],
      },
      {
        menu: 'Cards',
        stacking: 'add',
        marker: 'add',
        sources: [{ name: 'Golden Lootfrog Misc Card' }],
      },
      {
        menu: 'Construct',
        stacking: 'add',
        marker: 'add',
        sources: [{ name: 'World 4: Statue of Antagonism' }],
      },
      {
        menu: 'Stargazing',
        stacking: 'add',
        marker: 'add',
        sources: [{ name: '6th Black Hole bonus' }],
      },
      {
        menu: 'Fishing',
        stacking: 'add',
        marker: 'add',
        sources: [{ name: 'Melting Gibbous Second Tribute' }],
      },
      {
        menu: 'Floors',
        stacking: 'add',
        marker: 'add',
        sources: [
          { name: '3rd World Quest Reward' },
          { name: '26th World Quest Reward' },
        ],
      },
      {
        menu: 'Stickers',
        stacking: 'add',
        marker: 'add',
        sources: [{ name: 'Gold Frog Chance Sticker' }],
      },
    ],
  },
  {
    stat: 'Golden Lootfrog Multiplier',
    base: { value: 2, unit: 'x' },
    menus: [
      {
        menu: 'Lootfrogs',
        stacking: 'multiply',
        sources: [
          { name: 'Golden Lootfrogs Caught (Requires the Pond Yield Skill)' },
        ],
      },
      {
        menu: 'Construct',
        stacking: 'multiply',
        sources: [{ name: 'World 4: Statue of Antagonism' }],
      },
    ],
  },
  {
    stat: 'Lootfrog Triple Spawn Chance',
    menus: [
      {
        menu: 'Store',
        stacking: 'add',
        marker: 'add',
        sources: [{ name: 'Frog Frenzy Bundle' }],
      },
      {
        menu: 'Skill-Tree',
        stacking: 'add',
        marker: 'add',
        sources: [{ name: 'Frog Frenzy Skill' }],
      },
      {
        menu: 'Pets',
        stacking: 'add',
        marker: 'add',
        sources: [{ name: 'Butterfly Pet' }],
      },
      {
        menu: 'Contracts',
        stacking: 'add',
        marker: 'add',
        sources: [{ name: 'World 4: Lootfrog Triple Spawn Chance' }],
      },
    ],
  },
  {
    stat: 'Lootfrog 10x Spawn Chance',
    menus: [
      {
        menu: 'Drones',
        stacking: 'add',
        marker: 'add',
        sources: [{ name: 'Coal Upgrade' }],
      },
      {
        menu: 'Floors',
        stacking: 'add',
        marker: 'add',
        sources: [{ name: '11th World Quest Reward' }],
      },
    ],
  },
  {
    stat: 'Big Lootfrog Chance',
    menus: [
      {
        menu: 'Challenges',
        stacking: 'add',
        marker: 'add',
        sources: [{ name: 'Big Lootfrog Chance' }],
      },
      {
        menu: 'Pets',
        stacking: 'add',
        marker: 'add',
        sources: [{ name: 'Butterfly Pet Quest' }],
      },
      {
        menu: 'Archaeology',
        stacking: 'add',
        marker: 'add',
        sources: [{ name: 'Sisyphus Idol' }],
      },
      {
        menu: 'Upgrades',
        stacking: 'add',
        marker: 'add',
        sources: [{ name: 'Crystal-Rose Bar upgrade' }],
      },
    ],
  },
  {
    stat: 'Big Lootfrog Multi',
    base: { value: 5, unit: 'x' },
    menus: [
      {
        menu: 'Cards',
        stacking: 'multiply',
        sources: [{ name: 'Big Lootfrog Misc Card' }],
      },
      {
        menu: 'Archaeology',
        stacking: 'multiply',
        sources: [{ name: 'Sisyphus Idol' }],
      },
      {
        menu: 'Floors',
        stacking: 'multiply',
        sources: [{ name: '18th World Quest Reward' }],
      },
    ],
  },
  {
    stat: 'Massive Lootfrog Chance',
    menus: [
      {
        menu: 'Skill-Tree',
        stacking: 'multiply',
        sources: [{ name: 'Fronks Skill' }],
      },
      {
        menu: 'Cards',
        stacking: 'multiply',
        sources: [{ name: 'Massive Lootfrog Misc Card' }],
      },
    ],
  },
  { stat: 'Massive Lootfrog Multi', base: { value: 3, unit: 'x' }, menus: [] },
] satisfies readonly StatListing[];
