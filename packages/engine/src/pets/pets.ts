import type { PetQuest } from '@aiom/data';

function checkInteger(name: string, value: number, minimum: number): void {
  if (!Number.isInteger(value) || value < minimum) {
    throw new RangeError(
      `${name} ${String(value)} must be an integer ≥ ${String(minimum)}`,
    );
  }
}

function checkPositive(name: string, value: number): void {
  if (!Number.isFinite(value) || value <= 0) {
    throw new RangeError(`${name} ${String(value)} must be above 0`);
  }
}

/**
 * Base odds (`1 in N` per trigger) that a pet levels up to `newLevel`: (newLevel − 1) ×
 * `levelUpOdds`, before Pet Level Up Chance bonuses (Module:PetLevelChance). Level 1 is bought.
 */
export function petLevelUpOdds(levelUpOdds: number, newLevel: number): number {
  checkPositive('levelUpOdds', levelUpOdds);
  checkInteger('newLevel', newLevel, 2);
  return (newLevel - 1) * levelUpOdds;
}

/**
 * Quest XP to go from rank `rank` to `rank + 1`: the article's row `rank + 1` (row r is the XP to
 * reach rank r), xpBase × xpScaling^rank × `requirementMultiplier`, rounded down to a whole number
 * and then to the nearest multiple of 5 (Module:PetLevelChance). `requirementMultiplier` is the
 * Pet Quest Req reduction (Buns Misc card, −4% → 0.96); it applies before both roundings (owner
 * in-game, D38: Crab rank 8 needs 6,145 and Dwarf rank 4 needs 3,525 at 0.96). The article's rows
 * stop at `maxRank`, which has no rank-up, so `rank` runs from 0 to `maxRank` − 1: a quest starts
 * at rank 0, which already gives its bonus (owner in-game, D40), and needs row 1 to rank up.
 * Anything else throws a RangeError.
 */
export function petQuestRankXp(
  quest: Pick<PetQuest, 'xpBase' | 'xpScaling' | 'maxRank'>,
  rank: number,
  requirementMultiplier = 1,
): number {
  const { xpBase, xpScaling, maxRank } = quest;
  checkPositive('xpBase', xpBase);
  checkPositive('xpScaling', xpScaling);
  checkInteger('rank', rank, 0);
  checkInteger('maxRank', maxRank, 1);
  if (rank >= maxRank) {
    throw new RangeError(
      `rank ${String(rank)} must be below maxRank ${String(maxRank)}`,
    );
  }
  checkPositive('requirementMultiplier', requirementMultiplier);
  const whole = Math.floor(xpBase * xpScaling ** rank * requirementMultiplier);
  const remainder = whole % 5;
  return remainder < 2.5 ? whole - remainder : whole + 5 - remainder;
}
