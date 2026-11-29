import { skillPointGemPrice, skills } from '@aiom/data';
import { Schema } from 'effect';
import { describe, expect, it } from 'vitest';
import { CostSpec, cumulativeCost } from '../core/cost';
import { skillLevelCost } from './skill-tree';

function cost(id: string): CostSpec {
  const found = skills.find((s) => s.id === id);
  if (found === undefined) throw new Error(`no skill ${id}`);
  return found.cost;
}

describe('skill costs', () => {
  it('decodes every skill cost spec', () => {
    for (const s of skills) {
      expect(
        () => Schema.decodeUnknownSync(CostSpec)(s.cost),
        s.id,
      ).not.toThrow();
    }
  });

  it('rounds the compounded series, as the article prices each level', () => {
    // Skill-Tree rev 32714: 950, 1188, 1484 (rounding every step would give 1485 at level 3) and
    // Anyone Up Lootin' They Bugs 225, 281, 352 (every step: 351).
    const stars = cost('why_are_there_stars_in_my_mining_game');
    expect([1, 2, 3].map((l) => skillLevelCost(stars, l, 1).points)).toEqual([
      950, 1188, 1484,
    ]);
    const bugs = cost('anyone_up_lootin_they_bugs');
    expect(skillLevelCost(bugs, 3, 1).points).toBe(352);
    expect(() => skillLevelCost(bugs, 4, 1)).toThrow(RangeError);
  });

  it('prices a skill point at 125 gems', () => {
    // Skill-Tree rev 32714: skill points cost 125 gems in the Store; Motley School level 3 is 156.
    expect(
      skillLevelCost(cost('motley_school'), 3, skillPointGemPrice),
    ).toEqual({ points: 156, gems: 19_500 });
    expect(() => skillLevelCost(cost('motley_school'), 1, 0)).toThrow(
      RangeError,
    );
  });

  it("reproduces the article's Trivia totals", () => {
    // Skill-Tree rev 32714, Trivia: 233,625 skill points for every skill; 18,814 without Portal
    // Schmortal, Straight Outta Yanille, Mess With The Bull, Look Mom, No Hands! and Fronks.
    // Rounding every step instead would give 233,630 / 18,819.
    const big = new Set([
      'portal_schmortal',
      'straight_outta_yanille',
      'mess_with_the_bull',
      'look_mom_no_hands',
      'fronks',
    ]);
    const total = (list: typeof skills) =>
      list.reduce(
        (sum, s) =>
          sum +
          (cumulativeCost(s.cost, 0, s.cost.maxLevel)['Skill Points'] ?? 0),
        0,
      );
    expect(total(skills)).toBe(233_625);
    expect(total(skills.filter((s) => !big.has(s.id)))).toBe(18_814);
  });
});
