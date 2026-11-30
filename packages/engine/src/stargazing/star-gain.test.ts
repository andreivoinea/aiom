import { describe, expect, it } from 'vitest';
import {
  floorsPerHour,
  hoursToGoal,
  type StarGainInputs,
  starGainEstimate,
  starGainFits,
} from './star-gain';

/** One star at base rates: no bonuses, every star auto-caught, followed offline. */
const base: StarGainInputs = {
  floorsPerMinute: 5000 / 60,
  gameSpeed: 1,
  starSpawnRate: 1,
  doubleSpawnChance: 0,
  tripleSpawnChance: 0,
  superStarSpawnRate: 1,
  superTripleChance: 0,
  superTenChance: 0,
  autoCatchChance: 100,
  following: 'follow',
};
const estimate = (changes: Partial<StarGainInputs>) =>
  starGainEstimate({ ...base, ...changes });

describe('floorsPerHour', () => {
  it('clears 2,880 floors an hour at the 48 per minute cap', () => {
    // Floors rev 31647: bombs and drones clear at most 48 floors per minute.
    expect(floorsPerHour(48, 1)).toBe(2880);
  });

  it('scales with game speed', () => {
    // Owner in-game, 2026-11-30 (D45): floor clears scale with Game Speed Multiplier.
    expect(floorsPerHour(48, 2.5)).toBe(2.5 * floorsPerHour(48, 1));
    expect(floorsPerHour(48, 0)).toBe(0);
  });

  it('rejects impossible inputs', () => {
    expect(() => floorsPerHour(-1, 1)).toThrow(RangeError);
    expect(() => floorsPerHour(48, Number.NaN)).toThrow(RangeError);
  });
});

