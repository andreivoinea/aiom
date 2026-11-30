import { Schema } from 'effect';
import { describe, expect, it } from 'vitest';
import { StatListing } from '../schema/stat-listing';
import { WikiSource } from '../schema/source';
import * as bugs from './lootbugs';
import * as frogs from './lootfrogs';
import {
  LootbugBuff,
  LootbugConstants,
  LootbugReward,
  LootfrogConstants,
  LootfrogReward,
} from './schema';
import * as bugStats from './stats-lootbugs';
import * as frogStats from './stats-lootfrogs';

const decodes = (schema: Schema.ConstraintDecoder<unknown>, value: unknown) => {
  expect(() => Schema.decodeUnknownSync(schema)(value)).not.toThrow();
};

function byId<T extends { readonly id: string }>(
  rows: readonly T[],
  id: string,
): T {
  const row = rows.find((r) => r.id === id);
  if (row === undefined) throw new Error(`no row ${id}`);
  return row;
}

describe('lootbug and lootfrog data decodes', () => {
  it('sources', () => {
    for (const s of [
      bugs.source,
      frogs.source,
      bugStats.source,
      frogStats.source,
    ]) {
      expect(Schema.decodeUnknownSync(WikiSource)(s)).toEqual(s);
    }
  });

  it('tables', () => {
    decodes(Schema.Array(LootbugBuff), bugs.lootbugBuffs);
    decodes(LootbugConstants, bugs.lootbugConstants);
    decodes(Schema.Array(LootfrogReward), frogs.lootfrogRewards);
    decodes(LootfrogConstants, frogs.lootfrogConstants);
    decodes(Schema.Array(StatListing), bugStats.lootbugStatMenus);
    decodes(Schema.Array(StatListing), frogStats.lootfrogStatMenus);
  });

  it('lets only Archaeology Banked Seconds leave out amount', () => {
    const decode = Schema.decodeUnknownSync(LootbugReward);
    expect(() => decode({ kind: 'resource', resource: 'Item Chests' })).toThrow(
      /only Archaeology Banked Seconds may leave out amount/,
    );
    expect(
      decode({ kind: 'resource', resource: 'Archaeology Banked Seconds' }),
    ).toEqual({ kind: 'resource', resource: 'Archaeology Banked Seconds' });
  });

  it('rejects a reward range that runs backwards', () => {
    expect(() =>
      Schema.decodeUnknownSync(LootfrogReward)({
        id: 'gems',
        resource: 'Gems',
        min: 9,
        max: 1,
        weight: 1,
        cap: null,
      }),
    ).toThrow(/min must not exceed max/);
  });
});

// Lootbugs rev 31651, Lootfrogs rev 32881.
describe('lootbug and lootfrog values match the wiki', () => {
  it('has 9 free and 11 gem buffs with unique ids', () => {
    const kinds = bugs.lootbugBuffs.map((b) => b.kind);
    expect(kinds.filter((k) => k === 'free')).toHaveLength(9);
    expect(kinds.filter((k) => k === 'gem')).toHaveLength(11);
    const ids = bugs.lootbugBuffs.map((b) => b.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it('buff rows', () => {
    expect(byId(bugs.lootbugBuffs, 'free_gems')).toMatchObject({
      reward: { kind: 'resource', resource: 'Gems', amount: 2 },
      weight: 30,
    });
    expect(byId(bugs.lootbugBuffs, 'free_cherry_charges')).toMatchObject({
      weight: 20,
      laterWeight: 0, // `20-0`, no condition stated
    });
    expect(byId(bugs.lootbugBuffs, 'gem_fishing_ticks')).toMatchObject({
      reward: { amount: 12 },
      gemCost: 35,
      weight: 11,
    });
    expect(byId(bugs.lootbugBuffs, 'gem_100_percent_auto_catch')).toMatchObject(
      {
        reward: { kind: 'buff', duration: 1200 },
        gemCost: 25,
        weight: 20,
        weightChanges: [{ weight: 0 }],
      },
    );
    expect(byId(bugs.lootbugBuffs, 'gem_item_chest').weightChanges).toEqual([
      {
        weight: 14,
        requirement: {
          mode: 'AND',
          criteria: [
            {
              criteriaMenu: 'Obelisk',
              criteriaId: 'Level',
              operator: '>=',
              criterion: 37,
            },
          ],
        },
      },
    ]);
    expect(bugs.lootbugConstants.spawnIntervalSeconds).toBe(1200); // 20 game minutes
  });

  // Stats/Lootbugs rev 30615.
  it('keeps the spawn interval out of the spawn rate multiplier base', () => {
    const rate: StatListing | undefined = bugStats.lootbugStatMenus.find(
      (e) => e.stat === 'Lootbug Spawn Rate Multiplier',
    );
    expect(rate).toBeDefined();
    expect(rate?.base).toBeUndefined(); // the page's Base is the interval
    expect(bugs.lootbugConstants.spawnIntervalSeconds).toBe(20 * 60);
  });

  it('marks the unmarked 8th Black Hole line as multiplying everything', () => {
    const cap = bugStats.lootbugStatMenus.find(
      (e) => e.stat === 'Banked Lootbug Cap',
    );
    const stargazing = cap?.menus.find((m) => m.menu === 'Stargazing');
    expect(stargazing?.sources).toContainEqual({
      name: '8th Black Hole bonus (Multiplies everything)',
      everything: true,
    });
  });

  it('keeps a menu marked × apart from an unmarked menu', () => {
    // Stats/Lootbugs rev 30615: Banked Lootbug Cap marks Skins × and its other menus +; Golden
    // Lootbug Chance marks none.
    const listings: readonly StatListing[] = bugStats.lootbugStatMenus;
    const markers = (stat: string) =>
      listings
        .find((e) => e.stat === stat)
        ?.menus.map((m) => [m.menu, m.stacking, m.marker]);
    expect(markers('Banked Lootbug Cap')).toContainEqual([
      'Skins',
      'multiply',
      'multiply',
    ]);
    expect(markers('Banked Lootbug Cap')).toContainEqual([
      'Store',
      'add',
      'add',
    ]);
    expect(markers('Golden Lootbug Chance')).toEqual([
      ['Store', 'multiply', undefined],
      ['Cards', 'multiply', undefined],
      ['Stargazing', 'multiply', undefined],
    ]);
  });

  it('lootfrog loot weights total 978 and caps match', () => {
    const total = frogs.lootfrogRewards.reduce((sum, r) => sum + r.weight, 0);
    expect(total).toBe(978);
    expect(byId(frogs.lootfrogRewards, 'gems_50_100')).toMatchObject({
      weight: 350,
      cap: { base: 5e6 },
    });
    expect(byId(frogs.lootfrogRewards, 'lootbug_lantern').cap).toEqual({
      base: 3,
      big: 6,
      massive: 9,
    });
    expect(byId(frogs.lootfrogRewards, 'frogspawn').cap).toEqual({
      base: 3,
      big: 3,
      massive: 6,
    });
    expect(frogs.lootfrogConstants).toMatchObject({
      goldenMultiplierBase: 2,
      bigMultiplierBase: 5,
      massiveMultiplierBase: 3,
    });
  });
});
