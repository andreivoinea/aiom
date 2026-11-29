import { lootbugData, lootfrogData } from '@aiom/data';
import { describe, expect, it } from 'vitest';
import {
  lootbugBuffChances,
  lootbugBuffWeight,
  lootbugRewardAmount,
  lootbugSpeedGems,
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
});

describe('lootbug rewards', () => {
  it('Archaeology Banked Seconds: 2 × Highest Stage + 6, 406 at the stage-200 cap', () => {
    const { reward } = buff('gem_archaeology_banked_seconds_ascended');
    if (reward.kind !== 'resource') throw new Error('resource reward expected');
    expect(lootbugRewardAmount(reward, 200)).toBe(406);
    expect(lootbugRewardAmount(reward, 350)).toBe(406);
    expect(lootbugRewardAmount(reward, 50)).toBe(106);
  });

  it('gems per 2x speed lootbug: 5 at the calculator defaults (Calculator:LootbugSpeed rev 30835)', () => {
    const defaults = {
      freebieGems: 5,
      freebieCooldown: 600,
      lootbugLootMulti: 1,
      jackpotChance: 0,
      refreshChance: 0,
    };
    expect(lootbugSpeedGems(defaults)).toBe(5);
    expect(
      lootbugSpeedGems({
        ...defaults,
        jackpotChance: 25,
        refreshChance: 50,
        stonksMulti: 1,
      }),
    ).toBe(24); // (5 + 5 + 2) / 0.5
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