describe('starGainEstimate', () => {
  it('spawns a star on 1 in 50 clears and a Super Star on 1 in 100 spawns', () => {
    // Stargazing rev 32700: base 1/50 per clear of the star's floor, then 1/100 per spawn.
    const gain = estimate({});
    expect(gain.spawnChance).toBe(1 / 50);
    expect(gain.superSpawnChance).toBe(1 / 100);
    expect(gain.spawnsPerHour).toBe(100);
    expect(gain.superSpawnsPerHour).toBe(1);
    expect(gain.spawned).toEqual({ stars: 100, superStars: 1 });
  });

  it('multiplies each spawn chance by its rate multiplier', () => {
    // Stats/Stars rev 30612: each multiplies the chance a (Super) Star spawns. Stargazing rev
    // 32700: Star Spawn Rate also raises Super Star spawns.
    expect(estimate({ starSpawnRate: 2 }).spawned).toEqual({
      stars: 200,
      superStars: 2,
    });
    expect(estimate({ superStarSpawnRate: 3 }).spawned).toEqual({
      stars: 100,
      superStars: 3,
    });
  });

  it('spawns two stars at a 100% double chance and three at a 100% triple chance', () => {
    // Stats/Stars rev 30612: the double / triple chance is the chance for two / three stars.
    expect(estimate({ doubleSpawnChance: 100 }).starsPerSpawn).toBe(2);
    expect(estimate({ tripleSpawnChance: 100 }).starsPerSpawn).toBe(3);
    expect(estimate({ doubleSpawnChance: 100 }).spawned.stars).toBe(200);
  });

  it('rolls Super Stars per spawn, so doubles and triples add none', () => {
    // Stargazing rev 32700: Double Star Chance doesn't raise Super Star spawns.
    const gain = estimate({ doubleSpawnChance: 100, tripleSpawnChance: 100 });
    expect(gain.superSpawnsPerHour).toBe(1);
    expect(gain.spawned.superStars).toBe(1);
  });

  it('rolls the double and triple independently and multiplies them', () => {
    // Owner in-game, 2026-11-30 (D45 check [65]): a spawn gives 2x, 3x or 6x, never more. At a 50%
    // double and 40% triple: 1 at 0.5 × 0.6, 2 at 0.5 × 0.6, 3 at 0.5 × 0.4, 6 at 0.5 × 0.4.
    const outcomes = 1 * 0.3 + 2 * 0.3 + 3 * 0.2 + 6 * 0.2;
    expect(outcomes).toBeCloseTo(2.7, 12);
    expect(
      estimate({ doubleSpawnChance: 50, tripleSpawnChance: 40 }).starsPerSpawn,
    ).toBeCloseTo(outcomes, 12);
    // The owner's 100% double and 48% triple: 2 × 1.96 = 3.92.
    expect(
      estimate({ doubleSpawnChance: 100, tripleSpawnChance: 48 }).starsPerSpawn,
    ).toBeCloseTo(3.92, 12);
    expect(
      estimate({ doubleSpawnChance: 100, tripleSpawnChance: 100 })
        .starsPerSpawn,
    ).toBe(6);
    // More than certain is certain.
    expect(estimate({ doubleSpawnChance: 150 }).starsPerSpawn).toBe(2);
    expect(
      estimate({ doubleSpawnChance: 150, tripleSpawnChance: 150 })
        .starsPerSpawn,
    ).toBe(6);
  });

  it('spawns 3 or 10 Super Stars at their chances', () => {
    // Stats/Stars rev 30612: three or ten Super Stars appear.
    expect(estimate({ superTripleChance: 100 }).superStarsPerSpawn).toBe(3);
    expect(estimate({ superTenChance: 100 }).superStarsPerSpawn).toBe(10);
  });

  it('multiplies the Super Star triple and 10x like stars', () => {
    // In-game check, 2026-11-30 (D45 [66]: 30 seen): Super Stars roll like stars, so a spawn gives
    // 1, 3, 10 or 30. At a 40% triple and 20% 10x: 1 at 0.6 × 0.8, 3 at 0.4 × 0.8, 10 at 0.6 × 0.2,
    // 30 at 0.4 × 0.2.
    const outcomes = 1 * 0.48 + 3 * 0.32 + 10 * 0.12 + 30 * 0.08;
    expect(outcomes).toBeCloseTo(5.04, 12);
    expect(
      estimate({ superTripleChance: 40, superTenChance: 20 })
        .superStarsPerSpawn,
    ).toBeCloseTo(outcomes, 12);
    expect(
      estimate({ superTripleChance: 100, superTenChance: 50 })
        .superStarsPerSpawn,
    ).toBe(3 * 5.5);
    expect(
      estimate({ superTripleChance: 100, superTenChance: 100 })
        .superStarsPerSpawn,
    ).toBe(30);
    // More than certain is certain.
    expect(
      estimate({ superTripleChance: 150, superTenChance: 150 })
        .superStarsPerSpawn,
    ).toBe(30);
  });

  it('catches spawned × auto-catch online, capped at 100%', () => {
    expect(estimate({ autoCatchChance: 25 }).online).toEqual({
      stars: 25,
      superStars: 0.25,
    });
    // Owner in-game, 2026-11-29 (D38): auto-catch caps at 100%.
    expect(estimate({ autoCatchChance: 104 }).online).toEqual({
      stars: 100,
      superStars: 1,
    });
    expect(estimate({ autoCatchChance: 104 }).autoCatch).toBe(1);
  });

  it('gains 0.85 × the caught stars offline when following, and 1/5 of that when not', () => {
    // Offline rev 31039: All Star Multiplier ×0.85 offline; without following or wishing, 1/5 of
    // that.
    const follow = estimate({ autoCatchChance: 50 });
    expect(follow.offline.stars).toBeCloseTo(50 * 0.85, 12);
    expect(follow.offline.superStars).toBeCloseTo(0.5 * 0.85, 12);
    expect(follow.offlineFactor).toBe(0.85);
    expect(follow.followShare).toBe(1);
    const none = estimate({ autoCatchChance: 50, following: 'none' });
    expect(none.offline.stars).toBeCloseTo(50 * 0.85 * 0.2, 12);
    expect(none.offline.superStars).toBeCloseTo(0.5 * 0.85 * 0.2, 12);
    expect(none.followShare).toBe(0.2);
    expect(estimate({ following: 'wish' }).offline.stars).toBeCloseTo(85, 12);
    // Online gain doesn't depend on following.
    expect(none.online).toEqual(follow.online);
  });

  it('loses a fifth of the followed star for each of its floors not unlocked', () => {
    // Offline rev 31039: following alone loses 20% per floor of the star not unlocked yet, wishing
    // doesn't. Stargazing rev 32700: Orion's floors are 65, 67 and 69 (World 2), 73 and 75
    // (World 3). With World 2 only, 2,880 clears give 57.6 stars × 0.85 × 3/5 an hour.
    const orion = { floorsPerMinute: 48, unlockedFloors: 3 };
    const follow = estimate(orion);
    expect(follow.offline.stars).toBeCloseTo(29.376, 12);
    expect(follow.followShare).toBe(0.6);
    expect(estimate({ ...orion, following: 'wish' }).offline.stars).toBeCloseTo(
      48.96,
      12,
    );
    expect(estimate({ ...orion, following: 'none' }).followShare).toBe(0.2);
  });

  it('clears the floors seen in-game at 4.05x game speed', () => {
    // Owner in-game, 2026-11-30 (D45): 195 floors a minute on auto at a 4.0522585x Game Speed
    // Multiplier, Lootbug 2x Speed included. 48 × 4.0522585 ≈ 194.5 a minute, 11,670.5 an hour.
    const measured = estimate({ floorsPerMinute: 48, gameSpeed: 4.0522585 });
    const floors = measured.floorsPerHour;
    expect(floors).toBeCloseTo(11670.5, 1);
    expect(Math.round(floors / 60)).toBe(195);
    // The scaling is confirmed, so the estimate no longer lists it as an assumption.
    expect(measured.assumptions).toEqual([
      'rates-as-given',
      'all-floors-unlocked',
      'super-stars-offline',
    ]);
  });

  it('combines the wiki rates at the 48 floors per minute cap', () => {
    // Floors rev 31647 (48/min), Stargazing rev 32700 (1/50, 1/100), Offline rev 31039 (0.85,
    // 1/5): 2,880 clears give 57.6 stars and 0.576 Super Stars an hour.
    const gain = estimate({
      floorsPerMinute: 48,
      autoCatchChance: 25,
      following: 'none',
    });
    expect(gain.spawned.stars).toBeCloseTo(57.6, 12);
    expect(gain.spawned.superStars).toBeCloseTo(0.576, 12);
    expect(gain.online.stars).toBeCloseTo(57.6 * 0.25, 12);
    expect(gain.offline.stars).toBeCloseTo(57.6 * 0.85 * 0.2 * 0.25, 12);
  });

  it('lists only the assumptions that change the numbers', () => {
    // Without double, triple or 10x chances: the rates as given, all 5 floors of the followed
    // star, and the Super Stars' offline factors.
    expect(estimate({}).assumptions).toEqual([
      'rates-as-given',
      'all-floors-unlocked',
      'super-stars-offline',
    ]);
    expect(
      estimate({ following: 'wish', superStarSpawnRate: 0 }).assumptions,
    ).toEqual(['rates-as-given']);
    const every = estimate({
      gameSpeed: 2,
      starSpawnRate: 60,
      doubleSpawnChance: 150,
      tripleSpawnChance: 10,
      unlockedFloors: 5,
    });
    expect(every.floorsPerHour).toBe(10000);
    expect(every.assumptions).toEqual([
      'rates-as-given',
      'chance-cap',
      'spawn-chance-uncapped',
      'super-stars-offline',
    ]);
    // Super Star spawn chance can pass 100%.
    expect(
      estimate({
        superTripleChance: 5,
        superTenChance: 5,
        superStarSpawnRate: 101,
      }).assumptions,
    ).toEqual([
      'rates-as-given',
      'all-floors-unlocked',
      'spawn-chance-uncapped',
      'super-stars-offline',
    ]);
  });

  it('lists each assumption only past the edge that decides it', () => {
    // Wishing, without Super Stars: only the rates as given.
    const quiet: Partial<StarGainInputs> = {
      following: 'wish',
      superStarSpawnRate: 0,
    };
    const listed = (changes: Partial<StarGainInputs>) =>
      estimate({ ...quiet, ...changes }).assumptions;
    expect(listed({})).toEqual(['rates-as-given']);
    // Game speed adds none: floor clears scale with it (owner in-game, 2026-11-30, D45).
    expect(listed({ gameSpeed: 0.5 })).toEqual(['rates-as-given']);
    // The star's floors count only when following.
    expect(listed({ following: 'none' })).toEqual(['rates-as-given']);
    // A chance of exactly 100% needs no cap.
    expect(listed({ doubleSpawnChance: 100 })).toEqual(['rates-as-given']);
    expect(listed({ tripleSpawnChance: 100 })).toEqual(['rates-as-given']);
    // A double and a triple together multiply, as the game shows (D45 [65], [67]).
    expect(listed({ doubleSpawnChance: 50, tripleSpawnChance: 50 })).toEqual([
      'rates-as-given',
    ]);
    // (1/50) × 50 is exactly one spawn per clear.
    expect(listed({ starSpawnRate: 50 })).toEqual(['rates-as-given']);
    // The same edges for Super Stars, which bring their offline factors.
    const superStars = ['rates-as-given', 'super-stars-offline'];
    expect(listed({ superStarSpawnRate: 1, superTripleChance: 100 })).toEqual(
      superStars,
    );
    expect(listed({ superStarSpawnRate: 1, superTenChance: 100 })).toEqual(
      superStars,
    );
    // (1/100) × 100 is exactly one Super Star spawn per star spawn.
    expect(listed({ superStarSpawnRate: 100 })).toEqual(superStars);
    // A Super Star triple and 10x together multiply too (check [66]: 30 seen): no assumption.
    expect(
      listed({
        superStarSpawnRate: 1,
        superTripleChance: 5,
        superTenChance: 5,
      }),
    ).toEqual(superStars);
  });

  it('lists buff factors only when a buff with an unproven factor changed a rate', () => {
    const quiet: Partial<StarGainInputs> = {
      following: 'wish',
      superStarSpawnRate: 0,
    };
    expect(estimate({ ...quiet, unprovenBuffs: [] }).assumptions).toEqual([
      'rates-as-given',
    ]);
    expect(
      estimate({ ...quiet, unprovenBuffs: ['2x_star_spawn_rate'] }).assumptions,
    ).toEqual(['rates-as-given', 'buff-factors']);
  });

  it('rejects impossible inputs', () => {
    expect(() => estimate({ floorsPerMinute: -1 })).toThrow(RangeError);
    expect(() => estimate({ starSpawnRate: Number.NaN })).toThrow(RangeError);
    expect(() => estimate({ tripleSpawnChance: -5 })).toThrow(RangeError);
    expect(() => estimate({ autoCatchChance: Infinity })).toThrow(RangeError);
  });
});

