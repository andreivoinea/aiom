import { Schema } from 'effect';
import { describe, expect, it } from 'vitest';
import { chestStatMenus } from '../chests/stats';
import { lootbugStatMenus } from '../lootbugs/stats-lootbugs';
import { lootfrogStatMenus } from '../lootbugs/stats-lootfrogs';
import { StatListing } from '../schema/stat-listing';
import { WikiSource } from '../schema/source';
import * as itemData from './items';
import * as offline from './offline';
import {
  GoldenItem,
  Item,
  ItemUpgrade,
  OfflineConstants,
  OfflineMultiplier,
  Sticker,
} from './schema';
import * as stickerStats from './stats-stickers';
import * as stickers from './stickers';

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

describe('item, sticker and offline data decodes', () => {
  it('sources', () => {
    for (const s of [
      ...itemData.sources,
      stickers.source,
      offline.source,
      stickerStats.source,
    ]) {
      expect(Schema.decodeUnknownSync(WikiSource)(s)).toEqual(s);
    }
  });

  it('tables', () => {
    decodes(Schema.Array(Item), itemData.items);
    decodes(Schema.Array(GoldenItem), itemData.goldenItems);
    decodes(Schema.Array(ItemUpgrade), itemData.itemUpgrades);
    decodes(Schema.Array(Sticker), stickers.stickers);
    decodes(Schema.Array(OfflineMultiplier), offline.offlineMultipliers);
    decodes(OfflineConstants, offline.offlineConstants);
    decodes(Schema.Array(StatListing), stickerStats.stickerStatMenus);
  });

  it('references existing items and unique ids', () => {
    const ids = itemData.items.map((i) => i.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const ref of [
      ...itemData.goldenItems.map((g) => g.item),
      ...itemData.itemUpgrades.map((u) => u.item),
    ]) {
      expect(ids).toContain(ref);
    }
  });
});

// Items rev 32059, Stickers rev 31650, Offline rev 31039.
describe('item, sticker and offline values match the wiki', () => {
  it('tiers hold 14, 7, 4 and 4 items', () => {
    const count = (tier: number) =>
      itemData.items.filter((i) => i.tier === tier).length;
    expect([1, 2, 3, 4].map(count)).toEqual([14, 7, 4, 4]);
  });

  it('item rows', () => {
    expect(byId(itemData.items, 'apple')).toMatchObject({
      effects: [
        { effect: { stat: 'Pickaxe Crit Chance', operation: 'add', gain: 10 } },
      ],
      duration: 90,
      chestChance: 16,
    });
    expect(byId(itemData.items, 'hamburger').effects[0]).toEqual({
      effect: { stat: 'Pickaxe Damage', operation: 'multiply', gain: 2 },
      maxGain: 7.64,
    }); // 3.00-8.64x
    expect(byId(itemData.items, 'sushi').grants).toEqual([
      { resource: 'Fishing Ticks', amount: 90, maxAmount: 179 },
    ]);
    expect(byId(itemData.items, 'lootbug_lantern').effects[1]).toMatchObject({
      permanentCap: 25,
    });
    expect(byId(itemData.items, 'charge_magnet').duration).toBeNull();
    expect(byId(itemData.items, 'charge_magnet').grants).toEqual([
      { resource: 'Bomb Charges', amount: 20, perBomb: true },
    ]);
  });

  it('Frogurt works from OB 70; earlier it is used up with no effect (Items rev 32059)', () => {
    const withUse = itemData.items.filter((i) => 'useRequirement' in i);
    expect(withUse.map((i) => i.id)).toEqual(['frogurt']);
    expect(byId(itemData.items, 'frogurt').useRequirement).toEqual({
      mode: 'AND',
      criteria: [
        {
          criteriaMenu: 'Obelisk',
          criteriaId: 'Level',
          operator: '>=',
          criterion: 70,
        },
      ],
    });
  });

  it('Time-Turner grants 5 Gifts since 2.2.29 (Items rev 32059, Update:V2.2.29 rev 28424)', () => {
    expect(itemData.sources.find((s) => s.page === 'Items')?.gameVersion).toBe(
      '2.2.23',
    );
    expect(byId(itemData.items, 'time_turner').grants).toEqual([
      { resource: 'Gifts', amount: 5, since: '2.2.29' },
    ]);
  });

  it('golden items', () => {
    expect(byId(itemData.goldenItems, 'golden_yummy_pizza')).toMatchObject({
      item: 'yummy_pizza',
      unlockMenu: 'Floors',
    });
  });

  it('stickers', () => {
    expect(stickers.stickers).toHaveLength(12);
    expect(byId(stickers.stickers, 'gem')).toMatchObject({
      stat: '10x Gems from Gifts Chance',
      perSticker: 0.5,
      max: 75,
    });
    expect(byId(stickers.stickers, 'sushi').unlock?.criteria).toEqual([
      {
        criteriaMenu: 'Obelisk',
        criteriaId: 'Level',
        operator: '>=',
        criterion: 37,
      },
    ]);
  });

  it('every sticker stat is named as on the Stats page that lists the sticker', () => {
    const listings: readonly StatListing[] = [
      ...stickerStats.stickerStatMenus,
      ...chestStatMenus,
      ...lootbugStatMenus,
      ...lootfrogStatMenus,
    ];
    // The Stats pages name the sticker `<Name> Sticker`, except these two.
    const sourceName = new Map([
      ['lootbug', 'Banked Lootbug Sticker'],
      ['golden_frog', 'Gold Frog Chance Sticker'],
    ]);
    for (const s of stickers.stickers) {
      const entry = listings.find((e) => e.stat === s.stat);
      const menu = entry?.menus.find((m) => m.menu === 'Stickers');
      expect(menu?.sources, s.id).toContainEqual({
        name: sourceName.get(s.id) ?? `${s.name} Sticker`,
      });
    }
  });

  it('offline', () => {
    expect(offline.offlineMultipliers).toEqual([
      { system: 'Ore Income', multiplier: 0.92 },
      { system: 'Bar Output', multiplier: 0.92 },
      { system: 'All Star Multiplier', multiplier: 0.85 },
      { system: 'Vein Income', multiplier: 0.85 },
    ]);
    expect(offline.offlineConstants).toMatchObject({
      maxHours: 12,
      maxHoursFounder: 24,
      itemChestsPerHour: 0.3,
      relicChestsPerHour: 0.1,
    });
  });
});
