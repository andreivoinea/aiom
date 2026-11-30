import type { StatListing } from '../schema/stat-listing';
import type { WikiSource } from '../schema/source';

// Extracted from the {{Stat}} source lists on Stats/Drones (descriptions left out).

export const source = {
  page: 'Stats/Drones',
  revid: 31215,
  permalink: 'https://shminer.miraheze.org/w/index.php?oldid=31215',
  fetched: '2026-11-28',
  gameVersion: null,
} as const satisfies WikiSource;

export const droneStatMenus = [
  {
    stat: 'Number Of Drones',
    menus: [
      {
        menu: 'Drones',
        stacking: 'add',
        marker: 'add',
        sources: [{ name: 'Drone Upgrade' }],
      },
      {
        menu: 'Store',
        stacking: 'add',
        marker: 'add',
        sources: [{ name: 'Gem Unlock or the Permanent Drone Bundle' }],
      },
      {
        menu: 'Skill-Tree',
        stacking: 'add',
        marker: 'add',
        sources: [{ name: "Three's A Crowd Skill" }],
      },
      {
        menu: 'Fishing',
        stacking: 'add',
        marker: 'add',
        sources: [
          { name: 'Cthulhu Second Tribute', stacking: 'add' },
          { name: 'Blackened Basker Second Tribute' },
        ],
      },
    ],
  },
  {
    stat: 'Drone Damage',
    menus: [
      {
        menu: 'Drones',
        stacking: 'multiply',
        sources: [{ name: 'Drone Upgrade' }],
      },
    ],
  },
  {
    stat: 'Drone Radius',
    menus: [
      {
        menu: 'Drones',
        stacking: 'multiply',
        sources: [{ name: 'Drone Upgrade' }],
      },
      {
        menu: 'Items',
        stacking: 'multiply',
        sources: [{ name: 'Drone Juice Item' }],
      },
    ],
  },
  {
    stat: 'Drone Movespeed',
    menus: [
      {
        menu: 'Drones',
        stacking: 'multiply',
        sources: [{ name: 'Drone Upgrade' }],
      },
      {
        menu: 'Items',
        stacking: 'multiply',
        sources: [{ name: 'Drone Juice Item' }],
      },
    ],
  },
  {
    stat: 'Drone Attack Speed',
    base: { value: 1.25 },
    menus: [
      {
        menu: 'Drones',
        stacking: 'multiply',
        sources: [{ name: 'Drone Upgrade' }],
      },
    ],
  },
  {
    stat: 'Drone Triple Damage',
    menus: [
      {
        menu: 'Drones',
        stacking: 'multiply',
        sources: [{ name: 'Drone Upgrade' }],
      },
    ],
  },
  {
    stat: 'Drone Rapid Fire Chance',
    menus: [
      {
        menu: 'Drones',
        stacking: 'multiply',
        sources: [{ name: 'Drone Upgrade' }],
      },
    ],
  },
  {
    stat: 'Drone Suit Upgrade Cap',
    base: { value: 5, unit: '' },
    menus: [
      {
        menu: 'Drones',
        stacking: 'add',
        marker: 'add',
        sources: [{ name: 'Coal Upgrade' }],
      },
      {
        menu: 'Skill-Tree',
        stacking: 'add',
        marker: 'add',
        sources: [{ name: 'Mechanical Evolution Skill' }],
      },
    ],
  },
  {
    stat: 'Coal Generation Time',
    base: { value: 90 },
    menus: [
      {
        menu: 'Drones',
        stacking: 'add',
        marker: 'add',
        sources: [
          { name: 'Coal Upgrade', stacking: 'add' },
          { name: 'Elixir Drone Buff' },
        ],
      },
      {
        menu: 'Skill-Tree',
        stacking: 'add',
        marker: 'add',
        sources: [{ name: 'Gasoline Guzzler Skill' }],
      },
    ],
  },
  {
    stat: 'Drone Fuel Duration Multiplier',
    menus: [
      {
        menu: 'Drones',
        stacking: 'multiply',
        sources: [{ name: 'Coal Upgrade' }],
      },
      {
        menu: 'Relics',
        stacking: 'multiply',
        sources: [{ name: 'Rare Drone Fuel Duration Relic' }],
      },
      {
        menu: 'Store',
        stacking: 'multiply',
        sources: [
          { name: 'Drone Catalyst Bundle', stacking: 'multiply' },
          { name: 'Void Overdrive Bundle', stacking: 'multiply' },
        ],
      },
      {
        menu: 'Skill-Tree',
        stacking: 'multiply',
        sources: [{ name: 'Gasoline Guzzler Skill' }],
      },
      {
        menu: 'Cards',
        stacking: 'multiply',
        sources: [{ name: 'Fuel Misc Card' }],
      },
      {
        menu: 'Pets',
        stacking: 'multiply',
        sources: [{ name: 'Axolotl Pet Skin' }],
      },
      {
        menu: 'Construct',
        stacking: 'multiply',
        sources: [{ name: 'World 1: Platinized Statue of Appetite' }],
      },
      {
        menu: 'Upgrades',
        stacking: 'multiply',
        sources: [{ name: 'Genevium Bar Upgrade' }],
      },
      {
        menu: 'Misc',
        stacking: 'multiply',
        sources: [{ name: 'Floors 115-118 with Djinnium Ore' }],
      },
    ],
  },
  {
    stat: 'Coal Capacity Multiplier',
    menus: [
      {
        menu: 'Drones',
        stacking: 'multiply',
        sources: [{ name: 'Coal Upgrade' }],
      },
      {
        menu: 'Skill-Tree',
        stacking: 'multiply',
        sources: [{ name: 'Gasoline Guzzler Skill' }],
      },
      {
        menu: 'Cards',
        stacking: 'multiply',
        sources: [
          { name: 'Infernal Midas Drone Card' },
          { name: 'Vydn Misc Card' },
        ],
      },
      {
        menu: 'Archaeology',
        stacking: 'multiply',
        sources: [{ name: 'Talos Idol' }],
      },
    ],
  },
  {
    stat: 'Fuel Save Chance',
    menus: [
      {
        menu: 'Drones',
        stacking: 'add',
        marker: 'add',
        sources: [{ name: 'Coal Upgrade' }],
      },
      {
        menu: 'Upgrades',
        stacking: 'add',
        marker: 'add',
        sources: [{ name: 'Infernite Bar Upgrade' }],
      },
    ],
  },
  {
    stat: 'Drone Exp Gain Multiplier',
    menus: [
      {
        menu: 'Drones',
        stacking: 'multiply',
        sources: [{ name: 'Coal Upgrade' }],
      },
      {
        menu: 'Store',
        stacking: 'multiply',
        sources: [{ name: 'Drone Catalyst Bundle' }],
      },
      {
        menu: 'Cards',
        stacking: 'multiply',
        sources: [{ name: 'Blue Cow Misc Card' }],
      },
      {
        menu: 'Pets',
        stacking: 'multiply',
        sources: [{ name: 'Totem Pet Quest Skin' }],
      },
      {
        menu: 'Stargazing',
        stacking: 'multiply',
        sources: [{ name: '24th Black Hole Bonus' }],
      },
      {
        menu: 'Archaeology',
        stacking: 'multiply',
        sources: [{ name: 'Talos Idol' }],
      },
      {
        menu: 'Arcanist',
        stacking: 'multiply',
        sources: [{ name: "Runic Surge spell's Active effect" }],
      },
      {
        menu: 'Skins',
        stacking: 'multiply',
        sources: [
          { name: '29th Obelisk Reward' },
          { name: '16th Miner Skin Reward' },
        ],
      },
    ],
  },
  {
    stat: 'Void Portal Chance',
    menus: [
      {
        menu: 'Drones',
        stacking: 'add',
        marker: 'add',
        sources: [{ name: 'Void Drone' }, { name: 'Void Drone Suit Upgrade' }],
      },
      {
        menu: 'Skill-Tree',
        stacking: 'add',
        marker: 'add',
        sources: [{ name: 'Portal Schmortal Skill' }],
      },
      {
        menu: 'Stargazing',
        stacking: 'add',
        marker: 'add',
        sources: [{ name: '25th Black Hole Bonus' }],
      },
      {
        menu: 'Archaeology',
        stacking: 'add',
        marker: 'add',
        sources: [{ name: 'Themis Idol' }],
      },
      {
        menu: 'Arcanist',
        stacking: 'add',
        marker: 'add',
        sources: [{ name: "Rainbow Rift spell's Passive effect" }],
      },
      {
        menu: 'Upgrades',
        stacking: 'add',
        marker: 'add',
        sources: [{ name: 'Slipperite Bar Upgrade' }],
      },
      {
        menu: 'Misc',
        stacking: 'multiply',
        sources: [
          { name: 'Floors 103-106 with Hattium Ore' },
          { name: 'Floors 129-132 with Mintium Ore' },
        ],
      },
    ],
  },
  {
    stat: 'Void Portal Base Multiplier',
    menus: [
      {
        menu: 'Drones',
        stacking: 'multiply',
        sources: [{ name: 'Coal Upgrade' }],
      },
      {
        menu: 'Store',
        stacking: 'multiply',
        sources: [{ name: 'Void Overdrive Bundle' }],
      },
      {
        menu: 'Skill-Tree',
        stacking: 'multiply',
        sources: [{ name: 'Call Of The Void' }],
      },
      {
        menu: 'Cards',
        stacking: 'multiply',
        sources: [
          { name: 'Void Misc Card' },
          { name: 'Infernal Void Drone Card' },
        ],
      },
      {
        menu: 'Obelisk',
        stacking: 'multiply',
        sources: [{ name: '61st Obelisk Reward' }],
      },
    ],
  },
  {
    stat: 'Golden Void Portal Chance',
    menus: [
      {
        menu: 'Store',
        stacking: 'add',
        marker: 'add',
        sources: [
          { name: 'Omniportal Bundle' },
          { name: 'Void Overdrive Bundle' },
        ],
      },
      {
        menu: 'Workshop',
        stacking: 'add',
        marker: 'add',
        sources: [{ name: 'World 4: Golden Void Portal Chance' }],
      },
      {
        menu: 'Skill-Tree',
        stacking: 'add',
        marker: 'add',
        sources: [{ name: 'I Buried It Here (55.251920, -6.483423)' }],
      },
      {
        menu: 'Challenges',
        stacking: 'add',
        marker: 'add',
        sources: [{ name: 'Golden Void Portal Chance' }],
      },
      {
        menu: 'Pets',
        stacking: 'add',
        marker: 'add',
        sources: [{ name: 'Nagini Pet Quest' }],
      },
      {
        menu: 'Stargazing',
        stacking: 'add',
        marker: 'add',
        sources: [{ name: 'Corvus' }],
      },
      {
        menu: 'Fishing',
        stacking: 'add',
        marker: 'add',
        sources: [{ name: "Dune's Eelworm First Tribute" }],
      },
      {
        menu: 'Arcanist',
        stacking: 'add',
        marker: 'add',
        sources: [{ name: 'Exchange Upgrade' }],
      },
      {
        menu: 'Upgrades',
        stacking: 'add',
        marker: 'add',
        sources: [{ name: 'Djinnium Bar Upgrade' }],
      },
      {
        menu: 'Contracts',
        stacking: 'add',
        marker: 'add',
        sources: [{ name: 'World 4: Golden Void Portal Chance' }],
      },
    ],
  },
  {
    stat: 'Golden Void Portal Multi',
    base: { value: 5, unit: 'x' },
    menus: [
      {
        menu: 'Store',
        stacking: 'multiply',
        sources: [{ name: 'Void Overdrive Bundle' }],
      },
      {
        menu: 'Cards',
        stacking: 'multiply',
        sources: [
          { name: 'Golden Void Misc Card' },
          { name: "Dune's Eelworm Card" },
        ],
      },
      {
        menu: 'Pets',
        stacking: 'multiply',
        sources: [{ name: 'Nagini Pet Quest' }],
      },
      {
        menu: 'Archaeology',
        stacking: 'multiply',
        sources: [{ name: 'Themis Idol' }],
      },
      {
        menu: 'Fishing',
        stacking: 'multiply',
        sources: [{ name: "Dune's Eelworm Second Tribute" }],
      },
    ],
  },
  {
    stat: 'Rainbow Void Portal Chance',
    menus: [
      {
        menu: 'Relics',
        stacking: 'add',
        marker: 'add',
        sources: [{ name: 'Divine Rainbow Portal Chance Relic' }],
      },
      {
        menu: 'Store',
        stacking: 'add',
        marker: 'add',
        sources: [{ name: 'Omniportal Bundle' }],
      },
      {
        menu: 'Pets',
        stacking: 'add',
        marker: 'add',
        sources: [{ name: 'Butterfly Pet' }],
      },
      {
        menu: 'Construct',
        stacking: 'add',
        marker: 'add',
        sources: [
          { name: 'World 4: Statue of Semblance Per World 4 Statue owned' },
        ],
      },
      {
        menu: 'Stargazing',
        stacking: 'add',
        marker: 'add',
        sources: [{ name: '11th Black Hole Bonus' }],
      },
      {
        menu: 'Archaeology',
        stacking: 'add',
        marker: 'add',
        sources: [{ name: 'Cronus Idol' }],
      },
      {
        menu: 'Fishing',
        stacking: 'add',
        marker: 'add',
        sources: [{ name: 'Melting Gibbous First Tribute' }],
      },
      {
        menu: 'Arcanist',
        stacking: 'add',
        marker: 'add',
        sources: [{ name: 'Exchange Upgrade' }],
      },
      {
        menu: 'Floors',
        stacking: 'add',
        marker: 'add',
        sources: [{ name: '6th World 4 Quest' }],
      },
    ],
  },
  {
    stat: 'Rainbow Void Portal Multiplier',
    base: { value: 5, unit: 'x' },
    menus: [
      {
        menu: 'Cards',
        stacking: 'multiply',
        sources: [
          { name: 'Rainbow Void Portal Misc Card' },
          { name: 'Butterfly Pet Card' },
        ],
      },
      {
        menu: 'Archaeology',
        stacking: 'multiply',
        sources: [{ name: 'Cronus Idol' }],
      },
      {
        menu: 'Arcanist',
        stacking: 'multiply',
        sources: [{ name: "Rainbow Rift spell's Active effect" }],
      },
      {
        menu: 'Upgrades',
        stacking: 'multiply',
        sources: [{ name: 'Anchorium Bar Upgrade' }],
      },
    ],
  },
  {
    stat: 'Galactic Void Portal Chance',
    menus: [
      {
        menu: 'Skill-Tree',
        stacking: 'add',
        marker: 'add',
        sources: [{ name: 'Portal Schmortal skill' }],
      },
      {
        menu: 'Construct',
        stacking: 'add',
        marker: 'add',
        sources: [
          {
            name: 'World 4: Gilded Statue of Crochet Per World 4 G.Statue owned',
          },
        ],
      },
      {
        menu: 'Stargazing',
        stacking: 'add',
        marker: 'add',
        sources: [
          { name: 'Vulpecula Star' },
          { name: '20th Black Hole Bonus' },
        ],
      },
      {
        menu: 'Arcanist',
        stacking: 'multiply',
        sources: [{ name: 'Exchange Upgrade' }],
      },
    ],
  },
  {
    stat: 'Galactic Void Portal Multi',
    base: { value: 5, unit: 'x' },
    menus: [
      {
        menu: 'Skill-Tree',
        stacking: 'multiply',
        sources: [{ name: 'Mess With The Bull skill' }],
      },
      {
        menu: 'Challenges',
        stacking: 'multiply',
        sources: [{ name: 'Galactic Portal Multiplier' }],
      },
      {
        menu: 'Cards',
        stacking: 'multiply',
        sources: [
          { name: 'Galactic Void Portal Misc Card' },
          { name: 'Infernal Minotaur Drone Card' },
        ],
      },
      {
        menu: 'Stargazing',
        stacking: 'multiply',
        sources: [{ name: 'Vulpecula Star' }, { name: 'Super Star Upgrade' }],
      },
    ],
  },
  {
    stat: 'All Void Portal Multis',
    menus: [
      {
        menu: 'Drones',
        stacking: 'multiply',
        sources: [{ name: 'Fueled Minotaur Drone' }, { name: 'Coal Upgrade' }],
      },
      {
        menu: 'Store',
        stacking: 'multiply',
        sources: [{ name: 'Omniportal Bundle' }],
      },
      {
        menu: 'Stargazing',
        stacking: 'multiply',
        sources: [{ name: 'Hydra Star' }],
      },
      {
        menu: 'Arcanist',
        stacking: 'multiply',
        sources: [{ name: 'Exchange Upgrade' }],
      },
      {
        menu: 'Upgrades',
        stacking: 'multiply',
        sources: [{ name: 'Neopolium Bar Upgrade' }],
      },
      {
        menu: 'Contracts',
        stacking: 'multiply',
        sources: [{ name: 'World 4: All Portal Multi' }],
      },
    ],
  },
  {
    stat: 'Elixir Crit Chance',
    menus: [
      {
        menu: 'Fishing',
        stacking: 'add',
        marker: 'add',
        sources: [{ name: "Dune's Eelworm Second Tribute" }],
      },
    ],
  },
  {
    stat: 'Elixir Crit Multi',
    base: { value: 3, unit: 'x' },
    menus: [
      {
        menu: 'Cards',
        stacking: 'multiply',
        sources: [{ name: 'Infernal Elixir Drone Card' }],
      },
    ],
  },
] satisfies readonly StatListing[];
