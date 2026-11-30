/** Craft chance stats in percentage points (25 = 25%). Missing chances are 0. */
export interface CraftChances {
  readonly double?: number;
  readonly triple?: number;
  readonly x5?: number;
  readonly x10?: number;
  readonly x20?: number;
  readonly x100?: number;
}

const MULTIPLES = [
  ['double', 2],
  ['triple', 3],
  ['x5', 5],
  ['x10', 10],
  ['x20', 20],
  ['x100', 100],
] as const;

function probability(points: number, name: string): number {
  if (!Number.isFinite(points) || points < 0) {
    throw new RangeError(
      `${name} must be a finite chance >= 0, got ${String(points)}`,
    );
  }
  return Math.min(points / 100, 1);
}

/**
 * Average bar multiplier of one craft (Craft "Craft Chance"): each n× roll is independent, so
 * the average is Π (1 + (n − 1)·pₙ). A chance above 100% counts as 100%.
 */
export function expectedCraftMultiplier(chances: CraftChances): number {
  return MULTIPLES.reduce(
    (product, [name, n]) =>
      product * (1 + (n - 1) * probability(chances[name] ?? 0, name)),
    1,
  );
}

/**
 * Average bars per craft: the craft multiplier × 1/(1 − p_free) (free crafts chain as a geometric
 * series) × the Bar Card multiplier. Free Craft Chance must stay below 100%.
 */
export function expectedBarsPerCraft(
  chances: CraftChances,
  freeCraftChance: number,
  barCardMultiplier = 1,
): number {
  const free = probability(freeCraftChance, 'freeCraftChance');
  if (free >= 1) {
    throw new RangeError('freeCraftChance must be below 100');
  }
  if (!Number.isFinite(barCardMultiplier) || barCardMultiplier < 0) {
    throw new RangeError(
      `barCardMultiplier must be finite and >= 0, got ${String(barCardMultiplier)}`,
    );
  }
  return (expectedCraftMultiplier(chances) / (1 - free)) * barCardMultiplier;
}
