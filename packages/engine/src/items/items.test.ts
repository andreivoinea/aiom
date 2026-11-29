import type { GoldenItem, ItemEffect } from '@aiom/data';
import { itemData, relicData, stickerData } from '@aiom/data';
import { describe, expect, it } from 'vitest';
import {
  itemEffectTimesUpgrade,
  itemUpgradeBonus,
  offlineChests,
  offlineCritMultiplier,
  offlineDropChance,
  offlineHours,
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

  it('Aphrodite Idols multiply the lollipop effect by 1 + 0.002 each (D40)', () => {
    // Owner in-game, 2026-11-29 (D38): +3.00% chance and 3.00x multi at 0 idols. Items rev 32059:
    // Rainbow tops out at 8.16 (860 idols, before the Arcanist +1,000 cap raise) and Golden at
    // 28.32 (1,860 idols, Archaeology rev 32882); the upgrade cap "+4.72x" is 1 + 3.72.
    const aphrodite = upgradeOf('rainbow_lollipop');
    const factor = (idols: number) => 1 + itemUpgradeBonus(aphrodite, idols);
    const gains = (effects: readonly { effect: { gain: number } }[] = []) =>
      effects.map((e) => e.effect.gain);
    const rainbow = itemData.items.find((i) => i.id === 'rainbow_lollipop');
    const golden: GoldenItem | undefined = itemData.goldenItems.find(
      (i) => i.id === 'golden_lollipop',
    );
    expect(gains(rainbow?.effects)).toEqual([3, 2]); // +3%, 3x
    expect(gains(golden?.effects)).toEqual([6, 5]); // +6%, 6x
    expect(3 * factor(0)).toBe(3);
    expect(3 * factor(860)).toBeCloseTo(8.16, 12);
    expect(6 * factor(1860)).toBeCloseTo(28.32, 12);
    expect(golden?.effects.map((e) => e.maxGain)).toEqual([28.32, 27.32]);
    expect(itemUpgradeBonus(aphrodite, 2000)).toBe(3.72);
  });

  it('itemEffectTimesUpgrade multiplies both lollipop effects by the Aphrodite factor', () => {
    // Items rev 32059: Rainbow +3.00-8.16% chance and 3.00-8.16x multi, the top at 860 idols, from
    // before the Arcanist +1,000 idol-cap raise (rev 32861); Golden +6-28.32% and 6-28.32x at the
    // 1,860 idol cap (Archaeology rev 32882). Rainbow at 1,860 is 3 × 4.72 = 14.16; adding the
    // bonus would give 3 + 3.72 = 6.72. Past the cap, 2,000 idols stay at 14.16 (uncapped: 15).
    const aphrodite = upgradeOf('rainbow_lollipop');
    const rainbow = itemData.items.find((i) => i.id === 'rainbow_lollipop');
    const golden = itemData.goldenItems.find((i) => i.id === 'golden_lollipop');
    const cases: [readonly ItemEffect[] | undefined, number, number][] = [
      [rainbow?.effects, 0, 3],
      [rainbow?.effects, 860, 8.16],
      [rainbow?.effects, 1860, 14.16],
      [rainbow?.effects, 2000, 14.16],
      [golden?.effects, 1860, 28.32],
    ];
    for (const [effects = [], idols, shown] of cases) {
      const sources = effects.map((e) =>
        itemEffectTimesUpgrade(e.effect, aphrodite, idols),
      );
      expect(sources.map((s) => [s.stat, s.operation])).toEqual([
        ['Rainbow Floor Chance', 'add'],
        ['Rainbow Floor Multiplier', 'multiply'],
      ]);
      for (const { value } of sources) expect(value).toBeCloseTo(shown, 12);
    }
  });

  it('itemEffectTimesUpgrade rejects a non-finite idol count', () => {
    const rainbow = itemData.items.find((i) => i.id === 'rainbow_lollipop');
    const chance = nth(rainbow?.effects ?? [], 0).effect;
    const aphrodite = upgradeOf('rainbow_lollipop');
    expect(() => itemEffectTimesUpgrade(chance, aphrodite, NaN)).toThrow(
      RangeError,
    );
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
});
