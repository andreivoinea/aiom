import {
  ores,
  oreValueSpec,
  relicData,
  veins,
  workshopUpgrades,
  zones,
} from '@aiom/data';
import { Schema } from 'effect';
import {
  barBombStats,
  type BarBombStats,
  barsPerMarkedRock,
} from '../bombs/bars';
import { relicLevel } from '../items/items';
import { oreValues } from '../ores/values';
import {
  effectiveStats,
  type LoadedProfile,
  type StatValue,
} from '../profile/profile';
import {
  type FarmFloor,
  farmFloors,
  type FarmInputs,
  farmOreStats,
  farmPortalStats,
  statOnFloor,
  statsChangedOn,
  WORLD_3_SPEED_NOTICE,
} from './farm';

/** An ore (its bar is farmed on the same floor) or a vein the player can look for. */
export interface FarmTarget {
  readonly id: string;
  readonly name: string;
  readonly kind: 'ore' | 'vein';
  /** First floor with it. */
  readonly minFloor: number;
}

const targets: readonly FarmTarget[] = [
  ...ores.map(({ id, sourceId, minFloor }) => ({
    id,
    name: sourceId,
    kind: 'ore' as const,
    minFloor,
  })),
  ...veins.map(({ id, sourceId, zone }) => {
    const found = zones.find((z) => z.id === zone);
    if (found === undefined) throw new Error(`vein ${id} has no zone`);
    const { minFloor } = found;
    return { id, name: sourceId, kind: 'vein' as const, minFloor };
  }),
];
const targetIds: ReadonlySet<string> = new Set(targets.map((t) => t.id));

/** The best floor tool's choices, stored per user (D55). */
export const BestFloorSettings = Schema.Struct({
  /** Id of the ore or vein the player looks for. */
  target: Schema.String.check(
    Schema.makeFilter((id) =>
      targetIds.has(id) ? undefined : 'unknown ore or vein',
    ),
  ),
});
export type BestFloorSettings = typeof BestFloorSettings.Type;

export const bestFloorDefaults: BestFloorSettings = { target: 'tin' };

/** The bomb whose marked rocks give more bars of the ore's kind. */
export interface BombAdvice {
  readonly bomb: 'bomb_of_plenty' | 'transmuter_bomb';
  /** Its bars as a multiple of the other bomb's. */
  readonly times: number;
}

/** Every output has it, so the player can choose another target whatever this one lacks. */
export interface BestFloorChoice {
  /**
   * What can be farmed in the unlocked worlds, in game order; in World 1 while `worlds_unlocked` is
   * missing.
   */
  readonly targets: readonly FarmTarget[];
  /** The target the output is for: the chosen one, or the first when it isn't in `targets`. */
  readonly target: string;
}

export interface BestFloorResult extends BestFloorChoice {
  /** `farmFloors`, best first. */
  readonly floors: readonly FarmFloor[];
  /** The Void Drone at export: `off` leaves portals out, and `unfueled` ones give exactly 1x. */
  readonly voidDrone: 'fueled' | 'unfueled' | 'off';
  /** On the best floor. Undefined for a vein, without Bomb of Plenty or without a needed stat. */
  readonly bomb: BombAdvice | undefined;
}

export type BestFloorOutput =
  /** Stat ids with no usable value. */
  | (BestFloorChoice & { readonly missing: readonly string[] })
  /**
   * The export was made on a floor whose ores change these stats, so their values elsewhere are
   * unknown: it must be made again on another floor. The golden floor chance is one of them only
   * when the export has no relics to take it from.
   */
  | (BestFloorChoice & {
      readonly exportFloor: number;
      readonly changed: readonly string[];
    })
  | BestFloorResult;

/**
 * Why the tool can't use `value` for stat `id`: the range it needs, e.g. `above 0`; `undefined` when
 * it can. A multiplier of 0 is no value: it would leave every floor without income.
 */
export function bestFloorRefusal(
  id: string,
  value: StatValue,
): string | undefined {
  if (typeof value !== 'number') return undefined;
  if (id.endsWith('_multi')) return value > 0 ? undefined : 'above 0';
  return value >= 0 ? undefined : 'at least 0';
}

const lastKnownFloor = Math.max(...zones.map((zone) => zone.maxFloor));
const isFloor = (floor: number | undefined): floor is number =>
  floor !== undefined && floor >= 1 && floor <= lastKnownFloor;

const goldenFloorRelic = (() => {
  const id = 'mythic_relic_golden_floor_chance';
  const relic = relicData.relics.find((r) => r.id === id);
  if (relic === undefined) throw new Error(`Chests data has no ${id}`);
  return relic;
})();

/** Golden Floor Chance away from the floors that set it: relics are its only source (Stats/Ore). */
function relicGoldenFloorChance({
  export: imported,
}: LoadedProfile): number | undefined {
  const level =
    imported?.stats.relics_array?.[relicData.GOLDEN_FLOOR_CHANCE_RELIC_INDEX];
  return level === undefined || level < 0
    ? undefined
    : relicLevel(goldenFloorRelic, level) * goldenFloorRelic.effect.gain;
}

