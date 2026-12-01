import { skills } from '@aiom/data';
import { permanentBuffs, timedBuffs } from '../buffs/buffs';
import { effectiveStats, type LoadedProfile } from '../profile/profile';
import {
  type LootbugAdvisorInputs,
  lootbugAdviceFits,
  type LootbugChestStats,
  type LootbugEstimate,
  type LootbugSpeedStats,
  lowestLootbugGemCost,
  settledByPermanentBuffs,
} from './advisor';

/** The Stonks skill in the export's `skill_tree_nodes_array`. */
const STONKS_INDEX = (() => {
  const skill = skills.find((s) => s.id === 'stonks');
  if (skill === undefined) throw new Error('Skill-tree data has no Stonks');
  return skill.jsonIndex;
})();

/** The player's flag for the timed buff a 2x Game Speed purchase adds to (D49). */
const SPEED_FLAG = (() => {
  const buff = timedBuffs.find((b) =>
    b.lootbugBuffs.includes('gem_2x_game_speed'),
  );
  if (buff === undefined) throw new Error('Buff data has no 2x Game Speed');
  return `permanent_${buff.id}`;
})();

/**
 * Stat ids without a usable value. `missing`: no value, or a hand-entered one out of the range the
 * stat allows; the player can set it. `invalid`: the imported value is out of that range; only a
 * new export can change it.
 */
export interface LootbugUnusableStats {
  readonly missing: readonly string[];
  readonly invalid: readonly string[];
}

/** Why an estimate is left out of the inputs. */
export type LootbugEstimateGap =
  | LootbugUnusableStats
  /** Stat ids of the stats that scale the count, when it is too large to count. */
  | { readonly tooLarge: readonly string[] };

export type LootbugAdvisorRead =
  /** Lootbug Gem Cost Reduction has no usable value, so nothing is priced: every unusable stat. */
  | LootbugUnusableStats
  | {
      /** Without the input groups that `gaps` names. */
      readonly inputs: LootbugAdvisorInputs;
      /** Why an estimate is left out of `inputs`, for each one left out. */
      readonly gaps: Partial<
        Readonly<Record<LootbugEstimate, LootbugEstimateGap>>
      >;
      /**
       * Calculator:LootbugSpeed's "Stonks unlocked", from the export's skill tree: `unlocked` or
       * `locked`, or `no-skill-tree` when the export has none, which counts as locked.
       */
      readonly stonks: 'unlocked' | 'locked' | 'no-skill-tree';
      /** The player's Permanent 2x Game Speed flag; absent while they haven't set it. */
      readonly speedPermanent?: boolean;
    };

/**
 * The player's `lootbugAdvice` inputs, from the export and manual stats. Prices need only the
 * Lootbug Gem Cost Reduction; each estimate is left out, with its gap, when its own stats aren't
 * usable or are too large to count. Item Chests need the 2x Game Speed stats too. Stonks counts
 * only when the export's skill tree has the Stonks skill; then Stonks Chance and Multiplier are
 * read too. An export without a skill tree counts Stonks as locked: no manual stat can stand in
 * for the tree. The buffs the player marked as permanent (`permanentBuffs`) go in too.
 *
 * A value outside what the stat allows isn't usable: below 0, a Lootbug Gem Cost Reduction of
 * `lowestLootbugGemCost` or more, a freebie cooldown of 0, a jackpot or Stonks chance above 100, or
 * a refresh chance of 100 or more.
 */
export function readLootbugAdvisorInputs(
  loaded: LoadedProfile,
): LootbugAdvisorRead {
  return readInputs(loaded).result;
}

/**
 * The stat ids the advisor asks the player for, as manual stats: the Permanent 2x Game Speed flag
 * (D49), then each stat `readLootbugAdvisorInputs` reads that the export doesn't supply (no value,
 * or a hand-entered one). Stats a permanent 2x Game Speed settles aren't asked for.
 */
export function lootbugAdvisorManualStats(
  loaded: LoadedProfile,
): readonly string[] {
  return readInputs(loaded).asked;
}

