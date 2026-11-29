import { roundHalfUp } from '../core/round';

// Obelisk rev 32644, "Obelisk Base Armor/Health Calculation": both grow ×2.8 per level up to
// OB60; from OB61 a second factor joins (armor ×9.5, health ×30 per level), so OB61 is the first
// level with both. The article's formulas round; its CostTables floor, which differs on some
// levels (OB4 armor: 219.52 → formula 220, table 219). The formulas are used here.

const LAST_EARLY_LEVEL = 60;

function assertObeliskLevel(level: number): void {
  if (!Number.isInteger(level) || level < 1) {
    throw new RangeError(
      `Obelisk level must be an integer of at least 1, got ${String(level)}`,
    );
  }
}

function base(level: number, first: number, lateFactor: number): number {
  const early = Math.min(level, LAST_EARLY_LEVEL + 1) - 1;
  const late = Math.max(0, level - LAST_EARLY_LEVEL);
  return roundHalfUp(first * 2.8 ** early * lateFactor ** late);
}

/**
 * Obelisk base armor before reductions. OB1 is 5, half of what the formula gives (the article's
 * prose and its CostTable agree; its formula alone would give 10). Throws a RangeError unless
 * `level` is an integer ≥ 1.
 */
export function obeliskBaseArmor(level: number): number {
  assertObeliskLevel(level);
  return level === 1 ? 5 : base(level, 10, 9.5);
}

/** Obelisk base health. Throws a RangeError unless `level` is an integer ≥ 1. */
export function obeliskBaseHealth(level: number): number {
  assertObeliskLevel(level);
  return base(level, 100_000, 30);
}
