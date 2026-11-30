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
 * Floor clears per hour from clears per minute at 1x game speed: × 60 × `gameSpeed`. The clear
 * rate scales linearly with Game Speed Multiplier (owner in-game, 2026-11-30, D45: 195 floors a
 * minute on auto at 4.05x, 48 × 4.05 = 194.4).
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
 * A chance in percentage points (D17) as a share. Assumption (`chance-cap`): a chance above 100
 * counts as 100.
 */
const share = (chance: number) => Math.min(chance, 100) / 100;

/**
 * Expected stars per star spawn, counting the double and triple chances as rolls that multiply, so
 * a spawn gives 1, 2, 3 or 6 stars: (1 + double) × (1 + 2 × triple) (owner in-game, 2026-11-30,
 * D45 check [65]: a spawn gives 2x, 3x or 6x, never more). Assumption `rolls-multiply`: check [67]
 * also sees exactly 3 at a 100% double, so the rolls aren't simply independent.
 */
const starsPerStarSpawn = (doubleChance: number, tripleChance: number) =>
  (1 + share(doubleChance)) * (1 + 2 * share(tripleChance));

/**
 * Expected Super Stars per Super Star spawn, counted like stars: the triple and 10x chances
 * multiply, so a spawn gives 1, 3, 10 or 30: (1 + 2 × triple) × (1 + 9 × 10x) (owner decision,
 * 2026-11-30; check [66] saw 30 from one spawn). Assumption `rolls-multiply`.
 */
const superStarsPerSuperSpawn = (tripleChance: number, tenChance: number) =>
  (1 + 2 * share(tripleChance)) * (1 + 9 * share(tenChance));

/** The player's stats a star gain estimate reads (`readStarGainInputs`). */
export interface StarGainStats {
  /** Floor clears per minute at 1x game speed on the star's floor (`floorsPerHour`). */
  readonly floorsPerMinute: number;
  /** Game Speed Multiplier (1 = base). */
  readonly gameSpeed: number;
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
}

/** The player's stats and offline choices. */
export interface StarGainInputs extends StarGainStats {
  /** How the player keeps the star while offline (`offlineStarGain`). */
  readonly following: StarFollowing;
  /**
   * How many of the star's 5 floors the player has unlocked, 0 to 5: following loses 1/5 of the
   * offline gain for each floor not unlocked yet, wishing doesn't (Offline). Left out: all 5
   * (assumption `all-floors-unlocked`).
   */
  readonly unlockedFloors?: number | undefined;
}

/**
 * What a star gain estimate assumes where the wiki states nothing and in-game checks haven't fully
 * settled it:
 * - `rates-as-given`: every rate but the floor clears holds on the star's floor the whole time:
 *   Game Speed Multiplier, Star Spawn Rate, Super Star Spawn Rate, the double, triple, Super Star
 *   triple and 10x chances, and auto-catch. An export's Game Speed Multiplier includes the speed
 *   penalty of the world it was made on (World 3: × 0.7, unless the Fishing notice upgrade "Remove
 *   World 3 -30% Game Speed Mod" removed it), and the export's rates count the buffs running at
 *   export time (in-game check, 2026-11-30). So the rates fit an export made on the star's world
 *   with the player's usual buffs.
 * - `all-floors-unlocked`: following, with `unlockedFloors` left out, all 5 of the star's floors
 *   are unlocked.
 * - `rolls-multiply`: both chances of a pair can hit on one spawn, and the estimate counts that
 *   as their product: 6 stars for a double and a triple, 30 Super Stars for a triple and a 10x.
 *   In-game, a star spawn at a 100% double can also give exactly 3 (owner, 2026-11-30, D45
 *   [67]), which a product can't, so the real rule isn't fully known and the numbers can be too
 *   high. Super Stars are counted the same way: 30 from one spawn has been seen (check [66]), but
 *   whether a spawn with both can also give exactly 10 isn't known.
 * - `chance-cap`: a double, triple, Super Star triple or 10x chance above 100% counts as 100%.
 * - `spawn-chance-uncapped`: a spawn chance above 100% (1/50 × Star Spawn Rate, 1/100 × Super
 *   Star Spawn Rate) isn't capped and gives more than one spawn per clear or per star spawn.
 * - `super-stars-offline`: Super Stars take the stars' offline factors.
 */
