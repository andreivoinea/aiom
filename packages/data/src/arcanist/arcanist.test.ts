import { Schema } from 'effect';
import { describe, expect, it } from 'vitest';
import { WikiSource } from '../schema/source';
import {
  altarUpgrades,
  arcanistDataSource,
  arcanistModuleSource,
  arcanistSource,
  essences,
  essenceUpgrades,
  exchangeUpgrades,
  fishTradeCosts,
  orbs,
  runes,
  spells,
  spellScaling,
} from './arcanist';
import {
  altarCostsSource,
  altarUpgradeCosts,
  essenceUpgradeCosts,
  essenceUpgradeCostsSource,
  exchangeUpgradeCosts,
  exchangeUpgradeCostsSource,
  spellPotencyCosts,
  spellPotencyCostsSource,
} from './costs';
import {
  AltarUpgrade,
  ArcanistCost,
  ArcanistUpgrade,
  Essence,
  EssenceDebuff,
  FishTradeCost,
  Orb,
  Rune,
  Spell,
  SpellScaling,
} from './schema';

const decodes = (
  schema: Schema.ConstraintDecoder<unknown>,
  value: unknown,
): void => {
  expect(() => Schema.decodeUnknownSync(schema)(value)).not.toThrow();
};

describe('arcanist data decodes', () => {
  it.each([
    [
      'sources',
      Schema.Array(WikiSource),
      [
        arcanistSource,
        arcanistDataSource,
        arcanistModuleSource,
        essenceUpgradeCostsSource,
        exchangeUpgradeCostsSource,
        altarCostsSource,
        spellPotencyCostsSource,
      ],
    ],
    ['essences', Schema.Array(Essence), essences],
    ['essence upgrades', Schema.Array(ArcanistUpgrade), essenceUpgrades],
    ['exchange upgrades', Schema.Array(ArcanistUpgrade), exchangeUpgrades],
    ['runes', Schema.Array(Rune), runes],
    ['altar upgrades', Schema.Array(AltarUpgrade), altarUpgrades],
    ['orbs', Schema.Array(Orb), orbs],
    ['spells', Schema.Array(Spell), spells],
    ['spell scaling', SpellScaling, spellScaling],
    ['fish trade costs', Schema.Array(FishTradeCost), fishTradeCosts],
    [
      'costs',
      Schema.Array(ArcanistCost),
      [
        ...essenceUpgradeCosts,
        ...exchangeUpgradeCosts,
        ...altarUpgradeCosts,
        ...spellPotencyCosts,
      ],
    ],
  ] as const)('%s', (_, schema, value) => {
    decodes(schema, value);
  });
});

describe('essence debuffs', () => {
  it('ties the modifier to Weaken and Daze', () => {
    // Arcanist rev 32861: Stun rows have Chance and Duration; Weaken and Daze add a Modifier.
    const decode = Schema.decodeUnknownSync(EssenceDebuff);
    expect(() => decode({ debuff: 'Weaken', chance: 2, duration: 8 })).toThrow(
      /Weaken and Daze need one/,
    );
    expect(() =>
      decode({ debuff: 'Stun', chance: 5, duration: 2, modifier: 0.5 }),
    ).toThrow(/Stun has no modifier/);
  });
});

describe('arcanist entity lists', () => {
  it.each([
    ['essences', essences],
    ['essence upgrades', essenceUpgrades],
    ['exchange upgrades', exchangeUpgrades],
    ['runes', runes],
    ['altar upgrades', altarUpgrades],
    ['orbs', orbs],
    ['spells', spells],
  ] as const)('%s have unique ids', (_, list) => {
    const ids = list.map((e) => e.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it.each([
    ['essence upgrades', essenceUpgrades, essenceUpgradeCosts],
    ['exchange upgrades', exchangeUpgrades, exchangeUpgradeCosts],
    ['altar upgrades', altarUpgrades, altarUpgradeCosts],
    ['spells', spells, spellPotencyCosts],
  ] as const)('prices every one of the %s once', (_, list, costs) => {
    expect(costs.map((c) => c.for)).toEqual(list.map((e) => e.id));
  });

  it('prices every level, except the essence mines without stats', () => {
    // Arcanist rev 32861: 4 mines to unlock, Arcanist/Essence Upgrade Costs rev 27164 prices 2.
    // The 4th, Chromatic, has no stats on the wiki, so it is left out rather than left dangling.
    const mines = essenceUpgrades[0];
    expect(mines?.unlocksEssences).toEqual([
      'dense_essence',
      'jagged_essence',
      'necrotic_essence',
    ]);
    const essenceIds = new Set(essences.map((e) => e.id));
    for (const id of mines?.unlocksEssences ?? [])
      expect(essenceIds).toContain(id);
    expect(essenceUpgradeCosts[0]?.cost.maxLevel).toBe(2);
    const upgrades = [...essenceUpgrades.slice(1), ...exchangeUpgrades];
    const costs = [...essenceUpgradeCosts.slice(1), ...exchangeUpgradeCosts];
    upgrades.forEach((upgrade, i) => {
      expect(costs[i]?.cost.maxLevel, upgrade.id).toBe(upgrade.maxLevel);
    });
  });

  it('links runes to essences and gates upgrades on the one before', () => {
    const essenceIds = new Set(essences.map((e) => e.id));
    for (const rune of runes) expect(essenceIds).toContain(rune.essence);
    // Arcanist rev 32861: Rainbow Floor Multi needs 1 level of the upgrade before it.
    expect(exchangeUpgrades[3]?.unlock.criteria).toEqual([
      { criteriaId: 'ExchangeUpgrade2', operator: '>=', criterion: 1 },
    ]);
  });
});

describe('arcanist spot checks', () => {
  // Arcanist rev 32861 unless noted.
  it('records the version tag that spans several lines', () => {
    // Arcanist rev 32861 opens with {{Version|2.2.23|0.9|…}}, its notes on the next lines.
    expect(arcanistSource.gameVersion).toBe('2.2.23');
  });

  it('reads essence blocks with every debuff', () => {
    expect(essences.find((e) => e.id === 'necrotic_essence')).toEqual({
      id: 'necrotic_essence',
      sourceId: 'Necrotic Essence',
      hp: 7500,
      armor: 15,
      regeneration: 20,
      respawn: 20,
      debuffs: [
        { debuff: 'Stun', chance: 8, duration: 4 },
        { debuff: 'Weaken', chance: 4, duration: 10, modifier: 0.4 },
        { debuff: 'Daze', chance: 2, duration: 5, modifier: 0.5 },
      ],
    });
  });

  it('takes spell values from the article', () => {
    // The data page has +10% / +40%; the article +15% / +25% (D10).
    expect(spells.find((s) => s.id === 'manaflow')).toMatchObject({
      passive: { stat: 'Mana Capacity', value: 15, unit: '%' },
      active: { stat: 'Mana Regeneration', value: 25, unit: '%' },
      duration: 480,
      castCost: [
        { resource: 'Mana', amount: 4 },
        { resource: 'Brine Rune', amount: 15 },
        { resource: 'Chasm Rune', amount: 5 },
      ],
    });
  });

  it('reads altar unlock costs and fish trades', () => {
    expect(runes.find((r) => r.id === 'drift_rune')?.altarUnlockCost).toEqual([
      { resource: 'Ash Rune', amount: 20000 },
      { resource: 'Brine Rune', amount: 15000 },
      { resource: 'Chasm Rune', amount: 10000 },
    ]);
    expect(fishTradeCosts[1]).toEqual({
      docks: ['cave', 'volcano', 'sky'],
      fishPerTrade: 500e9,
    });
  });
});
