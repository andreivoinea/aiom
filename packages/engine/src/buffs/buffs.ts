import {
  droneData,
  exportStatDefinitions,
  itemData,
  lootbugData,
  type StatEffect,
  type StatScope,
} from '@aiom/data';
import { keyedSource } from '../core/stat-key';
import {
  checkActiveBuffs,
  type EffectiveStat,
  effectiveStats,
  type LoadedProfile,
  type StatValue,
} from '../profile/profile';

/** What a running buff does to one export stat: adds `value` to it, or multiplies it by `value`. */
export interface BuffEffect {
  readonly stat: string;
  readonly operation: 'add' | 'multiply';
  readonly value: number;
}

/** A timed buff, from every source that gives it. */
export interface TimedBuff {
  /** The id of its Elixir buff (`droneData.elixirBuffs`). */
  readonly id: string;
  readonly name: string;
  /** Its effects at level 1, by export stat key. */
  readonly effects: readonly BuffEffect[];
  /** `lootbugData.lootbugBuffs` ids with the same effects. */
  readonly lootbugBuffs: readonly string[];
  /** `itemData.items` ids that add to its timer. */
  readonly items: readonly string[];
}

/**
 * Left out (D50): 3x Fishing Tick Speed. Whether it divides the tick before or after the Fishing
 * Tick Reduction is unknown, so it can't be taken out of the exported tick.
 */
const leftOut = new Set(['3x_fishing_tick_speed']);

/**
 * Items that add to a buff's timer, by id: other items don't merge by effect (Strawberries' ×3 Exp
 * is not the Elixir's 3x Experience). A Blue Cow adds to the 2x Game Speed timer (in-game check,
 * 2026-11-30).
 */
const sameTimer = [{ item: 'blue_cow', buff: '2x_game_speed' }];

const exportKeys = new Set(exportStatDefinitions.map((d) => d.id));

/**
 * `effects` at level 1 by export stat key, when every one is an add or an ungrouped multiply of a
 * stat the export has, so it comes back out of the exported value exactly. Otherwise undefined.
 */
function exportEffects(
  effects: readonly StatEffect[],
  scope: StatScope,
): BuffEffect[] | undefined {
  const keyed: BuffEffect[] = [];
  for (const effect of effects) {
    const source = keyedSource(effect, 1, scope);
    if (
      source === undefined ||
      source.operation === 'set' ||
      source.group !== undefined ||
      !exportKeys.has(source.stat)
    ) {
      return undefined;
    }
    const { stat, operation, value } = source;
    keyed.push({ stat, operation, value });
  }
  return keyed.length === 0 ? undefined : keyed;
}

const sameEffects = (a: readonly BuffEffect[], b: readonly BuffEffect[]) =>
  a.length === b.length &&
  a.every((effect, i) => {
    const other = b[i];
    return (
      other?.stat === effect.stat &&
      other.operation === effect.operation &&
      other.value === effect.value
    );
  });

type Building = TimedBuff & {
  readonly lootbugBuffs: string[];
  readonly items: string[];
};

function deriveBuffs(): readonly TimedBuff[] {
  const buffs: Building[] = [];
  for (const { id, name, effects: lines } of droneData.elixirBuffs) {
    if (leftOut.has(id)) continue;
    const effects = exportEffects(lines, 'drones');
    if (effects === undefined) continue;
    buffs.push({ id, name, effects, lootbugBuffs: [], items: [] });
  }
  for (const { id, name, reward } of lootbugData.lootbugBuffs) {
    if (reward.kind !== 'buff') continue;
    const effects = exportEffects(reward.effects, 'lootbugs');
    if (effects === undefined) continue;
    const twin = buffs.find((buff) => sameEffects(buff.effects, effects));
    if (twin === undefined) {
      buffs.push({ id, name, effects, lootbugBuffs: [id], items: [] });
    } else twin.lootbugBuffs.push(id);
  }
  for (const { item, buff } of sameTimer) {
    const target = buffs.find((b) => b.id === buff);
    if (target === undefined || !itemData.items.some((i) => i.id === item)) {
      throw new Error(`Buff data has no ${buff} buff or ${item} item`);
    }
    target.items.push(item);
  }
  return buffs;
}

/**
 * The timed buffs whose effects tools can take out of the export: the Elixir buffs and the Lootbug
 * buffs with the same effects as one, with the items that add to their timers (D50).
 */
export const timedBuffs: readonly TimedBuff[] = deriveBuffs();

type Stats = Readonly<Record<string, EffectiveStat>>;

const isYes = (stat: EffectiveStat | undefined) =>
  stat !== undefined && stat.source !== 'missing' && stat.value === true;

const permanentIn = (stats: Stats) =>
  timedBuffs.filter((buff) => isYes(stats[`permanent_${buff.id}`]));

/**
 * The buffs ticked as running at the stored export's import (ids this version doesn't know are
 * ignored); undefined when it has no valid ticks for that import.
 */
