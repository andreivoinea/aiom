import { skillPointGemPrice, skills } from '@aiom/data';
import { Schema } from 'effect';
import { describe, expect, it } from 'vitest';
import { CostSpec } from '../core/cost';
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
});
