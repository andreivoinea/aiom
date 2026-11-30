import { skills } from '@aiom/data';
import { effectiveStats, type LoadedProfile } from '../profile/profile';
import {
  type LootbugAdvisorInputs,
  lootbugAdviceFits,
  lowestLootbugGemCost,
} from './advisor';

/** The Stonks skill in the export's `skill_tree_nodes_array`. */
const STONKS_INDEX = (() => {
  const skill = skills.find((s) => s.id === 'stonks');
  if (skill === undefined) throw new Error('Skill-tree data has no Stonks');
  return skill.jsonIndex;
})();

export type LootbugAdvisorRead =
  /** Stat ids with no usable value: missing, or out of the range the stat allows. */
  | { readonly missing: readonly string[] }
  /** Stat ids of the multipliers that scale the counts, when the gems are too large to count. */
  | { readonly tooLarge: readonly string[] }
  | {
      readonly inputs: LootbugAdvisorInputs;
      /**
       * Calculator:LootbugSpeed's "Stonks unlocked", from the export's skill tree: `unlocked` or
       * `locked`, or `no-skill-tree` when the export has none, which counts as locked.
       */
      readonly stonks: 'unlocked' | 'locked' | 'no-skill-tree';
    };

/**
 * The player's `lootbugAdvice` inputs, from the export and manual stats. Stonks counts only when
 * the export's skill tree has the Stonks skill; then Stonks Multiplier is read too. An export
 * without a skill tree counts Stonks as locked: no manual stat can stand in for the tree.
 *
 * A value outside what the stat allows counts as missing: below 0, a Lootbug Gem Cost Reduction of
 * `lowestLootbugGemCost` or more, a freebie cooldown of 0, a jackpot chance above 100, or a
 * refresh chance of 100 or more.
 */
export function readLootbugAdvisorInputs(
  loaded: LoadedProfile,
): LootbugAdvisorRead {
  const stats = effectiveStats(loaded);
  const missing: string[] = [];
  const number = (
    id: string,
    valid: (value: number) => boolean = () => true,
  ): number => {
    const stat = stats[id];
    const found =
      stat === undefined || stat.source === 'missing' ? undefined : stat.value;
    if (typeof found === 'number' && found >= 0 && valid(found)) return found;
    missing.push(id);
    return 0;
  };
  const node = loaded.export?.stats.skill_tree_nodes_array?.[STONKS_INDEX];
  const stonks =
    node === undefined ? 'no-skill-tree' : node >= 1 ? 'unlocked' : 'locked';
  const stonksUnlocked = stonks === 'unlocked';
  const inputs: LootbugAdvisorInputs = {
    gemCostReduction: number(
      'lootbug_gem_cost_reduction',
      (v) => v < lowestLootbugGemCost,
    ),
    lootbugLootMulti: number('lootbug_loot_multi'),
    itemsPerChest: number('chest_items_bonus'),
    itemDurationMulti: number('item_duration_multi'),
    freebieGems: number('freebie_gems_bonus'),
    freebieCooldown: number('freebie_cooldown_seconds', (v) => v > 0),
    jackpotChance: number('freebie_5x_chance', (v) => v <= 100),
    refreshChance: number('freebie_refresh_chance', (v) => v < 100),
    stonksMulti: stonksUnlocked ? number('stonks_multi') : undefined,
  };
  if (missing.length > 0) return { missing };
  if (!lootbugAdviceFits(inputs)) {
    return {
      tooLarge: [
        'lootbug_loot_multi',
        'chest_items_bonus',
        'item_duration_multi',
        'freebie_gems_bonus',
        ...(stonksUnlocked ? ['stonks_multi'] : []),
      ],
    };
  }
  return { inputs, stonks };
}
