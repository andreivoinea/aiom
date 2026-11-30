import { Schema } from 'effect';
import { describe, expect, it } from 'vitest';
import { oreMarks } from '../ores/marks';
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

  it("resolves the ore marks' Upgrades links to an upgrade", () => {
    // Ores rev 32641 links Triple Rock's Mithril Bar upgrade to the World 1 section; Upgrades
    // rev 30772's anchor is Upgrades_W1_TripleRockChance. The generator corrects the typo.
    const anchors = new Set(all.map((u) => `Upgrades#${u.anchor}`));
    const links = oreMarks
      .flatMap((m) => m.sources)
      .filter((r) => r.startsWith('Upgrades#'));
    expect(links).toEqual(['Upgrades#Upgrades_W1_TripleRockChance']);
    expect(links.filter((r) => !anchors.has(r))).toEqual([]);
  });

  it('reads a leading + on Stats/Pickaxe as a join and a mid-line × as multiply', () => {
    // Stats/Pickaxe rev 29802, Pickaxe Crit Chance › Items: Apple / + Juicy Plums is a join.
    // › Upgrades: Copper + Tin × +2% / + Gold Coin × +2% / + Halium × +2%. The × inside a line
    // marks that source multiply and wins over the next line's leading + (D32, amended).
    const listings: readonly StatListing[] = pickaxeStatListings;
    const menus = listings.find((l) => l.stat === 'Pickaxe Crit Chance')?.menus;
    expect(menus?.find((m) => m.menu === 'Items')?.sources).toEqual([
      { refs: ['Items#Apple'], stacking: 'add' },
      { refs: ['Items#JuicyPlums'] },
    ]);
    expect(menus?.find((m) => m.menu === 'Upgrades')?.sources).toEqual([
      {
        refs: ['Upgrades#Upgrades_W1_PickaxeCritChance_1'],
        stacking: 'multiply',
      },
      {
        refs: ['Upgrades#Upgrades_W1_PickaxeCritChance_2'],
        stacking: 'multiply',
      },
      {
        refs: ['Upgrades#Upgrades_W1_PickaxeCritChance_3'],
        stacking: 'multiply',
      },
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

  it('marks every mid-line × +N% source multiply, such as the Tier 1 artifact', () => {
    // Stats/Pickaxe rev 29802, Pickaxe Radius › Prestige: Tier 1 Artifact × +12% (12 Cap), the
    // D32 example of an explicit multiply on a percent stat. Eight sources on the page carry a
    // mid-line ×; the plain +N% ones (Bread +25%) stay unmarked.
    const radius = listing('Pickaxe Radius').menus;
    expect(radius.find((m) => m.menu === 'Prestige')?.sources).toEqual([
      { refs: ['Prestige#Artifacts_T1_PickaxeRadius'], stacking: 'multiply' },
    ]);
    expect(radius.find((m) => m.menu === 'Items')?.sources).toEqual([
      { refs: ['Items#Bread'] },
    ]);
    const listings: readonly StatListing[] = pickaxeStatListings;
    const multiplied = listings
      .flatMap((l) => l.menus.flatMap((m) => m.sources))
      .filter((s) => s.stacking === 'multiply');
    expect(multiplied).toHaveLength(8);
  });
});
