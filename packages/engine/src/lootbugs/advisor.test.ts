import { lootbugData } from '@aiom/data';
import { describe, expect, it } from 'vitest';
import { timedBuffs } from '../buffs/buffs';
import {
  type LootbugAdvice,
  type LootbugAdvisorInputs,
  lootbugAdvice,
  lootbugAdviceFits,
  lootbugBuffCountsBlueCowsOnly,
  lootbugBuffIsTimed,
  type LootbugChestStats,
  type LootbugSpeedStats,
  lowestLootbugGemCost,
} from './advisor';

/** One player's advisor stats, flat; `inputs` groups them. */
type Stats = LootbugSpeedStats &
  LootbugChestStats & { readonly gemCostReduction: number };
const inputs = ({
  gemCostReduction,
  itemsPerChest,
  itemDurationMulti,
  ...speed
}: Stats): LootbugAdvisorInputs => ({
  gemCostReduction,
  speed,
  itemChests: { itemsPerChest, itemDurationMulti },
});

/**
 * Calculator:LootbugSpeed rev 30835's defaults (5 gems a freebie, 600 s cooldown, no jackpot,
 * refresh or Stonks), with no cost reduction, base multipliers and the 1 item per chest a player
 * starts with (Chests rev 32677).
 */
const base: Stats = {
  gemCostReduction: 0,
  lootbugLootMulti: 1,
  itemsPerChest: 1,
  itemDurationMulti: 1,
  freebieGems: 5,
  freebieCooldown: 600,
  jackpotChance: 0,
  refreshChance: 0,
};
const advise = (changes: Partial<Stats>) =>
  lootbugAdvice(inputs({ ...base, ...changes }));
const option = (advice: LootbugAdvice, id: string) => {
  const found = advice.options.find((o) => o.id === id);
  if (found === undefined) throw new Error(`no option ${id}`);
  return found;
};

describe('lootbugAdvice prices', () => {
  it('prices each gem buff at its cost: 15, 25 or 35 gems (Lootbugs rev 31651)', () => {
    const advice = advise({});
    expect(option(advice, 'gem_item_chest').price).toBe(15);
    expect(option(advice, 'gem_2x_star_spawn_rate').price).toBe(25);
    expect(option(advice, 'gem_fishing_ticks').price).toBe(35);
    expect(lowestLootbugGemCost).toBe(15);
  });

  it('takes the Lootbug Gem Cost Reduction off: 15 − 2 − 1 − 1 = 11', () => {
    // Guides/Gem Spending Guide rev 32980: 15 gems by default, 2 less from the Whale Pet Skin, 1
    // from Saving for a Rainy Day, 1 from 6 Miner Skins.
    const advice = advise({ gemCostReduction: 2 + 1 + 1 });
    expect(option(advice, 'gem_2x_game_speed').price).toBe(11);
    expect(option(advice, 'gem_100_percent_auto_catch').price).toBe(21);
    expect(option(advice, 'gem_fishing_ticks').price).toBe(31);
  });

  it('lists every gem buff once, in the page order', () => {
    const gemIds = lootbugData.lootbugBuffs
      .filter((b) => b.kind === 'gem')
      .map((b) => b.id);
    expect(advise({}).options.map((o) => o.id)).toEqual(gemIds);
    expect(gemIds).toHaveLength(11);
  });
});

