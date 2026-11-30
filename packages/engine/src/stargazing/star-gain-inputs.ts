import { skills } from '@aiom/data';
import { conflictingTicks, type ToolStat, toolStats } from '../buffs/buffs';
import type { LoadedProfile, StatValue } from '../profile/profile';
import { type StarGainStats, starGainFits } from './star-gain';

/** Ctrl+F 'Stars' (follows a star) in the export's `skill_tree_nodes_array`. */
const CTRL_F_INDEX = (() => {
  const skill = skills.find((s) => s.id === 'ctrl_f_stars');
  if (skill === undefined) {
    throw new Error("Skill-tree data has no Ctrl+F 'Stars'");
  }
  return skill.jsonIndex;
})();

/**
 * Buffs whose factors are proven exact (D50): 3x Super Star Spawn Rate, 3x Coal Production Speed
 * and 10x Bomb Recharge by the owner's exports with and without them, 2x Game Speed by the owner's
 * in-game check. Every other buff's factor is assumed (`buff-factors`).
 */
const provenFactors: ReadonlySet<string> = new Set([
  '3x_super_star_spawn_rate',
  '3x_coal_production_speed',
  '10x_bomb_recharge',
  '2x_game_speed',
]);

/** The buffs `toolStats` took out of `stat` or reapplied to it whose factors aren't proven. */
const unproven = (stat: ToolStat | undefined) =>
  stat?.source === 'export'
    ? [...stat.removed, ...stat.reapplied]
        .map((buff) => buff.id)
        .filter((id) => !provenFactors.has(id))
    : [];

/** A usable rate: a number ≥ 0. */
const isRate = (value: StatValue | undefined): value is number =>
  typeof value === 'number' && value >= 0;

/** Stats that change star income but that `starGainEstimate` leaves out: their stacking is unknown. */
export const starGainExcluded = [
  'all_star_multi',
  'star_supernova_chance',
  'star_supernova_multi',
  'star_supergiant_chance',
  'star_supergiant_multi',
  'star_radiant_chance',
  'star_radiant_multi',
  'novagiant_combo_multi',
  'super_star_supernova_chance',
  'super_star_supernova_multi',
  'super_star_supergiant_chance',
  'super_star_supergiant_multi',
  'super_star_radiant_chance',
  'super_star_radiant_multi',
] as const;

/** An export stat that taking out the ticked `buffs` would make negative. */
export interface TicksConflict {
  readonly stat: string;
  /** Ids of the ticked buffs (`timedBuffs`) that touch it, permanent ones included. */
  readonly buffs: readonly string[];
}

export type StarGainRead =
  /**
   * Export stats valid as exported that taking out the buffs ticked at import makes negative: the
   * ticks don't fit the export, so it must be imported again with the right ones.
   */
  | { readonly ticksConflicts: readonly TicksConflict[] }
  /** Stat ids with no usable value: missing, or not a number ≥ 0, as exported or as read. */
  | { readonly missing: readonly string[] }
  /** Stat ids of the rates that scale the counts, when the gain is too large to count. */
  | { readonly tooLarge: readonly string[] }
  | {
      /** Every input but the player's choices, `following` and `unlockedFloors`. */
      readonly inputs: StarGainStats;
      /** Whether Ctrl+F 'Stars' is unlocked, so the player can choose to follow the star. */
      readonly followUnlocked: boolean;
      /** Where `followUnlocked` came from: the export's skill tree, or Follow Stars Unlocked. */
      readonly followFrom: 'skill_tree_nodes_array' | 'follow_stars_unlocked';
    };

/**
 * The player's `starGainEstimate` inputs, from export and manual stats, except the player's
 * choices:
 * - `following`: following must be turned on before going offline, and a wish keeps the full gain
 *   without it (Offline). Ctrl+F 'Stars' only decides whether `follow` can be chosen: the export's
 *   skill tree says whether it is unlocked, or, without it, Follow Stars Unlocked.
 * - `unlockedFloors`: the export doesn't say which of the star's floors are unlocked.
 *
 * Assumption `rates-as-given`: every rate is read as `toolStats` gives it (D50): Game Speed
 * Multiplier, Star Spawn Rate, Super Star Spawn Rate, the double, triple, Super Star triple and 10x
 * chances, and auto-catch. An export's rates keep the world's speed penalty, so they fit an export
 * made on the star's world. The buffs ticked as running at export are taken out of them (a
 * factor divided out, 100% Star Auto-Catch's +100 subtracted) and the permanent ones reapplied; a
 * running buff that wasn't ticked stays in, so it counts as running.
 * Assumption `buff-factors`: `unprovenBuffs` lists the buffs taken out or reapplied whose factors
 * aren't proven. A rate that taking out the ticked buffs makes negative is a `ticksConflicts`
 * entry, not a missing stat: the export has it, so only importing again can fix it. That is checked
 * against the rate as exported (`conflictingTicks`), so a ticked buff that is also permanent can't
 * hide it.
 */
export function readStarGainInputs(loaded: LoadedProfile): StarGainRead {
  const stats = toolStats(loaded);
  const conflicts = conflictingTicks(loaded);
  const missing: string[] = [];
  const ticksConflicts: TicksConflict[] = [];
  const unprovenBuffs = new Set<string>();
  const value = (id: string) => {
    const stat = stats[id];
    return stat === undefined || stat.source === 'missing'
      ? undefined
      : stat.value;
  };
  const number = (id: string): number => {
    const stat = stats[id];
    for (const buff of unproven(stat)) unprovenBuffs.add(buff);
    const ticked = conflicts.get(id);
    if (ticked !== undefined) {
      ticksConflicts.push({ stat: id, buffs: ticked.map((b) => b.id) });
      return 0;
    }
    const found = value(id);
    // A permanent buff put back must not hide an exported value that is no rate.
    const given = stat?.source === 'export' ? stat.exported : found;
    if (isRate(found) && isRate(given)) return found;
    missing.push(id);
    return 0;
  };
  const rates = {
    floorsPerMinute: number('floors_cleared_per_minute'),
    gameSpeed: number('game_speed_multi'),
    starSpawnRate: number('star_spawn_rate'),
    doubleSpawnChance: number('star_double_spawn_chance'),
    tripleSpawnChance: number('star_triple_spawn_chance'),
    superStarSpawnRate: number('super_star_spawn_multi'),
    superTripleChance: number('super_star_triple_chance'),
    superTenChance: number('super_star_10x_chance'),
    autoCatchChance: number('star_auto_catch_chance'),
  };
  const inputs = {
    ...rates,
    unprovenBuffs: unprovenBuffs.size > 0 ? [...unprovenBuffs] : undefined,
  };
  const node = loaded.export?.stats.skill_tree_nodes_array?.[CTRL_F_INDEX];
  const unlocked = value('follow_stars_unlocked');
  const follow =
    node === undefined
      ? typeof unlocked === 'boolean'
        ? { unlocked, from: 'follow_stars_unlocked' as const }
        : undefined
      : { unlocked: node >= 1, from: 'skill_tree_nodes_array' as const };
  if (ticksConflicts.length > 0) return { ticksConflicts };
  if (follow === undefined) missing.push('follow_stars_unlocked');
  if (follow === undefined || missing.length > 0) return { missing };
  if (!starGainFits(inputs)) {
    return {
      tooLarge: [
        'game_speed_multi',
        'star_spawn_rate',
        'super_star_spawn_multi',
      ],
    };
  }
  return {
    inputs,
    followUnlocked: follow.unlocked,
    followFrom: follow.from,
  };
}
