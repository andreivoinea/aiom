import type { StatListing } from '../schema/stat-listing';
import type { WikiSource } from '../schema/source';

// Extracted from the {{Stat}} source lists on Stats/Lootbugs (descriptions left out).
// Lootbug Spawn Rate Multiplier: the page's Base is the spawn interval (20 game minutes), stored as
// `lootbugConstants.spawnIntervalSeconds`, so the entry has no base.
// Banked Lootbug Cap › Stargazing: the unmarked 8th Black Hole line is `unknown` because the page
// says it multiplies everything. D32 rule (1) also resolves it at integration, since its value
// (Stargazing BH8) is the multiplier 1.20x.

export const source = {
  page: 'Stats/Lootbugs',
  revid: 30615,
  permalink: 'https://shminer.miraheze.org/w/index.php?oldid=30615',
  fetched: '2026-11-28',
  gameVersion: null,
} as const satisfies WikiSource;

export const lootbugStatMenus = [
  {
    stat: 'Lootbug Spawn Rate Multiplier',
    menus: [
      {
        menu: 'Drones',
        stacking: 'multiply',
        sources: [{ name: 'Fueled Bomb Bear Drone' }],
      },
      {
        menu: 'Items',
        stacking: 'multiply',
        sources: [
          {
            name: 'Bread (requires buff from Eros idol)',
            stacking: 'multiply',
          },
          { name: 'Lootbug Lantern' },
        ],
      },
      {
        menu: 'Challenges',
        stacking: 'multiply',
        sources: [{ name: 'Lootbug Spawn Rate' }],
      },
      { menu: 'Cards', stacking: 'multiply', sources: [{ name: 'Duck Card' }] },
      { menu: 'Pets', stacking: 'multiply', sources: [{ name: 'Duck Pet' }] },
      {
        menu: 'Stargazing',
        stacking: 'multiply',
        sources: [{ name: 'Sagittarius Star' }],
      },
      {
        menu: 'Misc',
        stacking: 'multiply',
        sources: [{ name: 'Floors 113-114 with Hookite Ore' }],
      },
    ],
  },
  {
    stat: 'Triple Lootbug Chance',
    menus: [
      { menu: 'Cards', stacking: 'add', sources: [{ name: 'Whale Card' }] },
      { menu: 'Pets', stacking: 'add', sources: [{ name: 'Whale Pet' }] },
      {
        menu: 'Stargazing',
        stacking: 'add',
        sources: [{ name: 'Libra Star' }],
      },
      {
        menu: 'Skins',
        stacking: 'add',
        sources: [{ name: '11th Miner Skin Reward' }],
      },
    ],
  },
  {
    stat: 'Golden Lootbug Chance',
    menus: [
      {
        menu: 'Store',
        stacking: 'multiply',
        sources: [
          { name: 'Golden Lootbug Bundle' },
          { name: 'Tier 5 Founder Perk' },
        ],
      },
      {
        menu: 'Cards',
        stacking: 'multiply',
        sources: [{ name: 'Golden Lootbug Misc Card' }],
      },
      {
        menu: 'Stargazing',
        stacking: 'multiply',
        sources: [{ name: 'Aquarius Star' }],
      },
    ],
  },
  {
    stat: 'Banked Lootbug Cap',
    menus: [
      {
        menu: 'Items',
        stacking: 'add',
        sources: [{ name: 'Lootbug Lantern' }],
      },
      {
        menu: 'Store',
        stacking: 'add',
        sources: [
          { name: 'Three Quarter Bundle' },
          { name: "Banker's Bundle" },
          { name: "Bigger Banker's Bundle" },
          { name: 'Lootbug Bonanza Bundle' },
        ],
      },
      {
        menu: 'Skill-Tree',
        stacking: 'add',
        sources: [
          { name: 'Saving For A Rainy Day', stacking: 'add' },
          { name: "Anyone Up Lootin' They Bugs", stacking: 'add' },
        ],
      },
      { menu: 'Pets', stacking: 'add', sources: [{ name: 'Whale Pet Quest' }] },
      {
        menu: 'Construct',
        stacking: 'add',
        sources: [{ name: 'World 3: Statue of Eastwood' }],
      },
      {
        menu: 'Stargazing',
        stacking: 'add',
        sources: [
          {
            group: [
              { name: 'Ophiuchus', stacking: 'add' },
              { name: 'Super Star Upgrades' },
            ],
          },
          {
            name: '8th Black Hole bonus (Multiplies everything)',
            stacking: 'unknown',
          },
        ],
      },
      {
        menu: 'Archaeology',
        stacking: 'add',
        sources: [{ name: 'Theseus Idol' }],
      },
      {
        menu: 'Fishing',
        stacking: 'add',
        sources: [{ name: 'Storm Serpent First Tribute' }],
      },
      {
        menu: 'Arcanist',
        stacking: 'add',
        sources: [
          { name: "Bug Magnet spell's Passive effect" },
          { name: 'Exchange Upgrade' },
        ],
      },
      {
        menu: 'Floors',
        stacking: 'add',
        sources: [{ name: '21st World Quest Reward' }],
      },
      {
        menu: 'Skins',
        stacking: 'multiply',
        sources: [{ name: '21st Miner Skin Reward' }],
      },
      {
        menu: 'Stickers',
        stacking: 'add',
        sources: [{ name: 'Banked Lootbug Sticker' }],
      },
    ],
  },
  {
    stat: 'Lootbug Gem Cost Reduction',
    menus: [
      {
        menu: 'Skill-Tree',
        stacking: 'add',
        sources: [{ name: 'Saving For A Rainy Day' }],
      },
      { menu: 'Pets', stacking: 'add', sources: [{ name: 'Whale Pet Skin' }] },
      {
        menu: 'Skins',
        stacking: 'add',
        sources: [{ name: '6th Miner Skin Reward' }],
      },
    ],
  },
  {
    stat: 'Lootbug Loot Multiplier',
    menus: [
      {
        menu: 'Drones',
        stacking: 'multiply',
        sources: [{ name: 'Coal Upgrade' }],
      },
      {
        menu: 'Skill-Tree',
        stacking: 'multiply',
        sources: [
          { name: "Anyone Up Lootin' They Bugs Skill", stacking: 'add' },
        ],
      },
      {
        menu: 'Store',
        stacking: 'multiply',
        sources: [{ name: 'Lootbug Bonanza Bundle' }],
      },
      {
        menu: 'Cards',
        stacking: 'multiply',
        sources: [{ name: 'Lootbug Misc Card' }],
      },
      {
        menu: 'Stargazing',
        stacking: 'multiply',
        sources: [{ name: 'Super Star Upgrade' }],
      },
      {
        menu: 'Archaeology',
        stacking: 'multiply',
        sources: [{ name: 'Theseus Idol' }],
      },
      {
        menu: 'Fishing',
        stacking: 'multiply',
        sources: [{ name: 'Storm Serpent Second Tribute' }],
      },
      {
        menu: 'Upgrades',
        stacking: 'multiply',
        sources: [{ name: 'Frostbite Bar Upgrade' }],
      },
      {
        menu: 'Obelisk',
        stacking: 'multiply',
        sources: [{ name: '26th Obelisk Reward' }],
      },
    ],
  },
  {
    stat: 'Lanterns Used',
    menus: [
      {
        menu: 'Items',
        stacking: 'multiply',
        sources: [{ name: 'Lootbug Lantern' }],
      },
    ],
  },
] satisfies readonly StatListing[];
