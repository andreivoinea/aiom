import type {
  FloorClearTiming,
  FloorOreShares,
  FloorPair,
  WorldInfo,
  Zone,
} from '@aiom/data';

function assertFloor(floor: number): void {
  if (!Number.isInteger(floor) || floor < 1) {
    throw new RangeError(`floor ${String(floor)} must be an integer >= 1`);
  }
}

/** The world a floor belongs to, from the zone that contains it. */
export function worldOfFloor(floor: number, zones: readonly Zone[]): number {
  assertFloor(floor);
  const zone = zones.find((z) => z.minFloor <= floor && floor <= z.maxFloor);
  if (zone === undefined) {
    throw new RangeError(`no zone contains floor ${String(floor)}`);
  }
  return zone.world;
}

/**
 * Clears needed on `floor` to advance to the next one: floor × the world's multiplier (Floors
 * "Floor Clear Requirement"), before the Floor Clear Requirement stat.
 */
export function floorClearRequirement(
  floor: number,
  zones: readonly Zone[],
  worlds: readonly WorldInfo[],
): number {
  const world = worldOfFloor(floor, zones);
  const info = worlds.find((w) => w.world === world);
  if (info === undefined) throw new RangeError(`no world ${String(world)}`);
  return floor * info.floorClearMultiplier;
}

export interface OreShare {
  readonly ore: string;
  /** Percent of the floor's rocks. */
  readonly share: number;
}

/**
 * How `floor`'s rocks split between its pair's two ores: the pair's first floor uses `first`,
 * its second floor `second` (Floors: 80%/20%, then 50%/50%).
 */
export function floorOreShares(
  floor: number,
  pairs: readonly FloorPair[],
  shares: FloorOreShares,
): [OreShare, OreShare] {
  assertFloor(floor);
  const pair = pairs.find((p) => p.minFloor <= floor && floor <= p.maxFloor);
  if (pair === undefined) {
    throw new RangeError(`no floor pair contains floor ${String(floor)}`);
  }
  const [a, b] = floor === pair.minFloor ? shares.first : shares.second;
  return [
    { ore: pair.ores[0], share: a },
    { ore: pair.ores[1], share: b },
  ];
}

/**
 * Most floors cleared per minute: the game checks for a cleared floor once per
 * `checkIntervalSeconds`, and a bomb adds `bombDelaySeconds` (Floors: 60, or 48 with bombs).
 * Drones are also capped at `droneFloorsPerMinuteCap`.
 */
export function maxFloorsPerMinute(
  timing: FloorClearTiming,
  options: { readonly bombs?: boolean; readonly drone?: boolean } = {},
): number {
  const seconds =
    timing.checkIntervalSeconds +
    (options.bombs === true ? timing.bombDelaySeconds : 0);
  const rate = 60 / seconds;
  return options.drone === true
    ? Math.min(rate, timing.droneFloorsPerMinuteCap)
    : rate;
}
