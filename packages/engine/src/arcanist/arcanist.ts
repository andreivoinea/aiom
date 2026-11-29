import { spellScaling } from '@aiom/data';

function checkRank(name: string, value: number, max: number): void {
  if (!Number.isInteger(value) || value < 0 || value > max) {
    throw new RangeError(
      `${name} ${String(value)} must be an integer in 0..${String(max)}`,
    );
  }
}

/**
 * Factor on a spell's duration and level-up chance at potency rank `potency`: 1 + 5% per rank
 * (Arcanist). It also scales the passive and active effects, see `spellEffectMultiplier`.
 */
export function spellPotencyMultiplier(potency: number): number {
  checkRank('potency', potency, spellScaling.maxPotency);
  return 1 + (potency * spellScaling.potencyGain) / 100;
}

/**
 * Factor on a spell's passive and active effects: 1 + 5% per spell level times 1 + 5% per potency
 * rank (Arcanist), before cards and Arcanist Spell Power.
 */
export function spellEffectMultiplier(level: number, potency: number): number {
  checkRank('level', level, spellScaling.maxLevel);
  return (
    (1 + (level * spellScaling.levelGain) / 100) *
    spellPotencyMultiplier(potency)
  );
}

/**
 * The N of the "1 in N" chance that a cast levels the spell up from `level`:
 * (level + 1) × 50 ÷ potency factor ÷ `levelUpMultiplier` (Arcanist).
 */
export function spellLevelUpOdds(
  level: number,
  potency: number,
  levelUpMultiplier = 1,
): number {
  checkRank('level', level, spellScaling.maxLevel - 1);
  if (!Number.isFinite(levelUpMultiplier) || levelUpMultiplier <= 0) {
    throw new RangeError(
      `levelUpMultiplier ${String(levelUpMultiplier)} must be finite and above 0`,
    );
  }
  return (
    ((level + 1) * spellScaling.levelUpBase) /
    spellPotencyMultiplier(potency) /
    levelUpMultiplier
  );
}
