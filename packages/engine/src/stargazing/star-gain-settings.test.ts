import { stars } from '@aiom/data';
import { Effect, Schema } from 'effect';
import { describe, expect, it } from 'vitest';
import { parseExport } from '../profile/export';
import ownerExport from '../profile/fixtures/owner-v2.2.52.json' with { type: 'json' };
import {
  applyImport,
  emptyProfile,
  loadProfile,
  setManualStat,
} from '../profile/profile';
import {
  type StarGainResult,
  StarGainSettings,
  starChoices,
  starGain,
  starGainDefaults,
  unlockedStarFloors,
  unlockedStars,
} from './star-gain-settings';

const floorsOf = (id: string) => {
  const star = stars.find((s) => s.id === id);
  if (star === undefined) throw new Error(`no star ${id}`);
  return star.floors;
};

describe('unlockedStarFloors', () => {
  it("counts Orion's World 2 floors only, with World 3 locked", () => {
    // Offline rev 31039 (https://shminer.miraheze.org/w/index.php?oldid=31039): Orion is split
    // between World 2 and World 3 floors; following loses a fifth per floor not unlocked.
    // Stargazing rev 32700: Orion's floors are 65, 67, 69, 73 and 75; Floors rev 31647: World 2
    // ends at floor 72.
    expect(floorsOf('orion')).toEqual([65, 67, 69, 73, 75]);
    expect(unlockedStarFloors(floorsOf('orion'), { worldsUnlocked: 2 })).toBe(
      undefined,
    );
    expect(
      unlockedStarFloors(floorsOf('orion'), {
        worldsUnlocked: 2,
        currentFloor: 72,
      }),
    ).toBe(3);
  });

  it('counts every floor of the worlds before the highest unlocked one', () => {
    expect(unlockedStarFloors(floorsOf('orion'), { worldsUnlocked: 4 })).toBe(
      5,
    );
    // Aries' floors are all in World 1.
    expect(unlockedStarFloors(floorsOf('aries'), { worldsUnlocked: 1 })).toBe(
      undefined,
    );
    expect(
      unlockedStarFloors(floorsOf('aries'), {
        worldsUnlocked: 1,
        currentFloor: 26,
      }),
    ).toBe(5);
  });

  it('leaves floors above the current floor in the highest world to the highest floor reached', () => {
    const progress = { worldsUnlocked: 3, currentFloor: 69 };
    expect(unlockedStarFloors(floorsOf('orion'), progress)).toBe(undefined);
    expect(
      unlockedStarFloors(floorsOf('orion'), { ...progress, highestFloor: 74 }),
    ).toBe(4);
    // A highest floor below the current one doesn't lower it.
    expect(
      unlockedStarFloors(floorsOf('orion'), { ...progress, highestFloor: 1 }),
    ).toBe(3);
  });

  it('never counts a floor in a world not unlocked, whatever the highest floor reached', () => {
    // Floors rev 31647: Orion's 73 and 75 are in World 3.
    expect(
      unlockedStarFloors(floorsOf('orion'), {
        worldsUnlocked: 2,
        currentFloor: 72,
        highestFloor: 75,
      }),
    ).toBe(3);
  });

  it('counts the floors up to the highest floor reached without worlds', () => {
    expect(unlockedStarFloors(floorsOf('orion'), { highestFloor: 70 })).toBe(3);
    expect(unlockedStarFloors(floorsOf('orion'), {})).toBe(undefined);
    expect(unlockedStarFloors(floorsOf('orion'), { highestFloor: 75 })).toBe(5);
  });
});

describe('unlockedStars', () => {
  const load = (stats: object) =>
    loadProfile(
      applyImport(
        emptyProfile(new Date('2026-11-29T12:00:00.000Z')),
        Effect.runSync(parseExport(JSON.stringify({ ...ownerExport, stats }))),
        new Date('2026-11-29T12:00:00.000Z'),
      ),
    );

  it("lists the stars above level 0 in the owner's export, Aries to Orion", () => {
    const unlocked = unlockedStars(load(ownerExport.stats));
    expect(unlocked).toHaveLength(14);
    expect(unlocked.at(0)?.id).toBe('aries');
    expect(unlocked.at(-1)?.id).toBe('orion');
  });

  it('lists the same choice objects as starChoices, so a picker keeps its options', () => {
    const unlocked = unlockedStars(load(ownerExport.stats));
    expect(unlocked.every((c) => starChoices.includes(c))).toBe(true);
  });

  it('lists every star when the export has no star levels', () => {
    const stats = Object.fromEntries(
      Object.entries(ownerExport.stats).filter(
        ([key]) => key !== 'stars_star_level_array',
      ),
    );
    expect(unlockedStars(load(stats))).toEqual(starChoices);
  });
});

describe('StarGainSettings', () => {
  const decode = Schema.decodeUnknownResult(StarGainSettings);
  it('reads the defaults and rejects an unknown star', () => {
    expect(decode(starGainDefaults)._tag).toBe('Success');
    expect(decode({ ...starGainDefaults, star: 'sun' })._tag).toBe('Failure');
    expect(decode({ ...starGainDefaults, highestFloor: 0 })._tag).toBe(
      'Failure',
    );
  });
});

