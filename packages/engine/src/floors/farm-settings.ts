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
import { permanentBuffs, toolStats } from '../buffs/buffs';
import { relicLevel } from '../items/items';
import { oreValues } from '../ores/values';
import type { LoadedProfile, StatValue } from '../profile/profile';
import {
  type DroneGain,
  droneGains,
  elixirBuffs,
  type FarmDrone,
  suitOf,
  voidPortalChance,
  voidPortalMulti,
  withoutGains,
} from './drones';
import {
  type FarmDroneSet,
  type FarmFloor,
  farmFloors,
  type FarmInputs,
  farmOreStats,
  farmPortalStats,
  farmVeinStats,
  otherDroneSets,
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
  /** The Elixir Drone always takes a slot when the player owns it. */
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
   * missing. Veins the player hasn't researched are left out; none is while
   * `vein_researched_array` is missing.
   */
  readonly targets: readonly FarmTarget[];
  /**
   * The target the output is for: the chosen one, or its kind's first when it isn't in `targets`, or the
   * chosen ore when no vein is.
   */
  readonly target: string;
}

export interface BestFloorResult extends BestFloorChoice {
  /** `farmFloors`, best first. */
  readonly floors: readonly FarmFloor[];
  /** `otherDroneSets` on the best floor. */
  readonly otherSets: readonly FarmDroneSet[];
  /** Drones the player can equip at once; a floor's best set can leave some free. */
  readonly droneCount: number;
  /** Without the Elixir Drone, `keepElixir` changes nothing. */
  readonly ownsElixir: boolean;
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
  if (id === 'ores_per_screen') return value >= 1 ? undefined : 'at least 1';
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
    goldenFloorRelic.jsonIndex === undefined
      ? undefined
      : imported?.stats.relics_array?.[goldenFloorRelic.jsonIndex];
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

/** The drones that change each kind's income. Veins get nothing from floor multipliers (Floors). */
const candidates: Readonly<Record<FarmTarget['kind'], readonly FarmDrone[]>> = {
  ore: ['chain_bomber', 'elixir', 'void', 'prism', 'minotaur'],
  vein: ['veinseeker', 'elixir', 'void', 'minotaur'],
};

/** A suit's name in the export's `is_drone_<name>_equipped` and `<name>_fuel_grade`. */
const exportName = (id: FarmDrone) => (id === 'chain_bomber' ? 'chain' : id);
const equippedFlag = (id: FarmDrone) => `is_drone_${exportName(id)}_equipped`;

/**
 * Reads the stats the tool needs, as tools read them (`toolStats`: the buffs that only ran at export
 * are out, items running at export stay in). It collects the ids with no usable value in `missing`, and
 * the ones the export's floor changes in `changed`.
 */
function statReader(loaded: LoadedProfile) {
  const stats = toolStats(loaded);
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
  /** A number the tool can use; undefined when there is none, without asking for it. */
  const usable = (id: string) => {
    const found = value(id);
    return typeof found === 'number' &&
      bestFloorRefusal(id, found) === undefined
      ? found
      : undefined;
  };
  const isExported = (id: string) => stats[id]?.source === 'export';
  const isTyped = (id: string) => stats[id]?.source === 'manual';
  /** Stat `id` away from `floor`, which changes it; undefined when that is unknown. */
  const away = (id: string, floor: number) => {
    if (id === 'golden_floor_chance') return relicGoldenFloorChance(loaded);
    if (id !== 'void_portal_chance') return undefined;
    // Its modifiers only multiply (Ores: Hattium's and Mintium's 0.40x), so they divide out.
    const found = usable(id);
    return found === undefined ? undefined : found / statOnFloor(id, 1, floor);
  };
  const number = (id: string): number => {
    if (isFloor(exportFloor) && isExported(id) && changedThere.has(id)) {
      const elsewhere = away(id, exportFloor);
      if (elsewhere !== undefined) return elsewhere;
      changed.add(id);
    }
    const found = usable(id);
    if (found !== undefined) return found;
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
  const numbers = <K extends string>(
    ids: readonly K[],
    read: (id: K) => number = number,
  ) => Object.fromEntries(ids.map((id) => [id, read(id)])) as Record<K, number>;
  return {
    missing,
    changed,
    exportFloor,
    value,
    usable,
    isExported,
    isTyped,
    number,
    flag,
    numbers,
  };
}

/**
 * The player's stats without any drone and what each owned drone adds to them, equipped and fueled at
 * its exported suit level and fuel grade. The drones equipped at export are in the exported stats, so
 * they come out first; a typed value counts as entered. An equipped suit is always owned, and a missing
 * level or grade counts as 0.
 * `void_portal_multi` is exported with the fuel bonus in it, also while the Void Drone is off
 * (`voidPortalMulti`). Without fuel a portal gives only the Void Portal Base Multiplier (in-game check,
 * 2026-12-03). No export has the drone equipped without fuel, so the multiplier with fuel is worked out
 * then. Void Portal Chance is exported only with the drone equipped (0 otherwise, Drones rev 32997), so
 * it is worked out when it wasn't.
 */
function farmInputs(
  loaded: LoadedProfile,
  { kind, keepElixir }: BestFloorSettings,
  read: ReturnType<typeof statReader>,
): FarmInputs {
  const exported = loaded.export?.stats;
  const suit = (id: FarmDrone) => ({
    level: exported?.drones_suit_level_array?.[suitOf(id).jsonIndex] ?? 0,
    grade: read.usable(`${exportName(id)}_fuel_grade`) ?? 0,
  });
  const owned = candidates[kind].filter((id) => {
    const listed = exported?.drones_suit_owned_array?.[suitOf(id).jsonIndex];
    return (listed ?? 0) >= 1 || read.value(equippedFlag(id)) === true;
  });
  const gains: Partial<Record<FarmDrone, readonly DroneGain[]>> = {};
  const atExport: DroneGain[] = [];
  for (const id of owned) {
    if (id === 'void' || id === 'elixir') continue;
    const now = suit(id);
    const name = equippedFlag(id);
    const equipped = read.flag(name);
    const fueled = read.flag(`${name}_and_fueled`);
    atExport.push(...droneGains(id, { ...now, equipped, fueled }));
    gains[id] = droneGains(id, { ...now, equipped: true, fueled: true });
  }
  const without = (id: string) => {
    const value = read.number(id);
    return read.isExported(id) ? withoutGains(id, value, atExport) : value;
  };
  const portalStat = (id: (typeof farmPortalStats)[number]) => {
    if (read.isTyped(id)) return read.number(id);
    if (id === 'void_portal_chance') {
      return read.flag('is_drone_void_equipped')
        ? without(id)
        : voidPortalChance(suit('void'), exported);
    }
    if (
      id === 'void_portal_multi' &&
      read.flag('is_drone_void_equipped') &&
      !read.flag('is_drone_void_equipped_and_fueled')
    ) {
      const all = without('all_void_portal_multi');
      return voidPortalMulti(suit('void').grade, all);
    }
    return without(id);
  };
  const elixir = () =>
    elixirBuffs({
      ...suit('elixir'),
      critChance: read.number('elixir_crit_chance'),
      critMulti: read.number('elixir_crit_multi'),
      obeliskLevel: read.number('obelisk_level'),
      permanent: new Set(permanentBuffs(loaded).map((buff) => buff.id)),
    });
  return {
    ore: kind === 'ore' ? read.numbers(farmOreStats, without) : undefined,
    vein: kind === 'vein' ? read.numbers(farmVeinStats, without) : undefined,
    portal: owned.includes('void')
      ? read.numbers(farmPortalStats, portalStat)
      : undefined,
    elixir: owned.includes('elixir') ? elixir() : undefined,
    gains,
    slots:
      owned.length > 0
        ? read.number('drone_count')
        : (read.usable('drone_count') ?? 0),
    keepElixir,
    world3SpeedFixed:
      (exported?.fishing_notices_array?.[WORLD_3_SPEED_NOTICE] ?? 0) >= 1,
    world4Quests:
      read.number('worlds_unlocked') >= 4
        ? read.number('world_4_quest_progress')
        : 0,
  };
}

/** The best floors for the chosen ore or vein, each with its best set of drones. */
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
  const researched = read.usable('vein_researched_array') ?? Infinity;
  const locked = new Set(
    veins.filter((v) => v.jsonIndex >= researched).map((v) => v.id),
  );
  const reachable = targets.filter(
    (t) => t.minFloor <= lastFloor && !locked.has(t.id),
  );
  const kind = reachable.some((t) => t.kind === settings.kind)
    ? settings.kind
    : 'ore';
  const ofKind = reachable.filter((t) => t.kind === kind);
  const target = ofKind.find((t) => t.id === settings[kind]) ?? ofKind[0];
  if (target === undefined) throw new Error(`no ${kind} on floor 1`);
  const choice: BestFloorChoice = { targets: reachable, target: target.id };
  const inputs = farmInputs(loaded, { ...settings, kind }, read);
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
    otherSets: otherDroneSets(target.id, best.floor, inputs),
    droneCount: inputs.slots,
    ownsElixir: inputs.elixir !== undefined,
    bomb:
      advised && inputs.ore !== undefined
        ? bombAdvice(target.id, best.floor, { ...inputs.ore, ...bombs })
        : undefined,
  };
}
