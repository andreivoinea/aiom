import type { StatListing } from '../schema/stat-listing';
import type { WikiSource } from '../schema/source';

// Extracted from the {{Stat}} source lists on Stats/Chests (descriptions left out).
// Banked Freebie Cap › Skins: the page says the 21st Miner Skin Reward multiplies all Freebie Cap,
// so it is marked `everything`: its +10% (Skins) applies to the whole stat after the menus
// combine, per D32's stat-level rule in `schema/stat-listing.ts`, not to the Skins menu alone.

export const source = {
  page: 'Stats/Chests',
  revid: 30618,
  permalink: 'https://shminer.miraheze.org/w/index.php?oldid=30618',
  fetched: '2026-11-28',
  gameVersion: null,
} as const satisfies WikiSource;

/** Items Contained In Chests' base: "1 item per chest (Up to 18 with Gem Upgrades)". */
export const itemsBaseSource = {
  page: 'Chests',
  revid: 39209,
  permalink: 'https://shminer.miraheze.org/w/index.php?oldid=39209',
  fetched: '2026-12-30',
  gameVersion: '2.2.64',
} as const satisfies WikiSource;

export const chestStatMenus = [
  {
    stat: 'Chance For 2x Chests',
    menus: [
      {
        menu: 'Relics',
        stacking: 'multiply',
        sources: [{ name: 'Epic Multi Chest Chance Relic' }],
      },
    ],
  },
  {
    stat: 'Chest Meter Gain Multiplier',
    menus: [
      {
        menu: 'Store',
        stacking: 'multiply',
        sources: [{ name: 'Chest Meter Fill Rate Gem Upgrade' }],
      },
      {
        menu: 'Skill-Tree',
        stacking: 'multiply',
        sources: [{ name: 'Have You Tried Getting Luckier? Skill' }],
      },
      {
        menu: 'Upgrades',
        stacking: 'multiply',
        sources: [{ name: 'Enemite Bar Upgrade' }],
      },
    ],
  },
  {
    stat: 'Items Contained In Chests',
    // Stats/Chests lists no base; Chests (`itemsBaseSource`) gives 1.
    base: { value: 1, unit: '' },
    menus: [
      {
        menu: 'Store',
        stacking: 'add',
        marker: 'add',
        sources: [{ name: 'Items Contained In Chests Gem Upgrade' }],
      },
    ],
  },
  {
    stat: 'Bonus Gems From Freebie Pack',
    base: { value: 5, unit: '' },
    menus: [
      {
        menu: 'Store',
        stacking: 'add',
        marker: 'add',
        sources: [
          { name: 'Half Way Bundle', stacking: 'add' },
          { name: "Banker's Bundle", stacking: 'add' },
          { name: 'Chief Executive Bundle', stacking: 'add' },
          { name: 'Capitalist Bundle', stacking: 'add' },
          { name: "Bigger Banker's Bundle", stacking: 'add' },
          { name: 'Archaeology Bundle', stacking: 'add' },
          { name: 'Baller Skin Bundle', stacking: 'add' },
          { name: 'Tier 8 Founder Perk' },
        ],
      },
      {
        menu: 'Skill-Tree',
        stacking: 'add',
        marker: 'add',
        sources: [{ name: 'Gems & Chests Skill' }],
      },
      {
        menu: 'Challenges',
        stacking: 'add',
        marker: 'add',
        sources: [{ name: 'Gems From Freebie Pack' }],
      },
      {
        menu: 'Cards',
        stacking: 'add',
        marker: 'add',
        sources: [
          { name: 'Freebie Misc Card' },
          { name: 'Melting Gibbous Legendary Fish Card' },
        ],
      },
      {
        menu: 'Construct',
        stacking: 'add',
        marker: 'add',
        sources: [
          { name: 'World 1: Statue of Friendship', stacking: 'add' },
          { name: 'World 4: Statue of Fallacy' },
        ],
      },
      {
        menu: 'Arcanist',
        stacking: 'add',
        marker: 'add',
        sources: [{ name: "Draconic Hoard spell's Passive effect" }],
      },
      {
        menu: 'Obelisk',
        stacking: 'add',
        marker: 'add',
        sources: [{ name: '48th Obelisk Reward' }],
      },
    ],
  },
  {
    stat: 'Chance For Freebie Jackpot',
    menus: [
      {
        menu: 'Store',
        stacking: 'add',
        marker: 'add',
        sources: [{ name: 'Investment Package' }, { name: "Banker's Bundle" }],
      },
      {
        menu: 'Construct',
        stacking: 'add',
        marker: 'add',
        sources: [{ name: 'World 1: Statue of Artistry' }],
      },
      {
        menu: 'Fishing',
        stacking: 'add',
        marker: 'add',
        sources: [{ name: 'Tier 2 Notice: Freebie Jackpot Chance' }],
      },
    ],
  },
  {
    stat: 'Instant Refresh Chance',
    menus: [
      {
        menu: 'Store',
        stacking: 'add',
        marker: 'add',
        sources: [{ name: "Bigger Banker's Bundle" }],
      },
      {
        menu: 'Skill-Tree',
        stacking: 'add',
        marker: 'add',
        sources: [{ name: "Free? That's A Great Price! Skill" }],
      },
      {
        menu: 'Construct',
        stacking: 'add',
        marker: 'add',
        sources: [{ name: 'World 1: Platinized Statue of Artistry' }],
      },
    ],
  },
  {
    stat: 'Banked Freebie Cap',
    base: { value: 2, unit: '' },
    menus: [
      {
        menu: 'Store',
        stacking: 'add',
        marker: 'add',
        sources: [
          { name: 'Gem Upgrade', stacking: 'add' },
          { name: 'Tier 6 Founder Perk', stacking: 'add' },
          { name: 'Insider Trading Bundle', stacking: 'add' },
          { name: "Banker's Bundle", stacking: 'add' },
          { name: "Bigger Banker's Bundle", stacking: 'add' },
          { name: 'Three Quarter Bundle', stacking: 'multiply' },
          { name: 'Chief Executive Bundle', stacking: 'multiply' },
        ],
      },
      {
        menu: 'Skill-Tree',
        stacking: 'add',
        marker: 'add',
        sources: [
          { name: 'Chronokeeper Skill' },
          { name: 'Saving For A Rainy Day Skill' },
        ],
      },
      {
        menu: 'Challenges',
        stacking: 'add',
        marker: 'add',
        sources: [{ name: 'Banked Freebie Cap' }],
      },
      {
        menu: 'Cards',
        stacking: 'add',
        marker: 'add',
        sources: [{ name: 'Glimmering Geoduck Legendary Fish Card' }],
      },
      {
        menu: 'Pets',
        stacking: 'add',
        marker: 'add',
        sources: [{ name: 'Happy-Bot Pet Quest' }],
      },
      {
        menu: 'Construct',
        stacking: 'add',
        marker: 'add',
        sources: [
          { name: 'World 1: Statue of Appetite' },
          { name: 'World 3: Statue of Eastwood' },
        ],
      },
      {
        menu: 'Stargazing',
        stacking: 'add',
        marker: 'add',
        sources: [{ name: 'Ophiuchus Star' }, { name: 'Super Star Upgrade' }],
      },
      {
        menu: 'Arcanist',
        stacking: 'add',
        marker: 'add',
        sources: [{ name: 'Freebie Banked Cap Exchange Upgrade' }],
      },
      {
        menu: 'Skins',
        stacking: 'add',
        marker: 'add',
        sources: [
          { name: '14th Miner Skin Reward' },
          {
            name: '21st Miner Skin Reward (Multiplies ALL Freebie Cap)',
            everything: true,
          },
        ],
      },
      {
        menu: 'Stickers',
        stacking: 'add',
        marker: 'add',
        sources: [{ name: 'Freebie Sticker' }],
      },
    ],
  },
  {
    stat: 'Freebie Cooldown',
    base: { value: 10 },
    menus: [
      {
        menu: 'Store',
        stacking: 'add',
        marker: 'add',
        sources: [{ name: 'Founders Bundle' }],
      },
      {
        menu: 'Skill-Tree',
        stacking: 'add',
        marker: 'add',
        sources: [
          { name: "Free? That's A Great Price! Skill", stacking: 'unknown' },
          { name: 'Just Wait Faster Skill' },
        ],
      },
      {
        menu: 'Cards',
        stacking: 'multiply',
        sources: [{ name: 'Store Misc Card' }],
      },
      {
        menu: 'Construct',
        stacking: 'add',
        marker: 'add',
        sources: [{ name: 'World 3: Statue of Eastwood' }],
      },
      {
        menu: 'Upgrades',
        stacking: 'add',
        marker: 'add',
        sources: [{ name: 'MVPD-1988 Bar Upgrade' }],
      },
      {
        menu: 'Misc',
        stacking: 'multiply',
        sources: [
          { name: 'Floors 109-112 with Anchorium Ore' },
          { name: 'Floors 131-132 with Neopolium Ore' },
        ],
      },
    ],
  },
  {
    stat: 'Stonks Chance',
    menus: [
      {
        menu: 'Store',
        stacking: 'add',
        marker: 'add',
        sources: [{ name: 'Tier 13 Founder Perk' }],
      },
      {
        menu: 'Skill-Tree',
        stacking: 'add',
        marker: 'add',
        sources: [{ name: 'Stonks Skill' }],
      },
      {
        menu: 'Cards',
        stacking: 'add',
        marker: 'add',
        sources: [{ name: 'Infernal Happy-Bot Pet Card' }],
      },
      {
        menu: 'Construct',
        stacking: 'add',
        marker: 'add',
        sources: [{ name: 'World 4: Statue of Combat' }],
      },
    ],
  },
  {
    stat: 'Stonks Freebie Multiplier',
    base: { value: 1, unit: 'x' },
    factoredIn: ['All Stonks Multi'],
    menus: [
      {
        menu: 'Store',
        stacking: 'multiply',
        sources: [{ name: 'Insider Trading Bundle' }],
      },
      {
        menu: 'Cards',
        stacking: 'multiply',
        sources: [{ name: 'Stonks Misc Card' }],
      },
      {
        menu: 'Stargazing',
        stacking: 'multiply',
        sources: [{ name: 'Eridanus Star' }],
      },
      {
        menu: 'Obelisk',
        stacking: 'multiply',
        sources: [{ name: '75th Obelisk Reward' }],
      },
      {
        menu: 'Skins',
        stacking: 'multiply',
        sources: [{ name: '20th Miner Skin Reward' }],
      },
    ],
  },
  {
    stat: 'Super Stonks Chance',
    menus: [
      {
        menu: 'Store',
        stacking: 'add',
        marker: 'add',
        sources: [{ name: 'Chief Executive Bundle' }],
      },
      {
        menu: 'Challenges',
        stacking: 'add',
        marker: 'add',
        sources: [{ name: 'Super Stonks Chance' }],
      },
      {
        menu: 'Cards',
        stacking: 'add',
        marker: 'add',
        sources: [
          { name: 'Super Stonks Misc Card' },
          { name: 'Blackened Basker Legendary Fish Card' },
        ],
      },
      {
        menu: 'Stargazing',
        stacking: 'add',
        marker: 'add',
        sources: [
          { name: 'Eridanus Star', stacking: 'add' },
          { name: '3rd Black Hole Bonus' },
        ],
      },
      {
        menu: 'Upgrades',
        stacking: 'add',
        marker: 'add',
        sources: [{ name: 'Hookite Bar Upgrade' }],
      },
    ],
  },
  {
    stat: 'Super Stonks Multiplier',
    base: { value: 2, unit: 'x' },
    factoredIn: ['All Stonks Multi'],
    menus: [
      {
        menu: 'Store',
        stacking: 'multiply',
        sources: [{ name: 'Chief Executive Bundle' }],
      },
      {
        menu: 'Cards',
        stacking: 'multiply',
        sources: [
          { name: 'Infernal Whale Pet Card' },
          { name: 'Storm Serpent Legendary Fish Card' },
        ],
      },
      {
        menu: 'Archaeology',
        stacking: 'multiply',
        sources: [{ name: 'Charon Idol' }],
      },
    ],
  },
  {
    stat: 'Ultra Stonks Chance',
    menus: [
      {
        menu: 'Cards',
        stacking: 'add',
        marker: 'add',
        sources: [{ name: 'Ultra Stonks Misc Card' }],
      },
      {
        menu: 'Construct',
        stacking: 'add',
        marker: 'add',
        sources: [{ name: 'World 4: Statue of Combat' }],
      },
      {
        menu: 'Stargazing',
        stacking: 'add',
        marker: 'add',
        sources: [{ name: '17th Black Hole Bonus' }],
      },
      {
        menu: 'Archaeology',
        stacking: 'add',
        marker: 'add',
        sources: [{ name: 'Charon Idol' }, { name: 'Sisyphus Idol' }],
      },
      {
        menu: 'Upgrades',
        stacking: 'add',
        marker: 'add',
        sources: [{ name: 'Mintium Bar Upgrade' }],
      },
    ],
  },
  {
    stat: 'Ultra Stonks Multiplier',
    base: { value: 25, unit: 'x' },
    factoredIn: ['All Stonks Multi'],
    menus: [],
  },
  {
    stat: 'All Stonks Multi',
    menus: [
      {
        menu: 'Challenges',
        stacking: 'multiply',
        sources: [{ name: 'All Stonks Multiplier' }],
      },
      {
        menu: 'Construct',
        stacking: 'multiply',
        sources: [{ name: 'World 4: Statue of Combat' }],
      },
    ],
  },
] satisfies readonly StatListing[];
