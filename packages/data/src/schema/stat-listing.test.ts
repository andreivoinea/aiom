import { Schema } from 'effect';
import { expect, it } from 'vitest';
import { StatListing } from './stat-listing';

const decode = Schema.decodeUnknownSync(StatListing);

it('decodes labelled and linked sources', () => {
  // Stats/Drones rev 31215: Drone Attack Speed base 1.25 times per second.
  const drone = {
    stat: 'Drone Attack Speed',
    base: { value: 1.25 },
    menus: [
      {
        menu: 'Drones',
        stacking: 'multiply',
        sources: [{ name: 'Drone Upgrade' }],
      },
    ],
  };
  // Stats/Ore rev 32127: Triple Rock Chance from Items+.
  const ore = {
    stat: 'Triple Rock Chance',
    menus: [
      {
        menu: 'Items',
        stacking: 'add',
        sources: [{ refs: ['Items#EyeOfNewt'] }],
      },
    ],
  };
  expect(decode(drone)).toEqual(drone);
  expect(decode(ore)).toEqual(ore);
});

it('rejects a source with neither a name nor refs', () => {
  expect(() =>
    decode({
      stat: 'Drone Damage',
      menus: [{ menu: 'Drones', stacking: 'multiply', sources: [{}] }],
    }),
  ).toThrow(/a source needs a name or refs/);
});

it('rejects a raw marker and a menu without stacking', () => {
  const listing = (menu: object) => ({ stat: 'Drone Damage', menus: [menu] });
  expect(() =>
    decode(listing({ menu: 'Drones', stacking: '+', sources: [] })),
  ).toThrow();
  expect(() => decode(listing({ menu: 'Drones', sources: [] }))).toThrow();
});

it('decodes a parenthesised group that is then multiplied', () => {
  // Stats/Bombs rev 30608, Bomb Damage › Upgrades: (Gold Coin + VR-Tin + Lapis)× Cocore× …
  const upgrades = (id: string) => ({ refs: [`Upgrades#Upgrades_${id}`] });
  const listing = {
    stat: 'Bomb Damage',
    menus: [
      {
        menu: 'Upgrades',
        stacking: 'multiply',
        sources: [
          {
            group: [
              { ...upgrades('W1_BombDamage_1'), stacking: 'add' },
              { ...upgrades('W1_BombDamage_2'), stacking: 'add' },
              upgrades('W2_BombDamage_1'),
            ],
            stacking: 'multiply',
          },
          { ...upgrades('W2_BombDamage_2'), stacking: 'multiply' },
          { ...upgrades('W3_BombDamage'), stacking: 'multiply' },
          { ...upgrades('W3_PickaxeAndBombDamage'), stacking: 'multiply' },
          { ...upgrades('W4_BombDamage'), stacking: 'multiply' },
          { ...upgrades('W4_PickaxeAndBombDamage_1'), stacking: 'multiply' },
          upgrades('W4_PickaxeAndBombDamage_2'),
        ],
      },
    ],
  };
  expect(decode(listing)).toEqual(listing);
});

it('decodes a group nested in a group', () => {
  // Constructed: ((A + B)× C) + D. Stats rev 32987 and its subpages have no nested group yet.
  const listing = {
    stat: 'Ore Sell Price Multiplier',
    menus: [
      {
        menu: 'Skill-Tree',
        stacking: 'multiply',
        sources: [
          {
            group: [
              {
                group: [
                  { refs: ['Skill-Tree#EasyProgressor'], stacking: 'add' },
                  { refs: ['Skill-Tree#IHaveWaresIfYouHaveCoin'] },
                ],
                stacking: 'multiply',
              },
              { refs: ['Skill-Tree#PolychromePower'] },
            ],
            stacking: 'add',
          },
          { refs: ['Skill-Tree#PPGoUp'] },
        ],
      },
    ],
  };
  expect(decode(listing)).toEqual(listing);
});

it('rejects a group of one term and a term that is both a source and a group', () => {
  const listing = (term: object) => ({
    stat: 'Ore Sell Price Multiplier',
    menus: [{ menu: 'Skill-Tree', stacking: 'multiply', sources: [term] }],
  });
  const easy = { refs: ['Skill-Tree#EasyProgressor'] };
  const polychrome = { refs: ['Skill-Tree#PolychromePower'] };
  expect(() => decode(listing({ group: [easy] }))).toThrow(/at least 2/);
  expect(() =>
    decode(listing({ ...easy, group: [easy, polychrome] })),
  ).toThrow();
  expect(() =>
    decode(listing({ group: [easy, polychrome], name: 'Skills' })),
  ).toThrow();
});

it('decodes an ungrouped chain of add and multiply markers', () => {
  // Stats/Chests rev 30618, Banked Freebie Cap › Store: five `+N` sources marked +, then the
  // Three Quarter and Chief Executive bundles (each `1.10x`, Store rev 31921) marked ×.
  const store = (anchor: string, stacking: string) => ({
    refs: [`Store#${anchor}`],
    stacking,
  });
  const listing = {
    stat: 'Banked Freebie Cap',
    base: { value: 2 },
    menus: [
      {
        menu: 'Store',
        stacking: 'add',
        sources: [
          store('Gem_Upgrades', 'add'),
          store('FounderT8', 'add'),
          store('InsiderTradingBundle', 'add'),
          store('BankersBundle', 'add'),
          store('BiggerBankersBundle', 'add'),
          store('ThreeQuarterBundle', 'multiply'),
          store('ChiefExecutiveBundle', 'multiply'),
        ],
      },
    ],
  };
  expect(decode(listing)).toEqual(listing);
});

it('marks a line that multiplies everything', () => {
  // Stats/Lootbugs rev 30615, Banked Lootbug Cap › Stargazing: 8th Black Hole bonus.
  const listing = {
    stat: 'Banked Lootbug Cap',
    menus: [
      {
        menu: 'Stargazing',
        stacking: 'add',
        sources: [{ refs: ['Stargazing#BH8'], everything: true }],
      },
    ],
  };
  expect(decode(listing)).toEqual(listing);
  const line = (everything: unknown) => ({
    ...listing,
    menus: [{ ...listing.menus[0], sources: [{ name: 'BH8', everything }] }],
  });
  expect(() => decode(line(false))).toThrow();
});

it('rejects everything on a group', () => {
  // `everything` marks one line (Stats/Lootbugs rev 30615, the 8th Black Hole); on a group it
  // would be dropped while the group decodes.
  const listing = (term: object) => ({
    stat: 'Banked Lootbug Cap',
    menus: [{ menu: 'Stargazing', stacking: 'add', sources: [term] }],
  });
  const group = {
    group: [{ refs: ['Stargazing#Ophiuchus'] }, { refs: ['Stargazing#BH8'] }],
  };
  expect(decode(listing(group))).toEqual(listing(group));
  expect(() => decode(listing({ ...group, everything: true }))).toThrow();
});

it('keeps a percentage base', () => {
  // Stats/Arcanist rev 30619: Disco Wizard Exchange Chance base 0.10%.
  const listing = {
    stat: 'Disco Wizard Exchange Chance',
    base: { value: 0.1, unit: '%' },
    menus: [
      {
        menu: 'Arcanist',
        stacking: 'multiply',
        sources: [{ refs: ['Arcanist#ExchangeUpgrade_DiscoWizardChance'] }],
      },
    ],
  };
  expect(decode(listing)).toEqual(listing);
  expect(() =>
    decode({ ...listing, base: { value: 0.1, unit: 'pts' } }),
  ).toThrow();
});
