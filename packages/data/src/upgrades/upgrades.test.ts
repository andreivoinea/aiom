import { Schema } from 'effect';
import { describe, expect, it } from 'vitest';
import { bars } from '../ores/ores';
import { craftingStatListings, oreStatListings } from '../ores/stats';
import { StatListing, type StatListingTerm } from '../schema/stat-listing';
import { WikiSource } from '../schema/source';
import { WorldUpgrade } from './schema';
import { pickaxeStatListings, pickaxeStatListingsSources } from './stats';
import { worldUpgrades, worldUpgradesSource } from './upgrades';

const all: readonly WorldUpgrade[] = worldUpgrades;
const upgrade = (id: string): WorldUpgrade => {
  const found = all.find((u) => u.id === id);
  if (found === undefined) throw new Error(`no upgrade ${id}`);
  return found;
};
const listing = (stat: string): StatListing => {
  const listings: readonly StatListing[] = pickaxeStatListings;
  const found = listings.find((l) => l.stat === stat);
  if (found === undefined) throw new Error(`no listing ${stat}`);
  return found;
};

describe('world upgrades', () => {
  it('decodes every table and source', () => {
    Schema.decodeUnknownSync(Schema.Array(WorldUpgrade))(worldUpgrades);
    Schema.decodeUnknownSync(Schema.Array(StatListing))(pickaxeStatListings);
    Schema.decodeUnknownSync(Schema.Array(WikiSource))([
      worldUpgradesSource,
      ...pickaxeStatListingsSources,
    ]);
  });

  it('lists Upgrade Pickaxe and 32 + 20 + 20 + 20 world upgrades', () => {
    // Upgrades rev 30772.
    expect(all).toHaveLength(93);
    expect(
      [1, 2, 3, 4].map((w) => all.filter((u) => u.world === w).length),
    ).toEqual([32, 20, 20, 20]);
    expect(upgrade('all_upgrade_pickaxe')).toEqual({
      id: 'all_upgrade_pickaxe',
      anchor: 'Upgrades_All_UpgradePickaxe',
      maxLevel: 171,
      requirement: {
        mode: 'AND',
        criteria: [{ criteriaId: 'Level', operator: '>=', criterion: 1 }],
      },
    });
  });

  it('keeps bonus, cap, level and cost as the rows state them', () => {
    // Upgrades rev 30772: Runite Bar Pickaxe Damage +10%, 16 levels, Level 32; Cognite Bar
    // Pickaxe & Bomb Damage +0.06x, 50 levels, Level 245; Freebie Timer -1s.
    expect(upgrade('w1_pickaxe_damage_1')).toMatchObject({
      world: 1,
      effects: [
        { stat: 'Pickaxe Damage', operator: '+', value: 10, unit: '%' },
      ],
      maxLevel: 16,
      requirement: { criteria: [{ criterion: 32 }] },
      costResources: ['Runite Bar'],
    });
    expect(upgrade('w3_pickaxe_and_bomb_damage')).toMatchObject({
      effects: [
        { stat: 'Pickaxe Damage', operator: '+', value: 0.06, unit: 'x' },
        { stat: 'Bomb Damage', operator: '+', value: 0.06, unit: 'x' },
      ],
      maxLevel: 50,
      costResources: ['Cognite Bar', 'Gold Coin'],
    });
    expect(upgrade('w3_freebie_timer').effects).toEqual([
      { stat: 'Freebie Timer', operator: '+', value: -1, unit: 's' },
    ]);
  });

  it('prices every upgrade in gold or known bars', () => {
    const known = new Set(['Gold Coin', ...bars.map((b) => b.sourceId)]);
    const used = all.flatMap((u) => u.costResources ?? []);
    expect(used.filter((r) => !known.has(r))).toEqual([]);
    expect(pickaxeStatListings).toHaveLength(11);
  });

  it('resolves every Upgrades link in the stat listings to an upgrade', () => {
    // Stats/Pickaxe rev 29802 links Upgrades_W1_UpgradePickaxe and Upgrades_W2_OmegaCritChance;
    // Upgrades rev 30772's anchors are Upgrades_All_UpgradePickaxe and
    // Upgrades_W2_PickaxeOmegaCritChance. The generator corrects both wiki typos.
    const refsOf = (terms: readonly StatListingTerm[]): string[] =>
      terms.flatMap((t) =>
        t.group !== undefined ? refsOf(t.group) : (t.refs ?? []),
      );
    const listings: readonly StatListing[] = [
      ...pickaxeStatListings,
      ...oreStatListings,
      ...craftingStatListings,
    ];
    const links = listings
      .flatMap((l) => l.menus.flatMap((m) => refsOf(m.sources)))
      .filter((r) => r.startsWith('Upgrades#'));
    const anchors = new Set(all.map((u) => `Upgrades#${u.anchor}`));
    expect(links.length).toBeGreaterThan(30);
    expect(links.filter((r) => !anchors.has(r))).toEqual([]);
    const damage = pickaxeStatListings
      .find((l) => l.stat === 'Pickaxe Damage')
      ?.menus.find((m) => m.menu === 'Upgrades');
    expect(damage?.sources[0]).toEqual({
      refs: ['Upgrades#Upgrades_All_UpgradePickaxe'],
    });
  });

  it('reads a leading + on Stats/Pickaxe as a join, not as a multiplier', () => {
    // Stats/Pickaxe rev 29802, Pickaxe Crit Chance › Upgrades: Copper + Tin × +2% / + Gold Coin
    // × +2% / + Halium × +2%. The × inside a line is a per-level value, not stacking.
    const listings: readonly StatListing[] = pickaxeStatListings;
    const upgrades = listings
      .find((l) => l.stat === 'Pickaxe Crit Chance')
      ?.menus.find((m) => m.menu === 'Upgrades')?.sources;
    expect(upgrades).toEqual([
      { refs: ['Upgrades#Upgrades_W1_PickaxeCritChance_1'], stacking: 'add' },
      { refs: ['Upgrades#Upgrades_W1_PickaxeCritChance_2'], stacking: 'add' },
      { refs: ['Upgrades#Upgrades_W1_PickaxeCritChance_3'] },
    ]);
  });

  it('keeps the 3x base the descriptions state for Ultra and Omega Crit Damage', () => {
    // Stats/Pickaxe rev 29802: Pickaxe Ultra and Omega Crit Damage "(Base: 3x)".
    expect(listing('Pickaxe Ultra Crit Damage').base).toEqual({
      value: 3,
      unit: 'x',
    });
    expect(listing('Pickaxe Omega Crit Damage').base).toEqual({
      value: 3,
      unit: 'x',
    });
  });
});
