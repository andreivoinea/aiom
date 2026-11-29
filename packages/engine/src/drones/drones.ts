import { roundHalfUp } from '../core/round';

function assertCount(name: string, value: number): void {
  if (!Number.isInteger(value) || value < 0) {
    throw new RangeError(
      `${name} must be an integer of at least 0, got ${String(value)}`,
    );
  }
}

/**
 * XP to raise a suit from fuel grade `from` to `to`. Grade g costs g × the suit's base XP, so
 * the total is base × (to(to + 1) − from(from + 1)) / 2, rounded half up and never below 0
 * (Calculator:DroneGrade).
 */
export function droneGradeXp(
  baseGradeXp: number,
  from: number,
  to: number,
): number {
  assertCount('from', from);
  assertCount('to', to);
  return Math.max(
    0,
    roundHalfUp((baseGradeXp * (to * (to + 1) - from * (from + 1))) / 2),
  );
}

/**
 * Game-time seconds one fuel lasts at `grade`: each grade adds 1/20 of the base, then the
 * Drone Fuel Duration Multiplier applies and the result is floored. Divide by the game speed
 * multiplier for real seconds; fuel already burning keeps the duration it started with
 * (Calculator:DroneGrade).
 */
export function droneFuelDuration(
  baseFuelDuration: number,
  grade: number,
  fuelDurationMulti = 1,
): number {
  assertCount('grade', grade);
  return Math.floor(
    (baseFuelDuration + (baseFuelDuration / 20) * grade) * fuelDurationMulti,
  );
}

/**
 * Real seconds to earn `xp`: a fuelled suit earns 1 XP per game second, times the Drone Exp
 * Gain Multiplier (Calculator:DroneGrade).
 */
export function droneGradeSeconds(
  xp: number,
  expMulti = 1,
  gameSpeedMulti = 1,
): number {
  return xp / (expMulti * gameSpeedMulti);
}

/**
 * Fuel to earn `xp` when every fuel lasts `fuelDuration` game seconds, the duration at the
 * current grade (Calculator:DroneGrade). `fuelSaveChance` is in percent and counts as its
 * expected value; game speed burns fuel and earns XP equally, so it cancels out.
 */
export function droneFuelNeeded(
  xp: number,
  fuelDuration: number,
  expMulti = 1,
  fuelSaveChance = 0,
): number {
  return Math.ceil(
    (xp / (fuelDuration * expMulti)) * (1 - fuelSaveChance / 100),
  );
}

/**
 * Gold for `points` Drone Points when the next point costs `nextPointCost`; each point costs
 * 0.5 gold more than the one before (Calculator:DronePoints).
 */
export function dronePointsGold(points: number, nextPointCost: number): number {
  return roundHalfUp(points * (nextPointCost + 0.25 * points - 0.25));
}

/**
 * Coal the generator holds: level × 1000 × Coal Capacity Multiplier, plus 50 per Talos idol
 * added after every multiplier (Drones rev 32997, Stats/Drones rev 31215).
 */
export function coalCapacity(
  generatorLevel: number,
  coalCapacityMulti = 1,
  talosIdols = 0,
): number {
  assertCount('generatorLevel', generatorLevel);
  return generatorLevel * 1000 * coalCapacityMulti + talosIdols * 50;
}

/**
 * Fuel to raise the generator from `level` to `level + 1`: floor((level − 1) + 1.5^(level − 1))
 * (Drones rev 32997). This is the generator's cost source: it reproduces every exact value of the
 * Drones/Costs table (rev 32835), which is wrong at level 12 (a scaling override one level early)
 * and from level 25 on (rounded display values compound), so the table is not stored.
 */
export function generatorLevelCost(level: number): number {
  assertCount('level', level);
  if (level < 1) throw new RangeError('level must be at least 1');
  return Math.floor(level - 1 + 1.5 ** (level - 1));
}
