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
  /** First and last floor it is on without portals: the ore's floors, the vein's zone. */
  readonly minFloor: number;
  readonly maxFloor: number;
}

const targets: readonly FarmTarget[] = [
  ...ores.map(({ id, sourceId, minFloor, maxFloor }) => ({
    id,
    name: sourceId,
    kind: 'ore' as const,
    minFloor,
    maxFloor,
  })),
  ...veins.map(({ id, sourceId, zone }) => {
    const found = zones.find((z) => z.id === zone);
    if (found === undefined) throw new Error(`vein ${id} has no zone`);
    const { minFloor, maxFloor } = found;
    return { id, name: sourceId, kind: 'vein' as const, minFloor, maxFloor };
  }),
];

const targetId = (kind: FarmTarget['kind']) => {
  const ids = new Set(targets.filter((t) => t.kind === kind).map((t) => t.id));
  return Schema.String.check(
    Schema.makeFilter((id) => (ids.has(id) ? undefined : `unknown ${kind}`)),
  );
};

/** The best floor tool's choices, stored per user (D55). */
export const BestFloorSettings = Schema.Struct({
  /** Which of `ore` and `vein` the player looks for; the other one's choice is kept. */
  kind: Schema.Literals(['ore', 'vein']),
  /** Id of the ore. */
  ore: targetId('ore'),
  /** Id of the vein. */
  vein: targetId('vein'),
  /** The Elixir Drone always takes a slot when the player owns it (read once the tool picks sets). */
  keepElixir: Schema.Boolean,
});
export type BestFloorSettings = typeof BestFloorSettings.Type;

export const bestFloorDefaults: BestFloorSettings = {
  kind: 'ore',
  ore: 'tin',
  vein: 'stone_vein',
  keepElixir: false,
};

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
  /** The target the output is for: the chosen one, or its kind's first when it isn't in `targets`. */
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
  floor: number,
  stats: BarBombStats,
): BombAdvice | undefined {
  const barCost = barCosts.get(ore);
  if (barCost === undefined) return undefined;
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
 * Reads the stats the tool needs. `effectiveStats` is enough: no buff D50 divides out touches a stat
 * read here; items running at export stay in. It collects the ids with no usable value in `missing`, and
 * the ones the export's floor changes in `changed`.
 */
function statReader(loaded: LoadedProfile) {
  const stats = effectiveStats(loaded);
  const missing = new Set<string>();
  const changed = new Set<string>();
  const exportFloor = loaded.export?.stats.current_floor;
  const changedThere = isFloor(exportFloor)
    ? statsChangedOn(exportFloor)
    : new Set<string>();
  const value = (id: string) => {
    const stat = stats[id];
    return stat === undefined || stat.source === 'missing'
      ? undefined
      : stat.value;
  };
  const number = (id: string): number => {
    if (stats[id]?.source === 'export' && changedThere.has(id)) {
      const elsewhere =
        id === 'golden_floor_chance'
          ? relicGoldenFloorChance(loaded)
          : undefined;
      if (elsewhere !== undefined) return elsewhere;
      changed.add(id);
    }
    const found = value(id);
    if (
      typeof found === 'number' &&
      bestFloorRefusal(id, found) === undefined
    ) {
      return found;
    }
    missing.add(id);
    return 0;
  };
  const flag = (id: string): boolean => {
    const found = value(id);
    if (typeof found === 'boolean') return found;
    missing.add(id);
    return false;
  };
  /** A record of `ids`' values; each is read, so `missing` lists them all. */
  const numbers = <K extends string>(ids: readonly K[]) =>
    Object.fromEntries(ids.map((id) => [id, number(id)])) as Record<K, number>;
  return { missing, changed, exportFloor, number, flag, numbers };
}

/**
 * The best floors for the chosen ore or vein, from export and manual stats.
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
  const read = statReader(loaded);
  const { missing, changed, exportFloor } = read;
  const world = read.number('worlds_unlocked');
  const lastFloor = Math.max(
    ...zones
      .filter((z) => z.world <= Math.max(world, 1))
      .map((z) => z.maxFloor),
  );
  const reachable = targets.filter((t) => t.minFloor <= lastFloor);
  const ofKind = reachable.filter((t) => t.kind === settings.kind);
  const target =
    ofKind.find((t) => t.id === settings[settings.kind]) ?? ofKind[0];
  if (target === undefined) throw new Error(`no ${settings.kind} on floor 1`);
  const choice: BestFloorChoice = { targets: reachable, target: target.id };
  const equipped = read.flag('is_drone_void_equipped');
  const fueled = equipped && read.flag('is_drone_void_equipped_and_fueled');
  const portal = !equipped
    ? undefined
    : fueled
      ? read.numbers(farmPortalStats)
      : read.numbers(['void_portal_chance']);
  const inputs: FarmInputs = {
    ore: settings.kind === 'ore' ? read.numbers(farmOreStats) : undefined,
    portal,
    world3SpeedFixed:
      (loaded.export?.stats.fishing_notices_array?.[WORLD_3_SPEED_NOTICE] ??
        0) >= 1,
    world4Quests: world >= 4 ? read.number('world_4_quest_progress') : 0,
  };
  if (missing.size > 0) return { ...choice, missing: [...missing] };
  if (isFloor(exportFloor) && changed.size > 0) {
    return { ...choice, exportFloor, changed: [...changed] };
  }
  const floors = farmFloors(target.id, lastFloor, inputs);
  const best = floors[0];
  if (best === undefined) throw new Error(`no floor gives ${target.id}`);
  const bombs = read.numbers(barBombStats);
  const advised =
    missing.size === 0 &&
    (loaded.export?.stats.workshop_array?.[PLENTY_INDEX] ?? 0) >= 1;
  return {
    ...choice,
    floors,
    voidDrone: fueled ? 'fueled' : equipped ? 'unfueled' : 'off',
    bomb:
      advised && inputs.ore !== undefined
        ? bombAdvice(target.id, best.floor, { ...inputs.ore, ...bombs })
        : undefined,
  };
}
