import { pets, petQuests } from '@aiom/data';
import { describe, expect, it } from 'vitest';
import { petLevelUpOdds, petQuestRankXp } from './pets';

function pet(id: string) {
  const found = pets.find((p) => p.id === id);
  if (found === undefined) throw new Error(`no pet ${id}`);
  return found;
}

function quest(pet: string) {
  const found = petQuests.find((q) => q.pet === pet);
  if (found === undefined) throw new Error(`no quest for ${pet}`);
  return found;
}

describe('petLevelUpOdds', () => {
  it('grows by the base odds per level', () => {
    // Pets rev 32896, Leveling: Crab (base 5000) level 2 is 1/5000, level 25 is 1/120000.
    const crab = pet('crab');
    expect(petLevelUpOdds(crab.levelUpOdds, 2)).toBe(5000);
    expect(petLevelUpOdds(crab.levelUpOdds, 25)).toBe(120_000);
    expect(() => petLevelUpOdds(crab.levelUpOdds, 1)).toThrow(RangeError);
    expect(() => petLevelUpOdds(0, 2)).toThrow(RangeError);
  });
});

describe('petQuestRankXp', () => {
  it('rounds down, then to the nearest 5', () => {
    // Pets rev 32896, Pet Quest XP Requirements: Crab 25 × 2^(r − 1); Dwarf 350 × 1.8^(r − 1)
    // gives 1134 at row 3, shown as 1135, and 2041.2 at row 4, shown as 2040. Rank r reads row
    // r + 1.
    const crab = quest('crab');
    expect(petQuestRankXp(crab, 1)).toBe(50);
    expect(petQuestRankXp(crab, 10)).toBe(25_600);
    const dwarf = quest('dwarf');
    expect(petQuestRankXp(dwarf, 2)).toBe(1135);
    expect(petQuestRankXp(dwarf, 3)).toBe(2040);
    // A quest starts at rank 0 (owner in-game, D40), which reads row 1.
    expect(petQuestRankXp(crab, 0)).toBe(25);
    expect(() => petQuestRankXp(crab, -1)).toThrow(RangeError);
  });

  it('gives the XP from rank r to r + 1 as row r + 1, less the requirement reduction', () => {
    // Owner in-game, 2026-11-29 (D38): Crab rank 8 needs 6,145 XP and Dwarf rank 4 needs 3,525.
    // Rows 9 and 5 are 6,400 and 3,674.16; × 0.96 (−4% Pet Quest Req) before rounding gives
    // 6,144 → 6,145 and 3,527.19 → 3,525 (rounding first would give 3,530).
    const crab = quest('crab');
    expect(petQuestRankXp(crab, 8)).toBe(6400);
    expect(petQuestRankXp(crab, 8, 0.96)).toBe(6145);
    const dwarf = quest('dwarf');
    expect(petQuestRankXp(dwarf, 4)).toBe(3675);
    expect(petQuestRankXp(dwarf, 4, 0.96)).toBe(3525);
  });

  it('rejects a requirement multiplier of 0', () => {
    expect(() => petQuestRankXp(quest('crab'), 1, 0)).toThrow(RangeError);
  });

  it('reads row 1 from xpBase and has no rank-up from the top rank', () => {
    // Pets rev 32896, Pet Quest XP Requirements: row 1 (the XP to reach rank 1) is Crab 25 and
    // Dwarf 350; the rows stop at 11 (maxlevel), the top rank, so rank 10 is the last rank-up.
    const crab = quest('crab');
    expect([crab.xpBase, quest('dwarf').xpBase]).toEqual([25, 350]);
    expect(petQuestRankXp(crab, crab.maxRank - 1)).toBe(25_600);
    expect(() => petQuestRankXp(crab, crab.maxRank)).toThrow(RangeError);
  });

  it('rejects a maxRank that is not a whole number', () => {
    // Rank 11 is below 11.5 and no comparison with NaN holds, so both would read row 12.
    const crab = quest('crab');
    expect(() => petQuestRankXp({ ...crab, maxRank: 11.5 }, 11)).toThrow(
      RangeError,
    );
    expect(() => petQuestRankXp({ ...crab, maxRank: NaN }, 11)).toThrow(
      RangeError,
    );
  });

  it('rounds to the nearest 5 without a floor, a tie down', () => {
    // Owner in-game, 2026-12-27: Dino rank 6 needs 30,205 at 0.96. Row 7 is 925 × 1.8^6 =
    // 31,461.31; × 0.96 = 30,202.85 → 30,205, where Module:PetLevelChance's floor first gives
    // 30,202 → 30,200. So Axolotl row 3, 250 × 1.8^2 × 0.96 = 777.6, gives 780 (the module: 775).
    // Ties go down, as the module's floor gives: Butterfly row 2 (15 × 1.5 = 22.5) → 20,
    // Happy-Bot row 3 (337.5) → 335 and Mr Nibbles row 4 (1,687.5) → 1,685.
    // Dwarf row 7 × 0.96 = 11,428.11 → 11,430.
    expect(petQuestRankXp(quest('dino'), 6, 0.96)).toBe(30_205);
    expect(petQuestRankXp(quest('axolotl'), 2, 0.96)).toBe(780);
    expect(petQuestRankXp(quest('butterfly'), 1)).toBe(20);
    expect(petQuestRankXp(quest('happy_bot'), 2)).toBe(335);
    expect(petQuestRankXp(quest('mr_nibbles'), 3)).toBe(1685);
    expect(petQuestRankXp(quest('dwarf'), 6, 0.96)).toBe(11_430);
  });
});
