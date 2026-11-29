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
    // gives 1134 at rank 3, shown as 1135, and 2041.2 at rank 4, shown as 2040.
    const crab = quest('crab');
    expect(petQuestRankXp(crab.xpBase, crab.xpScaling, 1)).toBe(25);
    expect(petQuestRankXp(crab.xpBase, crab.xpScaling, 11)).toBe(25_600);
    const dwarf = quest('dwarf');
    expect(petQuestRankXp(dwarf.xpBase, dwarf.xpScaling, 3)).toBe(1135);
    expect(petQuestRankXp(dwarf.xpBase, dwarf.xpScaling, 4)).toBe(2040);
    expect(() => petQuestRankXp(25, 2, 0)).toThrow(RangeError);
  });

  it('gives the XP from rank r to r + 1', () => {
    // Pets rev 32896: "Quests start at rank 1", so the rank-1 row (Dwarf 350) is the first rank-up.
    // A Dwarf quest at rank 3 needs its rank-3 row, 1,135 XP, to reach rank 4 (not 2,040).
    const dwarf = quest('dwarf');
    expect(petQuestRankXp(dwarf.xpBase, dwarf.xpScaling, 1)).toBe(350);
    expect(petQuestRankXp(dwarf.xpBase, dwarf.xpScaling, 3)).toBe(1135);
  });
});
