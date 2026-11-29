/** How a star is kept while offline (Offline, Star Gains). */
export type StarFollowing = 'wish' | 'follow' | 'none';

/**
 * Stars gained offline from `spawned` spawns at `autoCatchChance` percent (Offline rev 31039),
 * capped at 100% (owner in-game, D38):
 * - `wish` (Ctrl+S): spawned × auto-catch.
 * - `follow` (Ctrl+F): the same, less 1/5 for each of the star's 5 floors not unlocked yet.
 * - `none`: every star of the floor the player left on, at 1/5 each, for its 5 possible floors.
 */
export function offlineStarGain(
  spawned: number,
  autoCatchChance: number,
  following: StarFollowing,
  unlockedFloors = 5,
): number {
  if (!Number.isFinite(spawned) || spawned < 0) {
    throw new RangeError(
      `spawned ${String(spawned)} must be a finite number ≥ 0`,
    );
  }
  if (!Number.isFinite(autoCatchChance) || autoCatchChance < 0) {
    throw new RangeError(
      `autoCatchChance ${String(autoCatchChance)} must be a finite percentage ≥ 0`,
    );
  }
  if (
    !Number.isInteger(unlockedFloors) ||
    unlockedFloors < 0 ||
    unlockedFloors > 5
  ) {
    throw new RangeError(
      `unlockedFloors ${String(unlockedFloors)} must be 0..5`,
    );
  }
  const caught = (spawned * Math.min(autoCatchChance, 100)) / 100;
  switch (following) {
    case 'wish':
      return caught;
    case 'follow':
      return (caught * unlockedFloors) / 5;
    case 'none':
      return caught / 5;
  }
}
