import { skills, stars, zones } from '@aiom/data';
import { Schema } from 'effect';
import { worldOfFloor } from '../floors/floors';
import { effectiveStats, type LoadedProfile } from '../profile/profile';
import {
  hoursToGoal,
  type StarGainStats,
  type StarRates,
  starGainEstimate,
} from './star-gain';
import { readStarGainInputs, type StarGainRead } from './star-gain-inputs';
import type { StarFollowing } from './stargazing';

/** Ctrl+S Stars (wishes a star) in the export's `skill_tree_nodes_array`. */
const CTRL_S_INDEX = (() => {
  const skill = skills.find((s) => s.id === 'ctrl_s_stars');
  if (skill === undefined) {
    throw new Error('Skill-tree data has no Ctrl+S Stars');
  }
  return skill.jsonIndex;
})();

const starIds: ReadonlySet<string> = new Set(stars.map((s) => s.id));

/** A star the player can pick: id and name. */
export interface StarChoice {
  readonly id: string;
  readonly name: string;
}

/** Each star's choice, built once so a list of choices keeps its items' identity. */
const starEntries = stars.map((star) => ({
  jsonIndex: star.jsonIndex,
  choice: { id: star.id, name: star.sourceId } satisfies StarChoice,
}));

/** Every star, in game order. */
export const starChoices: readonly StarChoice[] = starEntries.map(
  (entry) => entry.choice,
);

/**
 * The stars the player has unlocked, in game order: level ≥ 1 in the export's
 * `stars_star_level_array`, as a star at level 0 isn't unlocked yet (owner, 2026-12-01, D57).
 * Every star when the export lacks the array.
 */
export function unlockedStars(loaded: LoadedProfile): readonly StarChoice[] {
  const levels = loaded.export?.stats.stars_star_level_array;
  return levels === undefined
    ? starChoices
    : starEntries
        .filter((entry) => (levels[entry.jsonIndex] ?? 0) >= 1)
        .map((entry) => entry.choice);
}

const Floor = Schema.Int.check(Schema.isGreaterThanOrEqualTo(1));

/** The star gain estimator's choices, stored per user (D55). */
export const StarGainSettings = Schema.Struct({
  /** Id of the star the player farms (`stars`). */
  star: Schema.String.check(
    Schema.makeFilter((id) => (starIds.has(id) ? undefined : 'unknown star')),
  ),
  following: Schema.Literals(['none', 'follow', 'wish']),
  /** Stars to gain. */
  goal: Schema.optionalKey(
    Schema.Finite.check(Schema.isGreaterThanOrEqualTo(0)),
  ),
  /** Highest floor the player has reached, asked only when the export can't tell. */
  highestFloor: Schema.optionalKey(Floor),
});
export type StarGainSettings = typeof StarGainSettings.Type;

export const starGainDefaults: StarGainSettings = {
  star: 'aries',
  following: 'none',
};

/** What the export says of the player's floor progress. */
export interface FloorProgress {
  /** Worlds Unlocked, 1 to 4. */
  readonly worldsUnlocked?: number | undefined;
  /** Current Floor. */
  readonly currentFloor?: number | undefined;
  /** Highest floor reached, from the player. */
  readonly highestFloor?: number | undefined;
}

/** Last floor of the worlds before the highest unlocked one: reaching a world clears them. */
const lastFloorBefore = (world: number) =>
  Math.max(0, ...zones.filter((z) => z.world < world).map((z) => z.maxFloor));

/**
 * How many of a star's floors (`stars[].floors`) are unlocked: one the player has reached (floors
 * advance one by one, Floors rev 31647), not one in a world not unlocked yet (Offline rev 31039:
 * Orion's floors split between World 2 and World 3), even below `highestFloor`. With
 * `highestFloor`, every floor above the floors known reached is locked; without it, such a floor in
 * an unlocked world gives `undefined`.
 */
export function unlockedStarFloors(
  floors: readonly number[],
  progress: FloorProgress,
): number | undefined {
  const { worldsUnlocked } = progress;
  const reached = Math.max(
    progress.currentFloor ?? 0,
    progress.highestFloor ?? 0,
    worldsUnlocked === undefined ? 0 : lastFloorBefore(worldsUnlocked),
  );
  let unlocked = 0;
  for (const floor of floors) {
    if (
      worldsUnlocked !== undefined &&
      worldOfFloor(floor, zones) > worldsUnlocked
    )
      continue;
    if (floor <= reached) unlocked += 1;
    else if (progress.highestFloor === undefined) return undefined;
  }
  return unlocked;
}

