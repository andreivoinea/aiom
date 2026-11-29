import { offlineData } from '@aiom/data';
import { offlineStarGain, type StarFollowing } from './stargazing';

/** A star spawns on a clear of the floor it is sighted on with base chance 1/50 (Stargazing). */
const STAR_CHANCE_PER_CLEAR = 1 / 50;
/** A star spawn brings a Super Star with base chance 1/100 (Stargazing). */
const SUPER_STAR_CHANCE_PER_SPAWN = 1 / 100;

/** Offline, All Star Multiplier is ×0.85 (Offline, Offline Penalties). */
const OFFLINE_STAR_FACTOR = (() => {
  const penalty = offlineData.offlineMultipliers.find(
    (m) => m.system === 'All Star Multiplier',
  );
  if (penalty === undefined) {
    throw new Error('Offline data has no All Star Multiplier penalty');
  }
  return penalty.multiplier;
})();

function check(name: string, value: number): void {
  if (!Number.isFinite(value) || value < 0) {
    throw new RangeError(
      `${name} ${String(value)} must be a finite number ≥ 0`,
    );
  }
}

/**
 * Floor clears per hour from clears per minute at 1x game speed: × 60 × `gameSpeed`.
 * Assumption (community knowledge; the wiki states no clear rate per game speed): the clear rate
 * scales linearly with Game Speed Multiplier.
 */
export function floorsPerHour(
  floorsPerMinute: number,
  gameSpeed: number,
): number {
  check('floorsPerMinute', floorsPerMinute);
  check('gameSpeed', gameSpeed);
  return floorsPerMinute * 60 * gameSpeed;
}

/**
 * Expected count per spawn when each outcome `[count, chance]` is rolled in order, the first hit
 * wins, and no hit gives 1. Chances are percentage points (D17), each capped at 100.
 */
function expectedCount(
  outcomes: readonly (readonly [count: number, chance: number])[],
): number {
  let rest = 1;
  let total = 0;
  for (const [count, chance] of outcomes) {
    const hit = (rest * Math.min(chance, 100)) / 100;
    total += hit * count;
    rest -= hit;
  }
  return total + rest;
}

export interface StarGainInputs {
  /** Clears per hour of the floor the star is on (`floorsPerHour`). */
  readonly floorsPerHour: number;
  /** Star Spawn Rate Multiplier (1 = base). */
  readonly starSpawnRate: number;
  /** Star Double / Triple Spawn Chance, percentage points. */
  readonly doubleSpawnChance: number;
  readonly tripleSpawnChance: number;
  /** Super Star Spawn Rate Multiplier (1 = base). */
  readonly superStarSpawnRate: number;
  /** Super Star Triple / 10x Chance, percentage points. */
  readonly superTripleChance: number;
  readonly superTenChance: number;
  /** Star Auto Catch Chance, percentage points; more than 100 counts as 100 (D38). */
  readonly autoCatchChance: number;
  /** How the player keeps the star while offline (`offlineStarGain`). */
  readonly following: StarFollowing;
  /**
   * How many of the star's 5 floors the player has unlocked, 0 to 5: following loses 1/5 of the
   * offline gain for each floor not unlocked yet, wishing doesn't (Offline). Left out: all 5.
   */
  readonly unlockedFloors?: number | undefined;
}

/** Stars and Super Stars per hour. */
export interface StarRates {
  readonly stars: number;
  readonly superStars: number;
}

export interface StarGainEstimate {
  /** Chance a clear spawns the star: 1/50 × Star Spawn Rate. */
  readonly spawnChance: number;
  /** Star spawns per hour: floors per hour × `spawnChance`. */
  readonly spawnsPerHour: number;
  /** Expected stars per spawn from the double and triple chances. */
  readonly starsPerSpawn: number;
  /** Chance a star spawn brings a Super Star: 1/100 × Super Star Spawn Rate. */
  readonly superSpawnChance: number;
  /** Super Star spawns per hour: star spawns × `superSpawnChance`. */
  readonly superSpawnsPerHour: number;
  /** Expected Super Stars per Super Star spawn from the triple and 10x chances. */
  readonly superStarsPerSpawn: number;
  /** Auto-catch as a share, at most 1. */
  readonly autoCatch: number;
  /**
   * Share of offline gain the following mode keeps: 1 when wishing, the unlocked share of the
   * star's floors when following, 1/5 when neither.
   */
  readonly followShare: number;
  /** The offline factor on star gain, 0.85. */
  readonly offlineFactor: number;
  /** Stars that spawn: with the game open, the most a player gets by tapping every star. */
  readonly spawned: StarRates;
  /** Auto-caught with the game open. */
  readonly online: StarRates;
  /** Gained with the game closed. */
  readonly offline: StarRates;
}