export const tickedBuffs = (
  loaded: LoadedProfile,
): readonly TimedBuff[] | undefined => {
  const { ids } = checkActiveBuffs(loaded.stored.export);
  return ids === undefined
    ? undefined
    : timedBuffs.filter((buff) => ids.includes(buff.id));
};

const activeIn = (loaded: LoadedProfile, stats: Stats) =>
  tickedBuffs(loaded) ?? permanentIn(stats);

/** The buffs the player marked as always running (`permanent_<id>`, D49). */
export const permanentBuffs = (loaded: LoadedProfile): readonly TimedBuff[] =>
  permanentIn(effectiveStats(loaded));

/**
 * The buffs running when the stored export was taken: the ones ticked at its import (ids this
 * version doesn't know are ignored), or the permanent ones when it has no valid ticks.
 */
export const activeBuffs = (loaded: LoadedProfile): readonly TimedBuff[] =>
  activeIn(loaded, effectiveStats(loaded));

/** A stat as tools read it: an export value comes without the buffs that ran only at export. */
export type ToolStat =
  | Exclude<EffectiveStat, { readonly source: 'export' }>
  | (Extract<EffectiveStat, { readonly source: 'export' }> & {
      /** The value as exported. */
      readonly exported: StatValue;
      /** Buffs running at export, not permanent, taken out of it. */
      readonly removed: readonly TimedBuff[];
      /** Permanent buffs not running at export, put into it. */
      readonly reapplied: readonly TimedBuff[];
    });

const sum = (values: readonly number[]) => values.reduce((a, b) => a + b, 0);
const product = (values: readonly number[]) =>
  values.reduce((a, b) => a * b, 1);

/** (value − removed adds) ÷ removed factors × reapplied factors + reapplied adds (D50). */
function rebuffed(
  value: number,
  stat: string,
  removed: readonly TimedBuff[],
  reapplied: readonly TimedBuff[],
): number {
  const values = (
    buffs: readonly TimedBuff[],
    operation: BuffEffect['operation'],
  ) =>
    buffs
      .flatMap((buff) => buff.effects)
      .filter((e) => e.stat === stat && e.operation === operation)
      .map((e) => e.value);
  return (
    ((value - sum(values(removed, 'add'))) /
      product(values(removed, 'multiply'))) *
      product(values(reapplied, 'multiply')) +
    sum(values(reapplied, 'add'))
  );
}

/** Whether `buff` has an effect on the stat `id`. */
const touches = (id: string) => (buff: TimedBuff) =>
  buff.effects.some((effect) => effect.stat === id);

/**
 * Every stat as tools read it (D50), by id: `effectiveStats` with the export's values taken back
 * to the permanent buffs. Buffs ticked at import (`activeBuffs`) come out of them and permanent ones
 * go in; a buff both ticked and permanent stays. Manual values are used as entered.
 */
export function toolStats(
  loaded: LoadedProfile,
): Readonly<Record<string, ToolStat>> {
  const stats = effectiveStats(loaded);
  const permanent = permanentIn(stats);
  const active = activeIn(loaded, stats);
  const removed = active.filter((buff) => !permanent.includes(buff));
  const reapplied = permanent.filter((buff) => !active.includes(buff));
  return Object.fromEntries(
    Object.entries(stats).map(([id, stat]): [string, ToolStat] => {
      if (stat.source !== 'export') return [id, stat];
      const off = removed.filter(touches(id));
      const on = reapplied.filter(touches(id));
      const value =
        typeof stat.value === 'number' && off.length + on.length > 0
          ? rebuffed(stat.value, id, off, on)
          : stat.value;
      const buffs = { exported: stat.value, removed: off, reapplied: on };
      return [id, { ...stat, value, ...buffs }];
    }),
  );
}

/**
 * Export stats valid as exported (a number ≥ 0) that taking out every buff ticked at import makes
 * negative, by id, with the ticked buffs that touch each: the ticks don't fit the export (D50). It
 * checks the value as exported, so a buff both ticked and permanent counts, though `toolStats`
 * leaves it in. Without valid ticks the permanent buffs count as running, unchecked: empty.
 */
export function conflictingTicks(
  loaded: LoadedProfile,
): ReadonlyMap<string, readonly TimedBuff[]> {
  const conflicts = new Map<string, readonly TimedBuff[]>();
  const ticked = tickedBuffs(loaded);
  if (ticked === undefined) return conflicts;
  for (const [id, stat] of Object.entries(effectiveStats(loaded))) {
    const exported = stat.source === 'export' ? stat.value : undefined;
    if (typeof exported !== 'number' || exported < 0) continue;
    const on = ticked.filter(touches(id));
    if (on.length > 0 && rebuffed(exported, id, on, []) < 0) {
      conflicts.set(id, on);
    }
  }
  return conflicts;
}
