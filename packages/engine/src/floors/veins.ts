/**
 * Average veins per screen in a zone: Vein Spawn Rate Multiplier ÷ the vein's spawn rarity,
 * doubled by that zone's 2x Vein Spawn research (Veins "Vein Spawn Rate").
 */
export function veinsPerScreen(
  veinSpawnRateMultiplier: number,
  spawnRarity: number,
  doubled = false,
): number {
  if (
    !Number.isFinite(veinSpawnRateMultiplier) ||
    veinSpawnRateMultiplier < 0
  ) {
    throw new RangeError('veinSpawnRateMultiplier must be finite and >= 0');
  }
  if (!Number.isFinite(spawnRarity) || spawnRarity <= 0) {
    throw new RangeError('spawnRarity must be finite and > 0');
  }
  return (veinSpawnRateMultiplier / spawnRarity) * (doubled ? 2 : 1);
}

/**
 * Chance (0-1) for one ore to become a vein: the average veins per screen spread over the ores on
 * screen, so the screen size does not change the average.
 */
export function veinChancePerOre(
  averageVeinsPerScreen: number,
  oresOnScreen: number,
): number {
  if (!Number.isInteger(oresOnScreen) || oresOnScreen < 1) {
    throw new RangeError('oresOnScreen must be an integer >= 1');
  }
  return averageVeinsPerScreen / oresOnScreen;
}