describe('lootbugAdvice gems back', () => {
  it("2x Game Speed brings back the calculator's 5 gems at its defaults (Calculator:LootbugSpeed rev 30835)", () => {
    const advice = advise({});
    expect(option(advice, 'gem_2x_game_speed').gems).toEqual({
      back: 5,
      net: -10,
    });
    expect(advice.speed).toEqual({ seconds: 600, freebies: 1, gems: 5 });
  });

  it('2x Game Speed follows the calculator: Loot Multiplier, jackpot, refresh and Stonks', () => {
    // 600 × 2 / 600 = 2 freebies × (5 + 25% × 5 × 4 + 1% × 200 × 1) / (1 − 50%) = 2 × 24.
    const advice = advise({
      lootbugLootMulti: 2,
      jackpotChance: 25,
      refreshChance: 50,
      stonksMulti: 1,
    });
    expect(advice.gemsPerFreebieCooldown).toBe(24);
    expect(option(advice, 'gem_2x_game_speed').gems).toEqual({
      back: 48,
      net: 33,
    });
  });

  it('Item Chests bring back their Blue Cows: 3 chests × 0.2% × 5 gems = 0.03 at base', () => {
    // Lootbugs rev 31651: +3 Item Chests. Items rev 32059: Blue Cow is 0.2% of chest items and
    // gives 2x Game Speed for 10:00, the calculator's 600 s.
    const advice = advise({});
    expect(advice.itemChests).toEqual({
      chests: 3,
      items: 3,
      blueCows: 0.006,
      blueCowSeconds: 600,
      gemsPerBlueCow: 5,
      gems: 0.03,
    });
    expect(option(advice, 'gem_item_chest').gems).toEqual({
      back: 0.03,
      net: 0.03 - 15,
    });
  });

  it('multiplies the chests by Loot Multiplier, the items by Items Contained In Chests, Blue Cow time by Item Duration', () => {
    // Chests rev 32677: up to 18 items per chest. Lootbugs: rewards × Lootbug Loot Multiplier.
    // Items: Blue Cow's base duration leaves out Item Duration Multiplier.
    const { itemChests } = advise({
      lootbugLootMulti: 2,
      itemsPerChest: 18,
      itemDurationMulti: 2,
    });
    expect(itemChests?.chests).toBe(6);
    expect(itemChests?.items).toBe(108);
    expect(itemChests?.blueCows).toBeCloseTo(0.216, 12);
    expect(itemChests?.blueCowSeconds).toBe(1200);
    expect(itemChests?.gemsPerBlueCow).toBe(10);
    expect(itemChests?.gems).toBeCloseTo(2.16, 12);
  });

  it('gives no gems back for buffs whose gems the wiki gives no way to count, and says why', () => {
    const gems = new Map(advise({}).options.map((o) => [o.id, o.gems]));
    expect(gems.get('gem_10x_bomb_recharge')).toEqual({
      notComputed: 'bomb-shots',
    });
    expect(gems.get('gem_cherry_bomb')).toEqual({ notComputed: 'bomb-shots' });
    for (const id of [
      'gem_relic_chest',
      'gem_2x_ore_income',
      'gem_3x_vein_spawn_rate',
      'gem_2x_star_spawn_rate',
      'gem_100_percent_auto_catch',
      'gem_archaeology_banked_seconds',
      'gem_fishing_ticks',
    ]) {
      expect(gems.get(id)).toEqual({ notComputed: 'no-gems' });
    }
  });
});

describe("lootbugAdvice without an estimate's stats", () => {
  it('prices every gem buff from the reduction alone, and says which estimates it left out', () => {
    // In-game check, 2026-11-30: the reduction of 3 comes off every gem buff, 12, 22 and 32 gems.
    const advice = lootbugAdvice({ gemCostReduction: 3 });
    expect(advice.options.map((o) => o.price)).toEqual([
      12, 12, 12, 12, 12, 12, 12, 22, 22, 22, 32,
    ]);
    expect(option(advice, 'gem_2x_game_speed').gems).toEqual({
      unestimated: 'speed',
    });
    expect(option(advice, 'gem_item_chest').gems).toEqual({
      unestimated: 'itemChests',
    });
    expect(option(advice, 'gem_fishing_ticks').gems).toEqual({
      notComputed: 'no-gems',
    });
    expect(advice).not.toHaveProperty('speed');
    expect(advice).not.toHaveProperty('itemChests');
    expect(advice.assumptions).toEqual([]);
  });

  it('estimates 2x Game Speed without the Item Chests stats', () => {
    const advice = lootbugAdvice({ ...inputs(base), itemChests: undefined });
    expect(option(advice, 'gem_2x_game_speed').gems).toEqual({
      back: 5,
      net: -10,
    });
    expect(option(advice, 'gem_item_chest').gems).toEqual({
      unestimated: 'itemChests',
    });
    expect(advice.assumptions).not.toContain('blue-cow-duration');
  });
});

describe('lootbugAdvice assumptions', () => {
  it('lists only those that apply to the stats', () => {
    expect(advise({}).assumptions).toEqual([
      'rates-as-given',
      'freebies-only',
      'blue-cow-duration',
      'chest-chance-rounded',
    ]);
    expect(
      advise({
        gemCostReduction: 3,
        stonksMulti: 2.4,
        lootbugLootMulti: 1.91664,
      }).assumptions,
    ).toEqual([
      'rates-as-given',
      'freebies-only',
      'stonks-as-calculator',
      'blue-cow-duration',
      'chest-chance-rounded',
      'loot-rounding',
    ]);
  });

  it("assumes nothing about a 2x Game Speed timer, the lootbug's or a Blue Cow's", () => {
    // In-game check, 2026-11-30: the lootbug's timer runs at the game speed without its 2x, and a
    // second 2x Game Speed adds its time. A Blue Cow's 2x adds to the same timer.
    const speedOnly = lootbugAdvice({ ...inputs(base), itemChests: undefined });
    expect(speedOnly.assumptions).toEqual(['rates-as-given', 'freebies-only']);
    expect(advise({}).assumptions).toEqual([
      ...speedOnly.assumptions,
      'blue-cow-duration',
      'chest-chance-rounded',
    ]);
  });

  it('assumes loot rounding only when the chests are not a whole number', () => {
    expect(advise({ lootbugLootMulti: 2 }).assumptions).not.toContain(
      'loot-rounding',
    );
    expect(advise({ lootbugLootMulti: 1.5 }).assumptions).toContain(
      'loot-rounding',
    );
  });
});