/** A floor stat as a whole number ≥ 1, or `undefined`. */
const floorStat = (loaded: LoadedProfile, id: string) => {
  const stat = effectiveStats(loaded)[id];
  const value = stat?.source === 'missing' ? undefined : stat?.value;
  return typeof value === 'number' && Number.isInteger(value) && value >= 1
    ? value
    : undefined;
};

export interface StarGainResult {
  /** The stars the player can pick (`unlockedStars`). */
  readonly stars: readonly StarChoice[];
  /** Id of the star counted: the chosen one, or the first unlocked when it isn't unlocked. */
  readonly star: string;
  readonly followUnlocked: boolean;
  /** Ctrl+S Stars from the export's skill tree; false without a skill tree, which can't tell. */
  readonly wishUnlocked: boolean;
  /** The chosen mode, or `none` when it isn't unlocked. */
  readonly following: StarFollowing;
  /** Following, and only `highestFloor` can tell how many of the star's floors are unlocked. */
  readonly asksHighestFloor: boolean;
  readonly online: StarRates;
  /** `undefined` while `asksHighestFloor` and `highestFloor` is unset. */
  readonly offline: StarRates | undefined;
  /** Hours to `goal`, online and offline; `undefined` when never reached or unknown. */
  readonly goalHours?: {
    readonly online: number | undefined;
    readonly offline: number | undefined;
  };
}

export type StarGainOutput =
  | Exclude<StarGainRead, { readonly inputs: StarGainStats }>
  /** No star is unlocked yet (`unlockedStars`). */
  | { readonly noStars: true }
  | StarGainResult;

/**
 * The star gain estimator's output for `settings`: stars and Super Stars per hour, online and
 * offline (`starGainEstimate`), and the hours to the goal. A star that isn't unlocked counts as
 * the first unlocked one. Following counts the star's floors `unlockedStarFloors` finds unlocked; a
 * mode that isn't unlocked counts as `none`.
 */
export function starGain(
  loaded: LoadedProfile,
  settings: StarGainSettings,
): StarGainOutput {
  const choices = unlockedStars(loaded);
  const star = (choices.find((c) => c.id === settings.star) ?? choices.at(0))
    ?.id;
  if (star === undefined) return { noStars: true };
  const read = readStarGainInputs(loaded);
  if (!('inputs' in read)) return read;
  const node = loaded.export?.stats.skill_tree_nodes_array?.[CTRL_S_INDEX];
  const wishUnlocked = node !== undefined && node >= 1;
  const unlocked = { follow: read.followUnlocked, wish: wishUnlocked };
  const following =
    settings.following !== 'none' && unlocked[settings.following]
      ? settings.following
      : 'none';
  const floors = stars.find((s) => s.id === star)?.floors ?? [];
  const progress = {
    worldsUnlocked: floorStat(loaded, 'worlds_unlocked'),
    currentFloor: floorStat(loaded, 'current_floor'),
  };
  const asksHighestFloor =
    following === 'follow' &&
    unlockedStarFloors(floors, progress) === undefined;
  // A stored highest floor counts only while the tool asks for it, so the player sees it.
  const unlockedFloors = unlockedStarFloors(floors, {
    ...progress,
    highestFloor: asksHighestFloor ? settings.highestFloor : undefined,
  });
  const estimate = starGainEstimate({
    ...read.inputs,
    following,
    unlockedFloors,
  });
  const offline =
    following === 'follow' && unlockedFloors === undefined
      ? undefined
      : estimate.offline;
  const { goal } = settings;
  return {
    stars: choices,
    star,
    followUnlocked: read.followUnlocked,
    wishUnlocked,
    following,
    asksHighestFloor,
    online: estimate.online,
    offline,
    ...(goal === undefined
      ? {}
      : {
          goalHours: {
            online: hoursToGoal(goal, estimate.online.stars),
            offline:
              offline === undefined
                ? undefined
                : hoursToGoal(goal, offline.stars),
          },
        }),
  };
}