/**
 * Stars and Super Stars per hour, online and offline, for one star whose floor the player clears
 * `floorsPerHour` times an hour. Counts are stars caught, before All Star Multiplier, Supernova,
 * Supergiant, Radiant and Novagiant, whose stacking is unknown.
 *
 * - Spawns: a clear spawns the star at 1/50 × Star Spawn Rate (Stargazing; Stats/Stars: the rate
 *   multiplies that chance).
 * - Stars per spawn: a spawn is 3 stars at the triple chance, else 2 at the double chance, else 1
 *   (Stats/Stars: two or three stars appear). Assumption: a triple replaces a double; the wiki
 *   states no order.
 * - Super Stars: each spawn, not each star, rolls 1/100 × Super Star Spawn Rate, so the double
 *   and triple chances add none (Stargazing). A Super Star spawn is 10 at the 10x chance, else 3
 *   at the triple chance, else 1 (Stats/Stars). Assumption: the same order as stars.
 * - Online: spawned × auto-catch.
 * - Offline: `offlineStarGain` of the spawned stars at `unlockedFloors` × 0.85 (Offline).
 *   Assumption: Super Stars
 *   take the same offline factors, as they spawn with their star and All Star Multiplier covers
 *   both (Stargazing).
 */
export function starGainEstimate(inputs: StarGainInputs): StarGainEstimate {
  check('floorsPerHour', inputs.floorsPerHour);
  check('starSpawnRate', inputs.starSpawnRate);
  check('doubleSpawnChance', inputs.doubleSpawnChance);
  check('tripleSpawnChance', inputs.tripleSpawnChance);
  check('superStarSpawnRate', inputs.superStarSpawnRate);
  check('superTripleChance', inputs.superTripleChance);
  check('superTenChance', inputs.superTenChance);
  check('autoCatchChance', inputs.autoCatchChance);
  const spawnChance = STAR_CHANCE_PER_CLEAR * inputs.starSpawnRate;
  const spawnsPerHour = inputs.floorsPerHour * spawnChance;
  const starsPerSpawn = expectedCount([
    [3, inputs.tripleSpawnChance],
    [2, inputs.doubleSpawnChance],
  ]);
  const superSpawnChance =
    SUPER_STAR_CHANCE_PER_SPAWN * inputs.superStarSpawnRate;
  const superSpawnsPerHour = spawnsPerHour * superSpawnChance;
  const superStarsPerSpawn = expectedCount([
    [10, inputs.superTenChance],
    [3, inputs.superTripleChance],
  ]);
  const spawned = {
    stars: spawnsPerHour * starsPerSpawn,
    superStars: superSpawnsPerHour * superStarsPerSpawn,
  };
  const autoCatch = Math.min(inputs.autoCatchChance, 100) / 100;
  const unlockedFloors = inputs.unlockedFloors ?? 5;
  const offline = (count: number) =>
    offlineStarGain(
      count,
      inputs.autoCatchChance,
      inputs.following,
      unlockedFloors,
    ) * OFFLINE_STAR_FACTOR;
  return {
    spawnChance,
    spawnsPerHour,
    starsPerSpawn,
    superSpawnChance,
    superSpawnsPerHour,
    superStarsPerSpawn,
    autoCatch,
    followShare: offlineStarGain(1, 100, inputs.following, unlockedFloors),
    offlineFactor: OFFLINE_STAR_FACTOR,
    spawned,
    online: {
      stars: spawned.stars * autoCatch,
      superStars: spawned.superStars * autoCatch,
    },
    offline: {
      stars: offline(spawned.stars),
      superStars: offline(spawned.superStars),
    },
  };
}

/** Hours to gain `goal` at `perHour`: 0 for no goal, undefined when nothing is gained. */
export function hoursToGoal(goal: number, perHour: number): number | undefined {
  check('goal', goal);
  check('perHour', perHour);
  if (goal === 0) return 0;
  return perHour > 0 ? goal / perHour : undefined;
}