describe('lootbugAdvice guards', () => {
  it('rejects a value that is not a finite number ≥ 0', () => {
    for (const key of [
      'gemCostReduction',
      'lootbugLootMulti',
      'itemsPerChest',
      'itemDurationMulti',
      'freebieGems',
      'freebieCooldown',
      'jackpotChance',
      'refreshChance',
      'stonksMulti',
    ] as const) {
      for (const bad of [-1, Number.NaN, Infinity]) {
        expect(() => advise({ [key]: bad })).toThrow(RangeError);
      }
    }
  });

  it('rejects a reduction that would make the cheapest buff free', () => {
    expect(() => advise({ gemCostReduction: 15 })).toThrow(RangeError);
    expect(
      option(advise({ gemCostReduction: 14.5 }), 'gem_item_chest').price,
    ).toBe(0.5);
  });

  it('rejects a cooldown of 0, a jackpot above 100% and a refresh of 100%', () => {
    expect(() => advise({ freebieCooldown: 0 })).toThrow(RangeError);
    expect(() => advise({ jackpotChance: 100.5 })).toThrow(RangeError);
    expect(() => advise({ refreshChance: 100 })).toThrow(RangeError);
    expect(advise({ jackpotChance: 100 }).gemsPerFreebieCooldown).toBe(25);
    expect(advise({ refreshChance: 99 }).gemsPerFreebieCooldown).toBeCloseTo(
      500,
      9,
    );
  });

  it('says when the gems are too large to count, and refuses to count them', () => {
    expect(lootbugAdviceFits(inputs(base))).toBe(true);
    expect(
      lootbugAdviceFits(inputs({ ...base, lootbugLootMulti: 1e300 })),
    ).toBe(true);
    for (const changes of [
      { lootbugLootMulti: 1e308 },
      { itemsPerChest: 1e308 },
      { itemDurationMulti: 1e308 },
      { freebieGems: 1e308, jackpotChance: 100 },
    ]) {
      expect(lootbugAdviceFits(inputs({ ...base, ...changes }))).toBe(false);
      expect(() => advise(changes)).toThrow(RangeError);
    }
  });
});

describe('lootbugAdvice with permanent buffs (D49)', () => {
  it('counts a permanent 2x Game Speed whose estimates would be too large to count', () => {
    const speed = timedBuffs.filter((b) => b.id === '2x_game_speed');
    const huge = {
      ...inputs({ ...base, gemCostReduction: 3, lootbugLootMulti: 1e308 }),
      permanent: speed,
    };
    expect(lootbugAdviceFits(huge)).toBe(true);
    expect(option(lootbugAdvice(huge), 'gem_2x_game_speed').gems).toEqual({
      back: 0,
      net: -12,
    });
  });

  it('counts 0 gems for a permanent 2x Game Speed and its Blue Cows, without their stats', () => {
    // The time a purchase adds is never reached, whatever the freebie stats are.
    const speed = timedBuffs.filter((b) => b.id === '2x_game_speed');
    const advice = lootbugAdvice({ gemCostReduction: 3, permanent: speed });
    expect(option(advice, 'gem_2x_game_speed').gems).toEqual({
      back: 0,
      net: -12,
    });
    expect(option(advice, 'gem_item_chest').gems).toEqual({
      back: 0,
      net: -12,
    });
  });
});

describe('lootbugBuffIsTimed', () => {
  it('tells a timed gem buff from a resource (Lootbugs rev 31651)', () => {
    expect(lootbugBuffIsTimed('gem_2x_game_speed')).toBe(true);
    expect(lootbugBuffIsTimed('gem_item_chest')).toBe(false);
    expect(lootbugBuffIsTimed('gem_cherry_bomb')).toBe(false);
  });
});

describe('lootbugBuffCountsBlueCowsOnly', () => {
  it('marks only Item Chests, whose gems back count their Blue Cows (D48)', () => {
    expect(lootbugBuffCountsBlueCowsOnly('gem_item_chest')).toBe(true);
    expect(lootbugBuffCountsBlueCowsOnly('gem_2x_game_speed')).toBe(false);
  });
});