const PLENTY_INDEX = (() => {
  const id = 'w1_bomb_of_plenty_unlocked';
  const upgrade = workshopUpgrades.find((u) => u.id === id);
  if (upgrade === undefined) throw new Error(`Workshop data has no ${id}`);
  return upgrade.jsonIndex;
})();

const barCosts = new Map(
  oreValues(ores, oreValueSpec).map(({ ore, barCost }) => [ore, barCost]),
);

/** The better bomb for `ore`'s bars on `floor`; undefined when every craft is free. */
function bombAdvice(
  ore: string,
  floor: number | undefined,
  stats: BarBombStats,
): BombAdvice | undefined {
  const barCost = barCosts.get(ore);
  if (barCost === undefined || floor === undefined) return undefined;
  if (stats.free_craft_chance >= 100) return undefined;
  const on = (stat: 'golden_ore_chance' | 'golden_ore_multi') =>
    statOnFloor(stat, stats[stat], floor);
  const { plenty, transmuter } = barsPerMarkedRock(barCost, {
    ...stats,
    golden_ore_chance: on('golden_ore_chance'),
    golden_ore_multi: on('golden_ore_multi'),
  });
  return plenty >= transmuter
    ? { bomb: 'bomb_of_plenty', times: plenty / transmuter }
    : { bomb: 'transmuter_bomb', times: transmuter / plenty };
}

/**
 * The best floors for the chosen ore or vein, from export and manual stats. `effectiveStats` is
 * enough: no buff D50 divides out touches a stat read here; items running at export stay in.
 * `void_portal_multi` and `galactic_void_portal_multi` are exported with All Void Portal Multi
 * factored in: "Guides/Working With ExportStats/example.json" rev 26131 has 142.2733375 at fuel
 * grade 124, (3 + 124) × its 1.1202625, and 5.71333875, 5.1 × 1.1202625.
 * Assumption `all-portal-multi`: the base, golden and rainbow portal multipliers need no All Void
 * Portal Multi on top either.
 */
export function bestFloor(
  loaded: LoadedProfile,
  settings: BestFloorSettings,
): BestFloorOutput {
  const stats = effectiveStats(loaded);
  const missing: string[] = [];
  const changed: string[] = [];
  const value = (id: string) => {
    const stat = stats[id];
    return stat === undefined || stat.source === 'missing'
      ? undefined
      : stat.value;
  };
  const exportFloor = loaded.export?.stats.current_floor;
  const changedThere = isFloor(exportFloor)
    ? statsChangedOn(exportFloor)
    : new Set<string>();
  const number = (id: string): number => {
    if (stats[id]?.source === 'export' && changedThere.has(id)) {
      const elsewhere =
        id === 'golden_floor_chance'
          ? relicGoldenFloorChance(loaded)
          : undefined;
      if (elsewhere !== undefined) return elsewhere;
      changed.push(id);
    }
    const found = value(id);
    if (
      typeof found === 'number' &&
      bestFloorRefusal(id, found) === undefined
    ) {
      return found;
    }
    missing.push(id);
    return 0;
  };
  const flag = (id: string): boolean => {
    const found = value(id);
    if (typeof found === 'boolean') return found;
    missing.push(id);
    return false;
  };
  /** A record of `ids`' values; each is read, so `missing` lists them all. */
  const numbers = <K extends string>(ids: readonly K[]) =>
    Object.fromEntries(ids.map((id) => [id, number(id)])) as Record<K, number>;

  const world = number('worlds_unlocked');
  const lastFloor = Math.max(
    ...zones
      .filter((z) => z.world <= Math.max(world, 1))
      .map((z) => z.maxFloor),
  );
  const reachable = targets.filter((t) => t.minFloor <= lastFloor);
  const target =
    reachable.find((t) => t.id === settings.target) ?? reachable[0];
  if (target === undefined) throw new Error('no target on floor 1');
  const choice: BestFloorChoice = { targets: reachable, target: target.id };

  const equipped = flag('is_drone_void_equipped');
  const fueled = equipped && flag('is_drone_void_equipped_and_fueled');
  const portal = !equipped
    ? undefined
    : fueled
      ? numbers(farmPortalStats)
      : numbers(['void_portal_chance']);
  const inputs: FarmInputs = {
    ore: target.kind === 'ore' ? numbers(farmOreStats) : undefined,
    portal,
    world3SpeedFixed:
      (loaded.export?.stats.fishing_notices_array?.[WORLD_3_SPEED_NOTICE] ??
        0) >= 1,
    world4Quests: world >= 4 ? number('world_4_quest_progress') : 0,
  };
  if (missing.length > 0) return { ...choice, missing };
  if (isFloor(exportFloor) && changed.length > 0) {
    return { ...choice, exportFloor, changed };
  }
  const floors = farmFloors(target.id, lastFloor, inputs);
  const bombs = numbers(barBombStats);
  const advised =
    missing.length === 0 &&
    (loaded.export?.stats.workshop_array?.[PLENTY_INDEX] ?? 0) >= 1;
  return {
    ...choice,
    floors,
    voidDrone: fueled ? 'fueled' : equipped ? 'unfueled' : 'off',
    bomb:
      advised && inputs.ore !== undefined
        ? bombAdvice(target.id, floors[0]?.floor, { ...inputs.ore, ...bombs })
        : undefined,
  };
}
