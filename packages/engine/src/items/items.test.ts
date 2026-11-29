import { itemData, relicData, stickerData } from '@aiom/data';
import { describe, expect, it } from 'vitest';
import {
  itemUpgradeBonus,
  offlineChests,
  offlineCritMultiplier,
  offlineDropChance,
  offlineHours,
  offlineStars,
  relicLevel,
  stickerBonus,
} from './items';

function nth<T>(rows: readonly T[], index: number): T {
  const row = rows[index];
  if (row === undefined) throw new Error(`no row ${String(index)}`);
  return row;
}

const upgradeOf = (item: string, index = 0) =>
  nth(
    itemData.itemUpgrades.filter((u) => u.item === item),
    index,
  );

describe('items and stickers', () => {
  it('a Gem Sticker gives +0.5 % each, capped at +75 % (Stickers rev 31650)', () => {
    const gem = stickerData.stickers.find((s) => s.id === 'gem');
    if (gem === undefined) throw new Error('no gem sticker');
    expect(stickerBonus(gem, 10)).toBe(5);
    expect(stickerBonus(gem, 150)).toBe(75);
    expect(stickerBonus(gem, 400)).toBe(75);
  });

  it('maxed upgrades reach the top of the item ranges (Items rev 32059)', () => {
    // Sushi 90-179 ticks: +42 workshop, +37 card at tier 4, +10 Forbidden Sushi.
    expect(
      90 +
        itemUpgradeBonus(upgradeOf('sushi', 0), 42) +
        itemUpgradeBonus(upgradeOf('sushi', 1), 4) +
        itemUpgradeBonus(upgradeOf('sushi', 2), 10),
    ).toBe(179);
    expect(itemUpgradeBonus(upgradeOf('sushi', 1), 2)).toBe(10);
    // Hamburger 3.00-8.64x: +0.12x per level, capped at +5.64x.
    const hamburger = upgradeOf('hamburger');
    expect(3 + itemUpgradeBonus(hamburger, 47)).toBeCloseTo(8.64, 12);
    expect(itemUpgradeBonus(hamburger, 100)).toBe(5.64);
    expect(itemUpgradeBonus(hamburger, 0)).toBe(0);
  });

  it('relics count up to their cap (Chests rev 32677)', () => {
    const pickaxe = nth(relicData.relics, 0); // uncapped
    const critChance = relicData.relics.find(
      (r) => r.id === 'common_relic_bomb_crit_chance',
    );
    expect(relicLevel(pickaxe, 5000)).toBe(5000);
    expect(critChance && relicLevel(critChance, 150)).toBe(100);
  });
});

describe('offline (Offline rev 31039)', () => {
  it('a 10 % chance of 3x counts as 1.2x', () => {
    expect(offlineCritMultiplier(0.1, 3)).toBeCloseTo(1.2, 12);
  });

  it('10,000 collected at 1 in 25,000 is a 40 % roll; 25,000 guarantees it', () => {
    expect(offlineDropChance(10000, 25000)).toBe(0.4);
    expect(offlineDropChance(25000, 25000)).toBe(1);
    expect(offlineDropChance(60000, 25000)).toBe(1);
  });

  it('one hour gives 0.3 Item Chests, doubled by Chronokeeper', () => {
    expect(offlineChests(1, false)).toEqual({
      itemChests: 0.3,
      relicChests: 0.1,
    });
    expect(offlineChests(1, true).itemChests).toBe(0.6);
  });

  it('caps offline time at 12 h, 24 h with Founder', () => {
    expect(offlineHours(30, false)).toBe(12);
    expect(offlineHours(30, true)).toBe(24);
    expect(offlineHours(5, false)).toBe(5);
  });

  it('star gains by follow mode', () => {
    expect(offlineStars(100, 0.5, 'wished')).toBe(50);
    expect(offlineStars(100, 0.5, 'none')).toBe(10);
    expect(offlineStars(100, 0.5, 'followed', 2)).toBe(30);
  });
});
