import { lootbugData, lootfrogData } from '@aiom/data';
import { describe, expect, it } from 'vitest';
import {
  gemsPerFreebieCooldown,
  gemsPerFreebieCooldownFits,
  lootbugBuffChances,
  lootbugBuffWeight,
  lootfrogRewardAmount,
  weightChance,
} from './lootbugs';

const buff = (id: string) => {
  const found = lootbugData.lootbugBuffs.find((b) => b.id === id);
  if (found === undefined) throw new Error(`no buff ${id}`);
  return found;
};

/** A late player: everything unlocked, OB 40, 80 % unbuffed auto-catch. */
const late = (id: string, menu?: string): number => {
  if (menu === 'Obelisk' && id === 'Level') return 40;
  if (id === 'Star Auto Catch Chance') return 80;
  return 1;
};
/** A fresh player: nothing unlocked. */
const fresh = (): number => 0;

describe('weighted buffs (Lootbugs rev 31651)', () => {
  it('a weight of 30 comes up twice as often as 15', () => {
    expect(weightChance(30, [30, 15]) / weightChance(15, [30, 15])).toBe(2);
    expect(() => weightChance(1, [0])).toThrow(RangeError);
  });

  it('weights follow requirements and weight changes', () => {
    expect(lootbugBuffWeight(buff('gem_item_chest'), fresh)).toBe(18);
    expect(lootbugBuffWeight(buff('gem_item_chest'), late)).toBe(14); // OB 37
    expect(lootbugBuffWeight(buff('free_2x_star_spawn_rate'), fresh)).toBe(0);
    expect(lootbugBuffWeight(buff('free_2x_star_spawn_rate'), late)).toBe(26);
    expect(lootbugBuffWeight(buff('free_100_percent_auto_catch'), late)).toBe(
      0,
    );
  });

  it('chances of a fresh free roll', () => {
    const chances = lootbugBuffChances(lootbugData.lootbugBuffs, 'free', fresh);
    // Gems 30, Item Chest 35, Relic Chest 5, 2x Ore 15, 2x Game Speed 15 of 100.
    expect(chances.get('free_item_chest')).toBeCloseTo(0.35, 12);
    expect(chances.get('free_cherry_charges')).toBe(0);
  });

  it('Cherry Charges weighs 20 or its later 0, as the caller picks: Gems 30/166 or 30/146', () => {
    const first = lootbugBuffChances(lootbugData.lootbugBuffs, 'free', late);
    expect(first.get('free_cherry_charges')).toBeCloseTo(20 / 166, 12);
    expect(first.get('free_gems')).toBeCloseTo(30 / 166, 12);
    const later = lootbugBuffChances(lootbugData.lootbugBuffs, 'free', late, {
      laterWeight: true,
    });
    expect(later.get('free_cherry_charges')).toBe(0);
    expect(later.get('free_gems')).toBeCloseTo(30 / 146, 12);
    // Buffs without a later weight keep their weight.
    expect(
      lootbugBuffWeight(buff('free_2x_star_spawn_rate'), late, {
        laterWeight: true,
      }),
    ).toBe(26);
  });

  it('keeps free Cherry Charges in the pool after Fishing unlocks, unlike the gem one', () => {
    // Owner in-game, 2026-11-29: free Cherry Charges still drop with Fishing unlocked. The gem
    // row's `20-0` drops to 0 then (Lootbugs rev 31651 footnote); the free row's isn't that.
    expect(late('Unlocked', 'Fishing')).toBe(1);
    expect(lootbugBuffWeight(buff('free_cherry_charges'), late)).toBe(20);
    expect(lootbugBuffWeight(buff('gem_cherry_bomb'), late)).toBe(0);
  });

  it('a late gem roll holds Archaeology Banked Seconds once: 8 of 140', () => {
    const chances = lootbugBuffChances(lootbugData.lootbugBuffs, 'gem', late);
    const arch = [...chances.keys()].filter((id) => id.includes('archaeology'));
    expect(arch).toEqual(['gem_archaeology_banked_seconds']);
    expect(chances.get('gem_archaeology_banked_seconds')).toBeCloseTo(
      8 / 140,
      12,
    );
  });
});

describe('gemsPerFreebieCooldown', () => {
  const defaults = {
    freebieGems: 5,
    freebieCooldown: 600,
    jackpotChance: 0,
    refreshChance: 0,
  };

  it('refuses freebie stats that would count endless or impossible gems', () => {
    // A refresh chance of 100% refreshes forever; a jackpot can't come more than always.
    expect(() =>
      gemsPerFreebieCooldown({ ...defaults, refreshChance: 100 }),
    ).toThrow(RangeError);
    expect(() =>
      gemsPerFreebieCooldown({ ...defaults, jackpotChance: 101 }),
    ).toThrow(RangeError);
    expect(() =>
      gemsPerFreebieCooldown({ ...defaults, freebieCooldown: 0 }),
    ).toThrow(RangeError);
    expect(() =>
      gemsPerFreebieCooldown({ ...defaults, freebieGems: Number.NaN }),
    ).toThrow(RangeError);
    expect(gemsPerFreebieCooldown(defaults)).toBe(5);
  });
});

describe('gemsPerFreebieCooldown Stonks Chance', () => {
  it("counts Stonks' 200 gems at the given chance, 1% when none is given", () => {
    const stonks = {
      freebieGems: 5,
      freebieCooldown: 600,
      jackpotChance: 0,
      refreshChance: 0,
      stonksMulti: 1,
    };
    // Store rev 31921: 1% for +200 gems by default.
    expect(gemsPerFreebieCooldown(stonks)).toBe(5 + 2);
    expect(gemsPerFreebieCooldown({ ...stonks, stonksChance: 3 })).toBe(5 + 6);
    expect(() =>
      gemsPerFreebieCooldown({ ...stonks, stonksChance: 100.5 }),
    ).toThrow(RangeError);
  });
});

describe('gemsPerFreebieCooldown too large to count', () => {
  it('refuses, rather than return Infinity, gems a cooldown past the largest number', () => {
    // 1e308 gems a freebie, every freebie a jackpot: 5 × 1e308 gems.
    const huge = {
      freebieGems: 1e308,
      freebieCooldown: 600,
      jackpotChance: 100,
      refreshChance: 0,
    };
    expect(gemsPerFreebieCooldownFits(huge)).toBe(false);
    expect(() => gemsPerFreebieCooldown(huge)).toThrow(RangeError);
    const fits = { ...huge, freebieGems: 1e307 };
    expect(gemsPerFreebieCooldownFits(fits)).toBe(true);
    expect(gemsPerFreebieCooldown(fits) / 5e307).toBeCloseTo(1, 12);
  });
});

describe('lootfrog rewards (Lootfrogs rev 32881)', () => {
  it('a golden frog at 2x loot and 2x golden still gives 3 Frogspawn', () => {
    const frogspawn = lootfrogData.lootfrogRewards.find(
      (r) => r.id === 'frogspawn',
    );
    expect(lootfrogRewardAmount(1, 2 * 2, frogspawn?.cap?.base)).toBe(3);
    expect(lootfrogRewardAmount(50, 2)).toBe(100);
  });
});