function readInputs(loaded: LoadedProfile): {
  readonly result: LootbugAdvisorRead;
  readonly asked: readonly string[];
} {
  const stats = effectiveStats(loaded);
  const permanent = permanentBuffs(loaded);
  const flag = stats[SPEED_FLAG];
  /** Stats without a usable value, with the input group that reads them. */
  const unusable: {
    readonly id: string;
    readonly group: LootbugGroup;
    readonly imported: boolean;
  }[] = [];
  /** Stats read without an export value, with the input group that reads them. */
  const manual: { readonly id: string; readonly group: LootbugGroup }[] = [];
  const number = (
    group: LootbugGroup,
    id: string,
    valid: (value: number) => boolean = () => true,
  ): number => {
    const stat = stats[id];
    if (stat?.source !== 'export') manual.push({ id, group });
    const found =
      stat === undefined || stat.source === 'missing' ? undefined : stat.value;
    if (typeof found === 'number' && found >= 0 && valid(found)) return found;
    unusable.push({ id, group, imported: stat?.source === 'export' });
    return 0;
  };
  const node = loaded.export?.stats.skill_tree_nodes_array?.[STONKS_INDEX];
  const stonks =
    node === undefined ? 'no-skill-tree' : node >= 1 ? 'unlocked' : 'locked';
  const stonksUnlocked = stonks === 'unlocked';
  const gemCostReduction = number(
    'price',
    'lootbug_gem_cost_reduction',
    (v) => v < lowestLootbugGemCost,
  );
  const lootbugLootMulti = number('speed', 'lootbug_loot_multi');
  const itemChests: LootbugChestStats = {
    itemsPerChest: number('itemChests', 'chest_items_bonus'),
    itemDurationMulti: number('itemChests', 'item_duration_multi'),
  };
  const speed: LootbugSpeedStats = {
    lootbugLootMulti,
    freebieGems: number('speed', 'freebie_gems_bonus'),
    freebieCooldown: number('speed', 'freebie_cooldown_seconds', (v) => v > 0),
    jackpotChance: number('speed', 'freebie_5x_chance', (v) => v <= 100),
    refreshChance: number('speed', 'freebie_refresh_chance', (v) => v < 100),
    stonksChance: stonksUnlocked
      ? number('speed', 'stonks_chance', (v) => v <= 100)
      : undefined,
    stonksMulti: stonksUnlocked ? number('speed', 'stonks_multi') : undefined,
  };
  const unusableIn = (
    groups: readonly LootbugGroup[],
  ): LootbugUnusableStats => {
    const of = unusable.filter((u) => groups.includes(u.group));
    return {
      missing: of.filter((u) => !u.imported).map((u) => u.id),
      invalid: of.filter((u) => u.imported).map((u) => u.id),
    };
  };
  // A permanent 2x Game Speed settles its estimates at 0, so their stats aren't asked for.
  const settled = settledByPermanentBuffs(permanent);
  const asked: readonly LootbugGroup[] = [
    'price',
    ...(settled.speed && settled.itemChests ? [] : (['speed'] as const)),
    ...(settled.itemChests ? [] : (['itemChests'] as const)),
  ];
  const askedIds = [
    SPEED_FLAG,
    ...new Set(manual.filter((m) => asked.includes(m.group)).map((m) => m.id)),
  ];
  if (unusable.some((u) => u.group === 'price')) {
    return { result: unusableIn(asked), asked: askedIds };
  }
  const stonksScales = stonksUnlocked ? ['stonks_multi'] : [];
  const speedGap = gap(
    unusableIn(['speed']),
    () => lootbugAdviceFits({ gemCostReduction, speed }),
    [
      'lootbug_loot_multi',
      'freebie_gems_bonus',
      'freebie_cooldown_seconds',
      ...stonksScales,
    ],
  );
  const chestsGap = gap(
    unusableIn(['speed', 'itemChests']),
    () => lootbugAdviceFits({ gemCostReduction, speed, itemChests }),
    [
      'lootbug_loot_multi',
      'chest_items_bonus',
      'item_duration_multi',
      'freebie_gems_bonus',
      'freebie_cooldown_seconds',
      ...stonksScales,
    ],
  );
  const result: LootbugAdvisorRead = {
    inputs: {
      gemCostReduction,
      ...(speedGap === undefined ? { speed } : {}),
      ...(chestsGap === undefined ? { itemChests } : {}),
      ...(permanent.length === 0 ? {} : { permanent }),
    },
    gaps: {
      ...(speedGap === undefined || settled.speed ? {} : { speed: speedGap }),
      ...(chestsGap === undefined || settled.itemChests
        ? {}
        : { itemChests: chestsGap }),
    },
    stonks,
    ...(flag === undefined || flag.source === 'missing'
      ? {}
      : { speedPermanent: flag.value === true }),
  };
  return { result, asked: askedIds };
}

/** The input group that reads a stat: the price, or an estimate. */
type LootbugGroup = 'price' | LootbugEstimate;

/** An estimate's gap: its stats without a usable value, else its scales if it doesn't fit. */
const gap = (
  unusable: LootbugUnusableStats,
  fits: () => boolean,
  scales: readonly string[],
): LootbugEstimateGap | undefined => {
  if (unusable.missing.length > 0 || unusable.invalid.length > 0) {
    return unusable;
  }
  return fits() ? undefined : { tooLarge: scales };
};