describe('starGainFits', () => {
  it('rejects rates whose counts pass the largest number', () => {
    expect(starGainFits(base)).toBe(true);
    // 5,000 clears × 1e308 overflow; at a Super Star Spawn Rate of 0 the count is Infinity × 0.
    expect(starGainFits({ ...base, gameSpeed: 1e308 })).toBe(false);
    expect(
      starGainFits({ ...base, gameSpeed: 1e308, superStarSpawnRate: 0 }),
    ).toBe(false);
    expect(starGainFits({ ...base, starSpawnRate: 1e307 })).toBe(false);
    expect(() => estimate({ gameSpeed: 1e308 })).toThrow(RangeError);
  });

  it('rejects a Super Star count that passes the largest number on its own', () => {
    // 100 star spawns an hour × 1e306 Super Star spawns each × 10 Super Stars; the stars fit.
    expect(
      starGainFits({ ...base, superStarSpawnRate: 1e308, superTenChance: 100 }),
    ).toBe(false);
  });

  it('gives every rate of stats that fit a goal time, in every following mode', () => {
    // 5,000 clears an hour pass the largest number past 3.6e304x game speed. Just below, 2e306
    // stars spawn an hour, and the offline counts must fit too, wherever the spawned ones do.
    for (const gameSpeed of [1e303, 1e304, 2e304, 3e304, 4e304]) {
      for (const autoCatchChance of [1, 50, 100]) {
        const stats = { ...base, gameSpeed, autoCatchChance };
        if (!starGainFits(stats)) continue;
        for (const following of ['wish', 'follow', 'none'] as const) {
          const gain = starGainEstimate({ ...stats, following });
          for (const rates of [gain.spawned, gain.online, gain.offline]) {
            expect(hoursToGoal(5000, rates.stars)).toBeGreaterThan(0);
            expect(hoursToGoal(5000, rates.superStars)).toBeGreaterThan(0);
          }
        }
      }
    }
  });
});

describe('hoursToGoal', () => {
  it('divides the goal by the hourly gain', () => {
    expect(hoursToGoal(1000, 50)).toBe(20);
    expect(hoursToGoal(0, 0)).toBe(0);
  });

  it('gives no time when nothing is gained', () => {
    expect(hoursToGoal(10, 0)).toBeUndefined();
  });

  it('rejects impossible inputs', () => {
    expect(() => hoursToGoal(-1, 5)).toThrow(RangeError);
    expect(() => hoursToGoal(5, Number.NaN)).toThrow(RangeError);
  });
});
