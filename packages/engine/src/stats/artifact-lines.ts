import { artifacts, type StatueState, statues } from '@aiom/data';
import { statuesOwned, statueState } from '../construct/statues';
import type { ExportStats } from '../profile/export';
import type { SourceLine } from './sources';

/** The manual stat each artifact's level is entered in (`manualStatTable.Prestige`). */
const artifactInputs: Readonly<Record<string, string>> = {
  t1_pickaxe_damage: 'artifact_t1_pickaxe_damage',
  t1_pickaxe_cost: 'artifact_t1_pickaxe_cost',
  t1_experience_gain_multiplier: 'artifact_t1_experience_gain',
  t1_free_craft_chance: 'artifact_t1_free_craft_chance',
  t1_triple_craft_chance: 'artifact_t1_triple_craft_chance',
  t1_pickaxe_radius: 'artifact_t1_pickaxe_radius',
  t1_ore_sell_price_multiplier: 'artifact_t1_ore_sell_price',
  t1_item_duration_multiplier: 'artifact_t1_item_duration',
  t1_bomb_damage: 'artifact_t1_bomb_damage',
  t1_obelisk_cooldown: 'artifact_t1_obelisk_cooldown',
  t2_pickaxe_damage: 'artifact_t2_pickaxe_damage',
  t2_bomb_damage: 'artifact_t2_bomb_damage',
  t2_prestige_point_gain_multiplier: 'artifact_t2_prestige_point_gain',
  t2_pickaxe_super_crit_chance: 'artifact_t2_pickaxe_super_crit',
  t2_floor_clear_requirement: 'artifact_t2_floor_clear_req',
  t3_pickaxe_damage: 'artifact_t3_pickaxe_damage',
  t3_bomb_damage: 'artifact_t3_bomb_damage',
  t3_bomb_super_crit_chance: 'artifact_t3_bomb_super_crit',
  t3_obelisk_armor_reduction: 'artifact_t3_obelisk_armor',
  t3_bomb_capacity: 'artifact_t3_bomb_capacity',
  t4_pickaxe_damage_per_statue_owned: 'artifact_t4_pickaxe_per_statue',
  t4_bomb_damage_per_statue_owned: 'artifact_t4_bomb_per_statue',
  t4_pickaxe_omega_crit_chance: 'artifact_t4_pickaxe_omega_crit',
  t4_bar_output_multiplier: 'artifact_t4_bar_output',
  t4_vein_spawn_rate_multiplier: 'artifact_t4_vein_spawn_rate',
};

/**
 * Statues owned, a gilded one as 2 and a platinized one as 3 (`statuesOwned`); undefined when a
 * statue's export value is missing or not one `statueState` knows.
 */
function ownedStatues(exports: ReadonlyMap<string, unknown>) {
  const states: StatueState[] = [];
  for (const statue of statues) {
    const value = exports.get(statue.exportKey);
    if (
      typeof value !== 'number' ||
      !Number.isInteger(value) ||
      value < 0 ||
      value > 3
    ) {
      return undefined;
    }
    const state = statueState(value);
    if (state !== undefined) states.push(state);
  }
  return statuesOwned(states);
}

/**
 * The Prestige menu's lines: each artifact's lines at its level, a manual stat (`artifactInputs`)
 * set as `manual` once entered. A Tier 4 artifact `per` Statue Owned counts level × statues owned, as
 * `perLevel` counts a challenge reward's `per` (Prestige rev 29989).
 */
export function artifactLines(stats: ExportStats): SourceLine[] {
  const exports = new Map<string, unknown>(Object.entries(stats));
  const statueCount = ownedStatues(exports);
  return artifacts.flatMap((artifact) => {
    const manual = artifactInputs[artifact.id];
    const entered = manual === undefined ? undefined : exports.get(manual);
    const own = typeof entered === 'number' ? entered : undefined;
    const level =
      artifact.per === undefined || own === undefined || own <= 0
        ? own
        : statueCount === undefined
          ? undefined
          : own * statueCount;
    return artifact.effects.map((effect) => ({
      scope: 'prestige',
      menu: 'Prestige',
      source: artifact.id,
      names: [`Artifacts_${artifact.id}`, artifact.name],
      effect,
      level,
      ...(manual === undefined || own === undefined ? {} : { manual }),
    }));
  });
}