export type StarGainAssumption =
  | 'rates-as-given'
  | 'all-floors-unlocked'
  | 'rolls-multiply'
  | 'chance-cap'
  | 'spawn-chance-uncapped'
  | 'super-stars-offline';

/** Stars and Super Stars per hour. */
export interface StarRates {
  readonly stars: number;
  readonly superStars: number;
}

export interface StarGainEstimate {
  /** Floor clears per hour (`floorsPerHour`). */
  readonly floorsPerHour: number;
  /** Chance a clear spawns the star: 1/50 × Star Spawn Rate. */
  readonly spawnChance: number;
  /** Star spawns per hour: floors per hour × `spawnChance`. */
  readonly spawnsPerHour: number;
  /** Expected stars per spawn from the double and triple chances, counted as a product. */
  readonly starsPerSpawn: number;
  /** Chance a star spawn brings a Super Star: 1/100 × Super Star Spawn Rate. */
  readonly superSpawnChance: number;
  /** Super Star spawns per hour: star spawns × `superSpawnChance`. */
  readonly superSpawnsPerHour: number;
  /** Expected Super Stars per Super Star spawn from the triple and 10x chances, as a product. */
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
  /** Stars that spawn: the estimate at 100% catch, with the game open. */
  readonly spawned: StarRates;
  /** Auto-caught with the game open. */
  readonly online: StarRates;
  /** Gained with the game closed. */
  readonly offline: StarRates;
  /** The assumptions that change these numbers, in `StarGainAssumption` order. */
  readonly assumptions: readonly StarGainAssumption[];
}

/** The spawn steps of an estimate, which need only the stats. */
function spawns(stats: StarGainStats) {
  check('starSpawnRate', stats.starSpawnRate);
  check('doubleSpawnChance', stats.doubleSpawnChance);
  check('tripleSpawnChance', stats.tripleSpawnChance);
  check('superStarSpawnRate', stats.superStarSpawnRate);
  check('superTripleChance', stats.superTripleChance);
  check('superTenChance', stats.superTenChance);
  check('autoCatchChance', stats.autoCatchChance);
  const floors = floorsPerHour(stats.floorsPerMinute, stats.gameSpeed);
  const spawnChance = STAR_CHANCE_PER_CLEAR * stats.starSpawnRate;
  const spawnsPerHour = floors * spawnChance;
  const starsPerSpawn = starsPerStarSpawn(
    stats.doubleSpawnChance,
    stats.tripleSpawnChance,
  );
  const superSpawnChance =
    SUPER_STAR_CHANCE_PER_SPAWN * stats.superStarSpawnRate;
  const superSpawnsPerHour = spawnsPerHour * superSpawnChance;
  const superStarsPerSpawn = superStarsPerSuperSpawn(
    stats.superTripleChance,
    stats.superTenChance,
  );
  return {
    floorsPerHour: floors,
    spawnChance,
    spawnsPerHour,
    starsPerSpawn,
    superSpawnChance,
    superSpawnsPerHour,
    superStarsPerSpawn,
    spawned: {
      stars: spawnsPerHour * starsPerSpawn,
      superStars: superSpawnsPerHour * superStarsPerSpawn,
    },
  };
}

const followings: readonly StarFollowing[] = ['wish', 'follow', 'none'];

/**
 * Whether the counts an estimate returns are finite: the spawned ones, and the offline ones in
 * every following mode, which can pass the largest number on the way. Online counts are at most
 * the spawned ones, and offline ones for fewer than 5 unlocked floors at most those for 5.
 */
const fits = (stats: StarGainStats, spawned: StarRates) =>
  [spawned.stars, spawned.superStars].every(
    (count) =>
      Number.isFinite(count) &&
      followings.every((following) =>
        Number.isFinite(
          offlineStarGain(count, stats.autoCatchChance, following),
        ),
      ),
  );

/**
 * Whether `starGainEstimate` can count the gain of these stats: false when the rates are so large
 * that a count per hour, spawned or offline, passes the largest number, e.g. a Game Speed
 * Multiplier of 1e308.
 */
export function starGainFits(stats: StarGainStats): boolean {
  return fits(stats, spawns(stats).spawned);
}

