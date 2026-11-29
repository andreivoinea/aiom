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
 * Quest XP to go from rank `rank` to `rank + 1` (quests start at rank 1, so this is the article's
 * rank-r row): xpBase × xpScaling^(rank − 1), rounded down to a whole number and then to the
 * nearest multiple of 5 (Module:PetLevelChance).
 */
export function petQuestRankXp(
  xpBase: number,
  xpScaling: number,
  rank: number,
): number {
  checkPositive('xpBase', xpBase);
  checkPositive('xpScaling', xpScaling);
  checkInteger('rank', rank, 1);
  const whole = Math.floor(xpBase * xpScaling ** (rank - 1));
  const remainder = whole % 5;
  return remainder < 2.5 ? whole - remainder : whole + 5 - remainder;
}
