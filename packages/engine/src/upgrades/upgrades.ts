function assertLevel(level: number, min: number): void {
  if (!Number.isInteger(level) || level < min) {
    throw new RangeError(
      `level ${String(level)} must be an integer >= ${String(min)}`,
    );
  }
}

/** Base Pickaxe Damage from Upgrade Pickaxe at `level`: (level + 1)(level + 2) / 2 (Upgrades). */
export function upgradePickaxeBaseDamage(level: number): number {
  assertLevel(level, 0);
  return ((level + 1) * (level + 2)) / 2;
}

/** Levels priced linearly before the ×1.3 growth starts. */
const LINEAR_LEVELS = 10;
const GROWTH = 1.3;

/**
 * Cost of World Upgrade level `level` (Upgrades "Upgrade Cost"): base × N up to level 10, then
 * base × 1.3^(N − 10) × N. Unrounded: the page states no rounding. `baseCost` must be finite and
 * >= 0.
 */
export function worldUpgradeCost(baseCost: number, level: number): number {
  if (!Number.isFinite(baseCost) || baseCost < 0) {
    throw new RangeError(
      `baseCost ${String(baseCost)} must be finite and >= 0`,
    );
  }
  assertLevel(level, 1);
  const growth = level > LINEAR_LEVELS ? GROWTH ** (level - LINEAR_LEVELS) : 1;
  return baseCost * growth * level;
}
