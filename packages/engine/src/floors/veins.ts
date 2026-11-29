/**
 * Target veins per screen in a zone: Vein Spawn Rate Multiplier ÷ the vein's spawn rarity,
 * doubled by that zone's 2x Vein Spawn research (Veins "Vein Spawn Rate"). Uncapped: it can
 * exceed the ores on screen, so use `veinsPerScreen` for the average a screen actually reaches.
 */
export function veinSpawnTarget(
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

function checkScreen(target: number, oresOnScreen: number): void {
  if (!Number.isFinite(target) || target < 0) {
    throw new RangeError('target must be finite and >= 0');
  }
  if (!Number.isInteger(oresOnScreen) || oresOnScreen < 1) {
    throw new RangeError('oresOnScreen must be an integer >= 1');
  }
}

/**
 * Chance (0-1) for one ore to become a vein: the `veinSpawnTarget` spread over the ores on
 * screen, so the screen size does not change the average. Capped at 1: at most every ore on screen
 * becomes a vein, so above `oresOnScreen` veins per screen the target is no longer reached.
 */
export function veinChancePerOre(target: number, oresOnScreen: number): number {
  checkScreen(target, oresOnScreen);
  return Math.min(target / oresOnScreen, 1);
}

/**
 * Average veins per screen: the ores on screen × `veinChancePerOre`, so the `veinSpawnTarget`
 * up to the ores on screen.
 */
export function veinsPerScreen(target: number, oresOnScreen: number): number {
  checkScreen(target, oresOnScreen);
  return Math.min(target, oresOnScreen);
}
