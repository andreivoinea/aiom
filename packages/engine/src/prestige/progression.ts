import { roundHalfUp } from '../core/round';

function assertLevel(name: string, level: number, min: number): void {
  if (!Number.isInteger(level) || level < min) {
    throw new RangeError(
      `${name} must be an integer of at least ${String(min)}, got ${String(level)}`,
    );
  }
}

function assertMultiplier(multiplier: number): void {
  if (!Number.isFinite(multiplier) || multiplier < 0) {
    throw new RangeError(
      `multiplier must be finite and at least 0, got ${String(multiplier)}`,
    );
  }
}

/** Lowest player level that can Prestige (Prestige rev 29989). */
export const MIN_PRESTIGE_LEVEL = 20;

/**
 * Prestige Points for prestiging at `level` (Calculator:PrestigePoints rev 26408):
 * round(floor(12 × 1.084^(level − 10) × late) × multiplier), late = 1 + 0.05 × (level − 200)
 * above level 200, else 1; 0 below level 20, the Prestige article's minimum (rev 29989). The
 * article's formula omits the floor, which the calculator applies. `multiplier` is the export's
 * `prestige_point_multi`.
 */
export function prestigePoints(level: number, multiplier: number): number {
  assertLevel('level', level, 1);
  assertMultiplier(multiplier);
  if (level < MIN_PRESTIGE_LEVEL) return 0;
  const late = level > 200 ? 1 + 0.05 * (level - 200) : 1;
  return roundHalfUp(
    Math.floor(12 * 1.084 ** (level - 10) * late) * multiplier,
  );
}

/**
 * Prestige Points from a store Resource Pack: 0.7× (small) or 2.1× (large) the highest level
 * ever reached, times the current multiplier (Prestige rev 29989). The article gives no
 * rounding, so the value is unrounded.
 */
export function resourcePackPrestigePoints(
  size: 'small' | 'large',
  highestLevel: number,
  multiplier: number,
): number {
  assertLevel('highestLevel', highestLevel, 1);
  assertMultiplier(multiplier);
  return (size === 'small' ? 0.7 : 2.1) * highestLevel * multiplier;
}

/**
 * Experience needed to go from level 1 to `level` (Calculator:LevelExp rev 26406):
 * round((1.2^(level − 1) − 1) × 250). The Prestige article calls it the experience to the next
 * level, but the calculator's value is the running total.
 */
export function totalExperience(level: number): number {
  assertLevel('level', level, 1);
  return roundHalfUp((1.2 ** (level - 1) - 1) * 250);
}

/** Player level cap: 30, plus 5 per Obelisk defeated (Prestige rev 29989 "Level Cap"). */
export function levelCap(obeliskLevel: number): number {
  assertLevel('obeliskLevel', obeliskLevel, 0);
  return 30 + 5 * obeliskLevel;
}
