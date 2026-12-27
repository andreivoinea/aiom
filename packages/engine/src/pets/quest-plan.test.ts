import { Schema } from 'effect';
import { describe, expect, it } from 'vitest';
import {
  bunsQuestRequirementMultiplier,
  dinoQuest,
  dinoQuestPlan,
  dinoQuestRank,
  DinoQuestSettings,
  questRates,
  type QuestReading,
  questTotalXp,
} from './quest-plan';

const HOUR = 3_600_000;
const T0 = Date.UTC(2026, 11, 27);

const reading = (
  hours: number,
  rank: number,
  xp: number,
  build = 'A',
): QuestReading => ({ at: T0 + hours * HOUR, rank, xp, build });

describe('bunsQuestRequirementMultiplier', () => {
  it('lowers the requirement by the card line: −1%, −2%, −4% (Cards, Buns since 2.2.50)', () => {
    expect(bunsQuestRequirementMultiplier('none')).toBe(1);
    expect(bunsQuestRequirementMultiplier('standard')).toBeCloseTo(0.99, 12);
    expect(bunsQuestRequirementMultiplier('gilded')).toBeCloseTo(0.98, 12);
    expect(bunsQuestRequirementMultiplier('polychrome')).toBeCloseTo(0.96, 12);
  });
});

describe('questTotalXp', () => {
  it('adds every rank-up below the rank to the XP into it', () => {
    // Pets rev 32896: Dino rows 1–2 are 925 and 1,665 (925 × 1.8).
    expect(questTotalXp(dinoQuest, 0, 10)).toBe(10);
    expect(questTotalXp(dinoQuest, 2, 10)).toBe(925 + 1665 + 10);
  });

  it('rejects negative XP and a rank the quest lacks', () => {
    expect(() => questTotalXp(dinoQuest, 1, -1)).toThrow(RangeError);
    expect(() => questTotalXp(dinoQuest, 12, 0)).toThrow(RangeError);
    expect(() => questTotalXp(dinoQuest, 1.5, 0)).toThrow(RangeError);
  });
});

describe('questRates', () => {
  it('counts each gap for the later reading’s build, across a rank-up, newest build first', () => {
    // Rank 6 at −4% needs 30,205 (owner in-game): 20,900 → rank 7 with 95 is 9,305 + 95.
    const rates = questRates(
      dinoQuest,
      [reading(20, 7, 95, 'B'), reading(0, 6, 19_900), reading(10, 6, 20_900)],
      0.96,
    );
    expect(rates).toEqual([
      { build: 'B', hours: 10, xp: 9400, xpPerHour: 940 },
      { build: 'A', hours: 10, xp: 1000, xpPerHour: 100 },
    ]);
  });

  it('leaves out a gap with no time or lost XP, and counts one with no gain', () => {
    const rates = questRates(dinoQuest, [
      reading(0, 6, 1000),
      reading(0, 6, 1200),
      reading(5, 6, 1100),
      reading(10, 6, 1600),
      reading(20, 6, 1600),
    ]);
    // 1,200 → 1,100 is lost XP; 1,100 → 1,600 in 5 h, then nothing in 10 h.
    expect(rates).toEqual([
      { build: 'A', hours: 15, xp: 500, xpPerHour: 500 / 15 },
    ]);
  });
});

describe('dinoQuestPlan', () => {
  it('gives the XP left to each rank up to the cap from the latest reading', () => {
    // Owner in-game 2026-12-27: rank 6, 19,900 / 30,205 with a polychrome Buns card. Rows 8–10
    // × 0.96 are 54,363.14 → 54,365, 97,857.25 → 97,855 and 176,143.05 → 176,145.
    const plan = dinoQuestPlan({
      buns: 'polychrome',
      readings: [reading(-5, 6, 10_000), reading(0, 6, 19_900)],
    });
    expect(plan?.latest.xp).toBe(19_900);
    expect(plan?.need).toBe(30_205);
    expect(plan?.targets).toEqual([
      { rank: 7, xpLeft: 10_305 },
      { rank: 8, xpLeft: 64_670 },
      { rank: 9, xpLeft: 162_525 },
      { rank: 10, xpLeft: 338_670 },
    ]);
    expect(plan?.rates).toEqual([
      { build: 'A', hours: 5, xp: 9900, xpPerHour: 1980 },
    ]);
  });

  it('has no plan without a reading, and no rank-up at the cap', () => {
    expect(dinoQuestPlan({ buns: 'none', readings: [] })).toBeUndefined();
    const capped = dinoQuestPlan({
      buns: 'none',
      readings: [reading(0, 10, 0)],
    });
    expect(capped?.need).toBeUndefined();
    expect(capped?.targets).toEqual([]);
  });
});

describe('DinoQuestSettings', () => {
  it('refuses a rank above the top rank, an overlong build name and a 41st reading', () => {
    const ok = Schema.is(DinoQuestSettings);
    const many = (n: number) =>
      Array.from({ length: n }, (_, i) => reading(i, 1, 0));
    expect(ok({ buns: 'none', readings: many(40) })).toBe(true);
    expect(ok({ buns: 'none', readings: many(41) })).toBe(false);
    expect(ok({ buns: 'none', readings: [reading(0, 11, 0)] })).toBe(true);
    expect(ok({ buns: 'none', readings: [reading(0, 12, 0)] })).toBe(false);
    expect(
      ok({ buns: 'none', readings: [reading(0, 1, 0, 'x'.repeat(41))] }),
    ).toBe(false);
  });
});

describe('dinoQuestRank', () => {
  it('reads index 11 of pet_quest_array (Dino json_index 11)', () => {
    const ranks = [10, 7, 9, 6, 10, 10, 8, 7, 4, 7, 9, 6, 7, 7, 0, 0];
    expect(dinoQuestRank({ pet_quest_array: ranks })).toBe(6);
    expect(dinoQuestRank({})).toBeUndefined();
  });
});