describe('starGain', () => {
  const now = new Date('2026-11-29T12:00:00.000Z');
  const owner = (stats: object = ownerExport.stats) =>
    loadProfile(
      Effect.runSync(
        setManualStat(
          applyImport(
            emptyProfile(now),
            Effect.runSync(
              parseExport(JSON.stringify({ ...ownerExport, stats })),
            ),
            now,
          ),
          'floors_cleared_per_minute',
          48,
          now,
        ),
      ),
    );
  const result = (output: ReturnType<typeof starGain>): StarGainResult => {
    if (!('online' in output)) throw new Error('no result');
    return output;
  };

  it("counts Wish as None without Ctrl+S in the owner's export", () => {
    // The owner's export: Worlds Unlocked 3, Current Floor 69, Ctrl+S Stars (node 68) 0.
    const wish = result(
      starGain(owner(), { ...starGainDefaults, following: 'wish' }),
    );
    const none = result(starGain(owner(), starGainDefaults));
    expect(wish.wishUnlocked).toBe(false);
    expect(wish.following).toBe('none');
    expect(wish.offline).toEqual(none.offline);
  });

  it('asks for the highest floor only when following a star the export cannot place', () => {
    const aries = result(
      starGain(owner(), { ...starGainDefaults, following: 'follow' }),
    );
    expect(aries.asksHighestFloor).toBe(false);
    const orion = { star: 'orion', following: 'follow' } as const;
    const unknown = result(starGain(owner(), orion));
    expect(unknown.asksHighestFloor).toBe(true);
    expect(unknown.offline).toBe(undefined);
    const three = result(starGain(owner(), { ...orion, highestFloor: 72 }));
    expect(three.asksHighestFloor).toBe(true);
    expect(three.offline?.stars).toBeCloseTo(
      ((aries.offline?.stars ?? 0) * 3) / 5,
    );
  });

  it('counts Follow as None while Ctrl+F is locked', () => {
    const nodes = [...ownerExport.stats.skill_tree_nodes_array];
    nodes[38] = 0;
    const locked = owner({
      ...ownerExport.stats,
      skill_tree_nodes_array: nodes,
    });
    const follow = result(
      starGain(locked, { ...starGainDefaults, following: 'follow' }),
    );
    expect(follow.followUnlocked).toBe(false);
    expect(follow.following).toBe('none');
    expect(follow.offline).toEqual(
      result(starGain(locked, starGainDefaults)).offline,
    );
  });

  it('counts Wish as locked without a skill tree', () => {
    const stats = Object.fromEntries(
      Object.entries(ownerExport.stats).filter(
        ([key]) => key !== 'skill_tree_nodes_array',
      ),
    );
    const profile = Effect.runSync(
      setManualStat(owner(stats).stored, 'follow_stars_unlocked', true, now),
    );
    const wish = result(
      starGain(loadProfile(profile), {
        ...starGainDefaults,
        following: 'wish',
      }),
    );
    expect(wish.wishUnlocked).toBe(false);
    expect(wish.following).toBe('none');
  });

  it("ignores a highest floor past the export's worlds", () => {
    // Worlds Unlocked 2 and Current Floor 72 place all of Orion's floors: 65, 67 and 69 reached,
    // 73 and 75 in World 3 (Floors rev 31647).
    const world2 = owner({
      ...ownerExport.stats,
      worlds_unlocked: 2,
      current_floor: 72,
    });
    const aries = result(
      starGain(world2, { ...starGainDefaults, following: 'follow' }),
    );
    const orion = result(
      starGain(world2, {
        star: 'orion',
        following: 'follow',
        highestFloor: 75,
      }),
    );
    expect(orion.asksHighestFloor).toBe(false);
    expect(orion.offline?.stars).toBeCloseTo(
      ((aries.offline?.stars ?? 0) * 3) / 5,
    );
  });

  it('gives the hours to the goal online and offline', () => {
    const settings = { ...starGainDefaults, goal: 5000 };
    const out = result(starGain(owner(), settings));
    expect(out.goalHours?.online).toBeCloseTo(5000 / out.online.stars);
    expect(out.goalHours?.offline).toBeCloseTo(
      5000 / (out.offline?.stars ?? 0),
    );
  });

  it('counts a star not unlocked as the first unlocked one', () => {
    const hercules = result(
      starGain(owner(), { ...starGainDefaults, star: 'hercules' }),
    );
    const aries = result(starGain(owner(), starGainDefaults));
    expect(hercules.star).toBe('aries');
    expect(hercules).toEqual(aries);
    expect(
      result(starGain(owner(), { ...starGainDefaults, star: 'orion' })).star,
    ).toBe('orion');
  });

  it("follows the first unlocked star's floors in place of a locked saved star", () => {
    // Aries locked: Taurus is the first unlocked star; its floors are all below Current Floor 69.
    // Hercules' 73 and 76 are in World 3 above it, so following Hercules would ask the highest floor.
    const levels = [...ownerExport.stats.stars_star_level_array];
    levels[0] = 0;
    const ariesLocked = owner({
      ...ownerExport.stats,
      stars_star_level_array: levels,
    });
    const fallback = result(
      starGain(ariesLocked, { star: 'hercules', following: 'follow' }),
    );
    const taurus = result(
      starGain(ariesLocked, { star: 'taurus', following: 'follow' }),
    );
    expect(fallback.star).toBe('taurus');
    expect(fallback.asksHighestFloor).toBe(false);
    expect(fallback.offline).toBeDefined();
    expect(fallback.offline).toEqual(taurus.offline);
  });

  it('gives no output while no star is unlocked', () => {
    const none = owner({
      ...ownerExport.stats,
      stars_star_level_array: ownerExport.stats.stars_star_level_array.map(
        () => 0,
      ),
    });
    expect(starGain(none, starGainDefaults)).toEqual({ noStars: true });
  });

  it('returns what the inputs read is missing', () => {
    const profile = loadProfile(
      applyImport(
        emptyProfile(now),
        Effect.runSync(parseExport(JSON.stringify(ownerExport))),
        now,
      ),
    );
    expect(starGain(profile, starGainDefaults)).toEqual({
      missing: ['floors_cleared_per_minute'],
    });
  });
});
