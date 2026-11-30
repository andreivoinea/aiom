// Generated from the local wiki dump by tools/wp-b1 (outside the repo); edit the generator, not this file.
import { wikiSource } from '../schema/source';
import type { StatListing } from '../schema/stat-listing';

export const cardStatListingsSources = [
  wikiSource('Stats/Cards-Unlisted', 28838, null),
] as const;

/** Stats/Cards-Unlisted: 7 stats. */
export const cardStatListings: readonly StatListing[] = [
  {
    stat: 'Polychrome Ore Card Multi',
    base: { value: 4, unit: 'x' },
    menus: [
      {
        menu: 'Store',
        stacking: 'multiply',
        marker: 'multiply',
        sources: [{ refs: ['Store#PolychromePotencyBundle'] }],
      },
      {
        menu: 'Pets',
        stacking: 'multiply',
        marker: 'multiply',
        sources: [{ refs: ['Pets#tabber-Happy-Bot_2'] }],
      },
      {
        menu: 'Stargazing',
        stacking: 'add',
        marker: 'add',
        sources: [{ refs: ['Stargazing#Cetus'] }],
      },
      {
        menu: 'Fishing',
        stacking: 'add',
        marker: 'add',
        sources: [{ refs: ['Fishing#tabber-Glimmering_Geoduck'] }],
      },
      {
        menu: 'Upgrades',
        stacking: 'add',
        marker: 'add',
        sources: [{ refs: ['Upgrades#Upgrades_W3_PolychromeOreCardMulti'] }],
      },
    ],
  },
  {
    stat: 'Polychrome Bar Card Multi',
    menus: [
      {
        menu: 'Archaeology',
        stacking: 'add',
        marker: 'add',
        sources: [{ refs: ['Archaeology#Andromeda'] }],
      },
    ],
  },
  {
    stat: 'Polychrome Fish Card Multi',
    menus: [
      {
        menu: 'Store',
        stacking: 'multiply',
        marker: 'multiply',
        sources: [{ refs: ['Store#PolychromePotencyBundle'] }],
      },
      {
        menu: 'Fishing',
        stacking: 'add',
        marker: 'add',
        sources: [
          { refs: ['Fishing#Upgrades_T2_PolyCardMulti'] },
          { refs: ['Fishing#PolyCard'] },
        ],
      },
    ],
  },
  {
    stat: 'Polychrome Orb Card Multi',
    menus: [
      {
        menu: 'Arcanist',
        stacking: 'add',
        marker: 'add',
        sources: [{ refs: ['Arcanist#ExchangeUpgrade_PolyOrbCardMulti'] }],
      },
    ],
  },
  {
    stat: 'Polychrome Rune Card Multi',
    menus: [
      {
        menu: 'Arcanist',
        stacking: 'add',
        marker: 'add',
        sources: [{ refs: ['Arcanist#ExchangeUpgrade_PolyRuneMulti'] }],
      },
    ],
  },
  {
    stat: 'Polychrome Star Card Multi',
    menus: [
      {
        menu: 'Store',
        stacking: 'add',
        marker: 'add',
        sources: [
          { refs: ['Store#ThreeQuarterBundle'] },
          { refs: ['Store#PolychromePotencyBundle'] },
        ],
      },
      {
        menu: 'Pets',
        stacking: 'multiply',
        marker: 'multiply',
        sources: [{ refs: ['Pets#tabber-Happy-Bot_2'] }],
      },
      {
        menu: 'Fishing',
        stacking: 'add',
        marker: 'add',
        sources: [{ refs: ['Fishing#tabber-Glimmering_Geoduck'] }],
      },
    ],
  },
  {
    stat: 'Polychrome Vein Card Multi',
    menus: [
      {
        menu: 'Relics',
        stacking: 'add',
        marker: 'add',
        sources: [{ refs: ['Chests#MythicRelic_PolychromeVeinCardMulti'] }],
      },
      {
        menu: 'Store',
        stacking: 'add',
        marker: 'add',
        sources: [{ refs: ['Store#PolychromePotencyBundle'] }],
      },
      {
        menu: 'Skill-Tree',
        stacking: 'add',
        marker: 'add',
        sources: [{ refs: ['Skill-Tree#InsaneInTheVeinGain'] }],
      },
      {
        menu: 'Pets',
        stacking: 'multiply',
        marker: 'multiply',
        sources: [{ refs: ['Pets#tabber-Happy-Bot_2'] }],
      },
    ],
  },
];
