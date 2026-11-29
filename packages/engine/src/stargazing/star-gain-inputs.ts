import { skills } from '@aiom/data';
import { effectiveStats, type LoadedProfile } from '../profile/profile';
import { floorsPerHour, type StarGainInputs } from './star-gain';

/** Ctrl+F 'Stars' (follows a star) in the export's `skill_tree_nodes_array`. */
const CTRL_F_INDEX = (() => {
  const skill = skills.find((s) => s.id === 'ctrl_f_stars');
  if (skill === undefined) {
    throw new Error("Skill-tree data has no Ctrl+F 'Stars'");
  }
  return skill.jsonIndex;
})();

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

export type StarGainRead =
  /** Stat ids with no usable value: missing, or not a number ≥ 0. */
  | { readonly missing: readonly string[] }
  | {
      /** Every input but the player's choices, `following` and `unlockedFloors`. */
      readonly inputs: Omit<StarGainInputs, 'following' | 'unlockedFloors'>;
      readonly floorsPerMinute: number;
      readonly gameSpeed: number;
      /** Whether Ctrl+F 'Stars' is unlocked, so the player can choose to follow the star. */
      readonly followUnlocked: boolean;
      /** Where `followUnlocked` came from: the export's skill tree, or Follow Stars Unlocked. */
      readonly followFrom: 'skill_tree_nodes_array' | 'follow_stars_unlocked';
    };

/**
 * The player's `starGainEstimate` inputs, from export and manual stats, except the player's
 * choices. `following`: following must be turned on before going offline, and a wish keeps the
 * full gain without it (Offline). `unlockedFloors`: the export doesn't say which of the star's
 * floors are unlocked. Ctrl+F 'Stars' only decides whether `follow` can be chosen: the
 * export's skill tree says whether it is unlocked, or, without it, Follow Stars Unlocked.
 */
export function readStarGainInputs(loaded: LoadedProfile): StarGainRead {
  const stats = effectiveStats(loaded);
  const missing: string[] = [];
  const value = (id: string) => {
    const stat = stats[id];
    return stat === undefined || stat.source === 'missing'
      ? undefined
      : stat.value;
  };
  const number = (id: string): number => {
    const found = value(id);
    if (typeof found === 'number' && found >= 0) return found;
    missing.push(id);
    return 0;
  };
  const floorsPerMinute = number('floors_cleared_per_minute');
  const gameSpeed = number('game_speed_multi');
  const rates = {
    starSpawnRate: number('star_spawn_rate'),
    doubleSpawnChance: number('star_double_spawn_chance'),
    tripleSpawnChance: number('star_triple_spawn_chance'),
    superStarSpawnRate: number('super_star_spawn_multi'),
    superTripleChance: number('super_star_triple_chance'),
    superTenChance: number('super_star_10x_chance'),
    autoCatchChance: number('star_auto_catch_chance'),
  };
  const node = loaded.export?.stats.skill_tree_nodes_array?.[CTRL_F_INDEX];
  const unlocked = value('follow_stars_unlocked');
  const follow =
    node === undefined
      ? typeof unlocked === 'boolean'
        ? { unlocked, from: 'follow_stars_unlocked' as const }
        : undefined
      : { unlocked: node >= 1, from: 'skill_tree_nodes_array' as const };
  if (follow === undefined) missing.push('follow_stars_unlocked');
  if (follow === undefined || missing.length > 0) return { missing };
  return {
    inputs: {
      ...rates,
      floorsPerHour: floorsPerHour(floorsPerMinute, gameSpeed),
    },
    floorsPerMinute,
    gameSpeed,
    followUnlocked: follow.unlocked,
    followFrom: follow.from,
  };
}
