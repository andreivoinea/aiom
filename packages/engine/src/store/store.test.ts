import { founderData, storeData } from '@aiom/data';
import { describe, expect, it } from 'vitest';
import { requirementMet } from '../core/requirement';
import {
  founderDropsPerHourMultiplier,
  founderJackpotGems,
  founderJackpotRelicChests,
  founderTierEffect,
  giftCherryCharges,
  giftDropMultiplier,
  giftExpectedLootMultiplier,
  giftFuelRange,
  giftLootMultiplier,
  giftRollChance,
  supplyDropAmount,
} from './store';

function find<T>(rows: readonly T[], match: (row: T) => boolean): T {
  const row = rows.find(match);
  if (row === undefined) throw new Error('no such row');
  return row;
}

describe('gifts (Store rev 31921)', () => {
  const multiplier = (drop: string) =>
    find(storeData.giftMultipliers, (m) => m.drop === drop);

  it('drop multipliers', () => {
    expect(giftDropMultiplier(multiplier('Skill Bits'), 50)).toBe(5); // 1 + 50 × 0.08
    expect(giftDropMultiplier(multiplier('Gem Chest'), 70)).toBe(2);
    expect(giftDropMultiplier(multiplier('Gem Chest'), 69)).toBe(1);
    expect(giftDropMultiplier(multiplier('Idol Tokens'), 40, 2)).toBe(3);
  });

  it('the sticker roll caps at 150 stickers, 75 %', () => {
    const sticker = find(
      storeData.giftStackableRolls,
      (r) => r.id === 'super_stonks',
    );
    expect(giftRollChance(sticker, 100)).toBe(0.5);
    expect(giftRollChance(sticker, 150)).toBe(0.75);
    expect(giftRollChance(sticker, 400)).toBe(0.75);
  });

  it('all three rolls stack to the 1500x cap', () => {
    expect(giftLootMultiplier(['stonks', 'super_stonks', 'ultra_stonks'])).toBe(
      1500,
    );
    expect(giftLootMultiplier(['stonks'])).toBe(3);
    expect(giftLootMultiplier([])).toBe(1);
    // (1 + 0.05 × 2)(1 + 0)(1 + 0.0004 × 49)
    expect(giftExpectedLootMultiplier(0)).toBeCloseTo(1.12156, 12);
  });

  it('fuel and cherry charges', () => {
    expect(giftFuelRange(18)).toEqual({ min: 31, max: 51 });
    expect(giftFuelRange(10)).toEqual({ min: 30, max: 35 }); // 25 ± 10, at least 30
    expect(giftCherryCharges(42, 1, 1000)).toBe(11);
  });

  it('slot 11 leaves out Lasagna: 1 % plus 10 % from Lasagna gives 25-40 Item Chests', () => {
    const player = (id: string) =>
      id === 'Golden Ore Chance Without Lasagna'
        ? 1
        : id === 'Golden Ore Chance'
          ? 11
          : 0;
    const slot11 = storeData.giftRolls.filter(
      (r) =>
        r.slot === 11 &&
        r.requirement !== undefined &&
        requirementMet(r.requirement, player),
    );
    expect(slot11.map((r) => r.reward)).toEqual([
      { kind: 'resource', resource: 'Item Chests', min: 25, max: 40 },
    ]);
  });
});

describe('founder (Founder rev 32612)', () => {
  it('jackpots scale with Obelisk level and the Highest World Multiplier', () => {
    expect(founderJackpotGems(50, 3)).toBe(2200); // 1 × 4 × 550
    expect(founderJackpotGems(70, 4)).toBe(56250); // 3 × 25 × 750
    expect(founderJackpotRelicChests(50, 3)).toBe(640); // 4 × 160
    expect(() => founderJackpotGems(50, 5)).toThrow(RangeError);
  });

  it('a supply drop every 36 minutes at tier 13', () => {
    const [interval] = founderData.founderTiers;
    expect(interval && founderTierEffect(interval, 13)).toBe(36);
    expect(interval && founderTierEffect(interval, 1)).toBe(60);
  });

  it('reproduces the stated drops-per-hour multiplier of every tier', () => {
    for (const t of founderData.founderTiers) {
      expect(founderDropsPerHourMultiplier(t.tier)).toBeCloseTo(
        t.dropsPerHourMultiplier,
        3,
      );
    }
  });

  it('supply drop amounts', () => {
    const drop = (id: string) =>
      find(founderData.supplyDrops, (d) => d.id === id);
    expect(supplyDropAmount(drop('gems'), { worldsUnlocked: 4 })).toBe(40);
    expect(
      supplyDropAmount(drop('cherry_charges'), {
        worldsUnlocked: 1,
        obeliskLevel: 5,
      }),
    ).toBe(50); // 25, raised to the minimum of 50
    expect(
      supplyDropAmount(drop('archaeology_banked_seconds'), {
        worldsUnlocked: 1,
        highestStage: 100,
      }),
    ).toBe(350);
    expect(
      supplyDropAmount(drop('fishing_ticks'), {
        worldsUnlocked: 2,
        fishingTickSeconds: 60,
      }),
    ).toBe(5);
  });
});