/**
 * Stars and Super Stars per hour, online and offline, for one star whose floor the player clears
 * `floorsPerMinute` times a minute at 1x game speed. Counts are at All Star Multiplier 1x, the
 * offline ones with its ×0.85, and leave out Supernova, Supergiant, Radiant and Novagiant, whose
 * stacking is unknown. `assumptions` lists what the numbers rest on beyond the wiki. Throws a
 * RangeError for an input that isn't a finite number ≥ 0, or stats that don't `starGainFits`.
 *
 * - Floors: `floorsPerHour`. The rates themselves: assumption `rates-as-given`.
 * - Spawns: a clear spawns the star at 1/50 × Star Spawn Rate (Stargazing; Stats/Stars: the rate
 *   multiplies that chance). Assumption `spawn-chance-uncapped`.
 * - Stars per spawn: the double chance doubles a spawn's stars and the triple chance triples them,
 *   counted as independent rolls, so a spawn is 1, 2, 3 or 6 stars (Stats/Stars: two or three stars
 *   appear; owner in-game, 2026-11-30: never more than 6). Assumptions `rolls-multiply`,
 *   `chance-cap`.
 * - Super Stars: each spawn, not each star, rolls 1/100 × Super Star Spawn Rate, so the double
 *   and triple chances add none (Stargazing). The triple chance triples a Super Star spawn and the
 *   10x chance multiplies it by 10 (Stats/Stars: three or ten Super Stars appear), counted like
 *   stars, so a spawn is 1, 3, 10 or 30 (check [66]: 30 seen). Assumptions `rolls-multiply`, `chance-cap`.
 * - Online: spawned × auto-catch.
 * - Offline: `offlineStarGain` of the spawned stars at `unlockedFloors` × 0.85 (Offline).
 *   Assumptions `all-floors-unlocked`, `super-stars-offline`.
 */
export function starGainEstimate(inputs: StarGainInputs): StarGainEstimate {
  const steps = spawns(inputs);
  const { spawnChance, superSpawnChance, spawned } = steps;
  if (!fits(inputs, spawned)) {
    throw new RangeError(
      'The star gain is too large to count; check starGainFits first',
    );
  }
  const autoCatch = Math.min(inputs.autoCatchChance, 100) / 100;
  const unlockedFloors = inputs.unlockedFloors ?? 5;
  const offline = (count: number) =>
    offlineStarGain(
      count,
      inputs.autoCatchChance,
      inputs.following,
      unlockedFloors,
    ) * OFFLINE_STAR_FACTOR;
  const used: readonly (readonly [StarGainAssumption, boolean])[] = [
    ['rates-as-given', true],
    [
      'all-floors-unlocked',
      inputs.following === 'follow' && inputs.unlockedFloors === undefined,
    ],
    [
      'rolls-multiply',
      (inputs.doubleSpawnChance > 0 && inputs.tripleSpawnChance > 0) ||
        (inputs.superTripleChance > 0 && inputs.superTenChance > 0),
    ],
    [
      'chance-cap',
      [
        inputs.doubleSpawnChance,
        inputs.tripleSpawnChance,
        inputs.superTripleChance,
        inputs.superTenChance,
      ].some((chance) => chance > 100),
    ],
    ['spawn-chance-uncapped', spawnChance > 1 || superSpawnChance > 1],
    ['super-stars-offline', spawned.superStars > 0],
  ];
  return {
    ...steps,
    autoCatch,
    followShare: offlineStarGain(1, 100, inputs.following, unlockedFloors),
    offlineFactor: OFFLINE_STAR_FACTOR,
    online: {
      stars: spawned.stars * autoCatch,
      superStars: spawned.superStars * autoCatch,
    },
    offline: {
      stars: offline(spawned.stars),
      superStars: offline(spawned.superStars),
    },
    assumptions: used.filter(([, applies]) => applies).map(([id]) => id),
  };
}

/** Hours to gain `goal` at `perHour`: 0 for no goal, undefined when nothing is gained. */
export function hoursToGoal(goal: number, perHour: number): number | undefined {
  check('goal', goal);
  check('perHour', perHour);
  if (goal === 0) return 0;
  return perHour > 0 ? goal / perHour : undefined;
}
