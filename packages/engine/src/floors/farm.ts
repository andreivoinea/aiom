import {
  floorLayers,
  floorOreShareTable,
  floorPairs,
  noticeUpgrades,
  type Ore,
  type OreModifier,
  ores,
  veinLayers,
  type Vein,
  veins,
  worldQuests,
  worlds,
  zones,
} from '@aiom/data';
import { resolveStat } from '../core/stat-key';
import {
  averageBuff,
  type DroneGain,
  droneSets,
  type ElixirBuffs,
  type FarmDrone,
  farmDrones,
  noElixir,
  withGains,
} from './drones';
import { floorOreShares, worldOfFloor } from './floors';
import { chainedMultiplier, expectedLayeredMultiplier } from './layers';
import { veinChancePerOre, veinSpawnTarget } from './veins';

/** Export stats that set an ore's gain on a floor, veins' excluded (Floors: none affects veins). */
export const farmOreStats = [
  'golden_floor_chance',
  'golden_floor_multi',
  'rainbow_floor_chance',
  'rainbow_floor_multi',
  'galactic_floor_chance',
  'galactic_floor_multi',
  'prismatic_floor_chance',
  'prismatic_floor_multi',
  'golden_ore_chance',
  'golden_ore_multi',
  'rainbow_ore_chance',
  'rainbow_ore_multi',
] as const;

/** Export stats that set how many veins a zone's rock gives. */
export const farmVeinStats = [
  'vein_spawn_rate_multi',
  'vein_2x_spawn_array',
  'ores_per_screen',
  'golden_vein_chance',
  'golden_vein_multi',
  'rainbow_vein_chance',
  'rainbow_vein_multi',
  'gleaming_vein_chance',
  'gleaming_vein_multi',
] as const;

/** Export stats that set what a Void Drone's portals give. */
export const farmPortalStats = [
  'void_portal_chance',
  'void_portal_multi',
  'void_portal_base_multi',
  'golden_void_portal_chance',
  'golden_void_portal_multi',
  'rainbow_void_portal_chance',
  'rainbow_void_portal_multi',
  'galactic_void_portal_chance',
  'galactic_void_portal_multi',
] as const;

type OreStats = Readonly<Record<(typeof farmOreStats)[number], number>>;
type VeinStats = Readonly<Record<(typeof farmVeinStats)[number], number>>;
type PortalStats = Readonly<Record<(typeof farmPortalStats)[number], number>>;

/** The player's stats without any drone, and what each owned drone adds. */
export interface FarmInputs {
  /** Needed for an ore. */
  readonly ore?: OreStats | undefined;
  /** Needed for a vein. */
  readonly vein?: VeinStats | undefined;
  /** With the Void Drone, when the player owns it. */
  readonly portal?: PortalStats | undefined;
  /** The Elixir Drone's, when the player owns it. */
  readonly elixir?: ElixirBuffs | undefined;
  /** What the other owned drones do to the stats above. */
  readonly gains?: Readonly<Partial<Record<FarmDrone, readonly DroneGain[]>>>;
  /** Drones the player can equip at once (`drone_count`). */
  readonly slots: number;
  /** The Elixir Drone, when owned, always takes a slot. */
  readonly keepElixir: boolean;
  /** World 3's speed penalty is removed (Fishing notice 14). */
  readonly world3SpeedFixed: boolean;
  /** `world_4_quest_progress`: the quests completed, in order. */
  readonly world4Quests: number;
}

/** An ore of a floor and what it does to the floor or to itself. */
export interface FarmOre {
  readonly name: string;
  /** Percent of the floor's rocks. */
  readonly share: number;
  readonly modifier?: OreModifier | undefined;
}

/** A floor the target can be farmed on. */
export interface FarmFloor {
  readonly floor: number;
  readonly ores: readonly FarmOre[];
  /**
   * The best set of drones there, equipped and fueled; every one of them adds to the income, but a kept
   * Elixir Drone may add nothing.
   */
  readonly drones: readonly FarmDrone[];
  /** The Void Drone is one of them. */
  readonly portals: boolean;
  /** The target's income there as a share of the best floor's, 0 to 1. */
  readonly relative: number;
}

/** A set of drones on one floor. */
export interface FarmDroneSet {
  readonly drones: readonly FarmDrone[];
  /** The target's income with it as a share of the best set's, 0 to 1. */
  readonly relative: number;
}

/** What an ore's modifier does to one stat while the player is on the ore's floors. */
const modifierOf = ({ modifier }: Ore) => {
  if (modifier?.kind !== 'effect') return undefined;
  const stat = resolveStat(modifier.effect.stat, 'ores');
  return stat === undefined ? undefined : { ...modifier.effect, ...stat };
};

const oreById = new Map(
  ores.map((ore) => [ore.id, { ore, modifier: modifierOf(ore) }]),
);

const floors = floorPairs.flatMap((pair) => [pair.minFloor, pair.maxFloor]);

const rocksByFloor = new Map(
  floors.map((floor) => [
    floor,
    floorOreShares(floor, floorPairs, floorOreShareTable).map(
      ({ ore: id, share }) => {
        const rock = oreById.get(id);
        if (rock === undefined) throw new RangeError(`unknown ore ${id}`);
        return { ...rock, share };
      },
    ),
  ]),
);

const oresOn = (floor: number) => {
  const rocks = rocksByFloor.get(floor);
  if (rocks === undefined) throw new RangeError(`no floor ${String(floor)}`);
  return rocks;
};

/** Stats the modifiers of `floor`'s ores change. Portaled-in ores change none (Drones). */
export const statsChangedOn = (floor: number): ReadonlySet<string> =>
  new Set(oresOn(floor).flatMap(({ modifier }) => modifier?.key ?? []));

/**
 * `value` of `stat` on `floor`, with the modifiers of its two ores (Ores "Modifiers"): `=` locks
 * it, whatever the player has (in-game check, 2026-12-02), an `x` line multiplies it, and a `%` line
 * adds points to a chance (Prismatic Chance -15%) or changes a multiplier by that percentage (Game
 * speed -25%).
 */
export function statOnFloor(
  stat: string,
  value: number,
  floor: number,
): number {
  let result = value;
  for (const { modifier } of oresOn(floor)) {
    if (modifier?.key !== stat) continue;
    if (modifier.operator === '=') result = modifier.value;
    else if (modifier.unit === 'x') result *= modifier.value;
    else if (modifier.format === 'chance') result += modifier.value;
    else result *= 1 + modifier.value / 100;
  }
  return Math.max(result, 0);
}

/** The fishing notice that removes World 3's speed penalty, as the export's array counts it. */
export const WORLD_3_SPEED_NOTICE = (() => {
  const index = noticeUpgrades.findIndex((n) => n.id === 'notice_reward_14');
  if (index < 0) throw new Error('Fishing data has no World 3 speed notice');
  return index;
})();

/**
 * Game speed on `floor` against a World 1 floor, so also its floor clears (D45).
 * Assumption `speed-penalties-multiply`: an ore's game speed penalty and the world's multiply.
 */
export function floorSpeed(
  floor: number,
  inputs: Pick<FarmInputs, 'world3SpeedFixed' | 'world4Quests'>,
): number {
  const world = worldOfFloor(floor, zones);
  const penalty = worlds.find((w) => w.world === world)?.modifier?.value ?? 0;
  const restored = worldQuests
    .filter((quest) => quest.number <= inputs.world4Quests)
    .reduce((sum, { reward }) => {
      const isSpeed =
        reward.kind === 'effect' &&
        reward.effect.stat === 'World 4 Speed Modifier';
      return isSpeed ? sum - reward.effect.value : sum;
    }, 0);
  const left =
    world === 3 && inputs.world3SpeedFixed
      ? 0
      : world === 4
        ? penalty + restored
        : penalty;
  return statOnFloor('game_speed_multi', 1 + left / 100, floor);
}

/** Average ore gain multiplier of `floor`'s special floors and special ores. */
function oreMultiplier(floor: number, stats: OreStats): number {
  const on = (stat: keyof OreStats) => statOnFloor(stat, stats[stat], floor);
  const layers = {
    golden: {
      chance: on('golden_floor_chance'),
      multiplier: on('golden_floor_multi'),
    },
    rainbow: {
      chance: on('rainbow_floor_chance'),
      multiplier: on('rainbow_floor_multi'),
    },
    galactic: {
      chance: on('galactic_floor_chance'),
      multiplier: on('galactic_floor_multi'),
    },
    prismatic: {
      chance: on('prismatic_floor_chance'),
      multiplier: on('prismatic_floor_multi'),
    },
  };
  const special = chainedMultiplier([
    { chance: on('golden_ore_chance'), multiplier: on('golden_ore_multi') },
    { chance: on('rainbow_ore_chance'), multiplier: on('rainbow_ore_multi') },
  ]);
  return expectedLayeredMultiplier(floorLayers, layers) * special;
}

/**
 * Average veins from a rock of `vein`'s zone, over the time 3x Vein Spawn Rate runs and the time it
 * doesn't. At most every rock becomes a vein, so past that a higher spawn rate adds nothing (Veins
 * "Vein Spawn Rate").
 */
function veinsPerRock(
  vein: Vein,
  stats: VeinStats,
  { factor, uptime }: ElixirBuffs['vein'],
): number {
  const doubled = stats.vein_2x_spawn_array >= vein.jsonIndex;
  const chance = (buffed: number) =>
    veinChancePerOre(
      veinSpawnTarget(
        stats.vein_spawn_rate_multi * buffed,
        vein.spawnRarity,
        doubled,
      ),
      stats.ores_per_screen,
    );
  return (
    ((1 - uptime) * chance(1) + uptime * chance(factor)) *
    expectedLayeredMultiplier(veinLayers, {
      golden: {
        chance: stats.golden_vein_chance,
        multiplier: stats.golden_vein_multi,
      },
      rainbow: {
        chance: stats.rainbow_vein_chance,
        multiplier: stats.rainbow_vein_multi,
      },
      gleaming: {
        chance: stats.gleaming_vein_chance,
        multiplier: stats.gleaming_vein_multi,
      },
    })
  );
}

/**
 * Average resources from a portal against the ore it replaced.
 * Assumption `portal-multi-per-tier`: All Void Portal Multi, and so Minotaur's bonus, counts in the
 * multiplier of each tier a portal reaches, like All Floor Multi in each tier of a floor. Stats/Drones
 * rev 31215 gives it for every Void Portal, and no source contradicts it.
 */
function portalMultiplier(stats: PortalStats): number {
  const tiers = chainedMultiplier([
    {
      chance: stats.golden_void_portal_chance,
      multiplier: stats.golden_void_portal_multi,
    },
    {
      chance: stats.rainbow_void_portal_chance,
      multiplier: stats.rainbow_void_portal_multi,
    },
    {
      chance: stats.galactic_void_portal_chance,
      multiplier: stats.galactic_void_portal_multi,
    },
  ]);
  return stats.void_portal_base_multi * stats.void_portal_multi * tiers;
}

/** Which rocks give the target: the floor's own ones, and the ores a portal brings in. */
interface Sources {
  readonly own: (ore: Ore, floor: number) => boolean;
  readonly portaled: (ore: Ore) => boolean;
}

function sourcesOf(target: string, vein: Vein | undefined): Sources {
  if (vein === undefined) {
    if (!oreById.has(target)) throw new RangeError(`unknown target ${target}`);
    const isTarget = (ore: Ore) => ore.id === target;
    return { own: isTarget, portaled: isTarget };
  }
  const zoneAt = (floor: number) =>
    zones.find((z) => z.minFloor <= floor && floor <= z.maxFloor)?.id;
  return {
    own: (_, floor) => zoneAt(floor) === vein.zone,
    // Runite's floors span two zones: a portaled one always gives the first one's vein (Drones).
    portaled: (ore) => zoneAt(ore.minFloor) === vein.zone,
  };
}

/**
 * The share of `floor`'s rocks that give the target: `own` without a portal, `brought` when each is
 * one. A portal replaces a rock with an ore picked evenly from Tin up to the rock's own ore (Drones
 * "Void Drone Mechanics").
 */
function targetShares({ own, portaled }: Sources, floor: number) {
  const sum = (of: (ore: Ore) => number) =>
    oresOn(floor).reduce(
      (total, { ore, share }) => total + (share / 100) * of(ore),
      0,
    );
  return {
    own: sum((ore) => (own(ore, floor) ? 1 : 0)),
    brought: sum((ore) => {
      const pool = ores.slice(0, ore.jsonIndex + 1);
      return pool.filter(portaled).length / pool.length;
    }),
  };
}

/** A set of drones and the target's income with it, in units that only compare with each other. */
interface RatedSet {
  readonly drones: readonly FarmDrone[];
  readonly rate: number;
}

/**
 * What a rock that gives the target gives with drones that add `added` and `buffs`: `average` on every
 * floor, times the special floors and ores of `ore` for an ore.
 */
function rockYield(
  vein: Vein | undefined,
  inputs: FarmInputs,
  added: readonly DroneGain[],
  buffs: ElixirBuffs,
): { readonly average: number; readonly ore?: OreStats } {
  if (vein !== undefined) {
    if (inputs.vein === undefined) {
      throw new RangeError('a vein needs the vein stats');
    }
    const stats = withGains(inputs.vein, added);
    return { average: veinsPerRock(vein, stats, buffs.vein) };
  }
  if (inputs.ore === undefined) {
    throw new RangeError('an ore needs the ore stats');
  }
  return {
    average: averageBuff(buffs.ore),
    ore: withGains(inputs.ore, added),
  };
}

/**
 * The sets of drones the player can equip, smaller ones first, rated on a floor. The rate is for floors
 * cleared at the same pace at 1x speed, whether or not the player can one-shot them, and leaves out
 * what no floor and no drone changes (cards, Ore and Vein Income Multiplier).
 */
function setRater(
  target: string,
  inputs: FarmInputs,
): (floor: number) => readonly RatedSet[] {
  const vein = veins.find((v) => v.id === target);
  const sources = sourcesOf(target, vein);
  const { portal, elixir, gains = {}, slots } = inputs;
  const owned = farmDrones.filter(
    (drone) =>
      gains[drone] !== undefined ||
      (drone === 'void' && portal !== undefined) ||
      (drone === 'elixir' && elixir !== undefined),
  );
  const kept = owned.filter(
    (drone) => drone === 'elixir' && inputs.keepElixir && slots >= 1,
  );
  const sets = droneSets(owned, slots, kept).map((drones) => {
    const added = drones.flatMap((drone) => gains[drone] ?? []);
    const buffs =
      elixir !== undefined && drones.includes('elixir') ? elixir : noElixir;
    return {
      drones,
      rock: rockYield(vein, inputs, added, buffs),
      speed: averageBuff(buffs.speed),
      portalMulti:
        portal !== undefined && drones.includes('void')
          ? portalMultiplier(withGains(portal, added))
          : undefined,
    };
  });
  return (floor) => {
    const { own, brought } = targetShares(sources, floor);
    const floorsCleared = floorSpeed(floor, inputs);
    const chance = Math.min(
      statOnFloor(
        'void_portal_chance',
        portal?.void_portal_chance ?? 0,
        floor,
      ) / 100,
      1,
    );
    return sets.map(({ drones, rock, speed, portalMulti }) => {
      const share =
        portalMulti === undefined
          ? own
          : (1 - chance) * own + chance * portalMulti * brought;
      const special =
        rock.ore === undefined ? 1 : oreMultiplier(floor, rock.ore);
      const rate = share * special * rock.average * speed * floorsCleared;
      return { drones, rate };
    });
  };
}

/**
 * The set with the highest rate, the smaller one on a tie: only a kept Elixir Drone in it may add
 * nothing.
 */
function bestSet(sets: readonly RatedSet[]): RatedSet {
  const top = Math.max(...sets.map((set) => set.rate));
  const best = sets.find((set) => set.rate === top);
  if (best === undefined) throw new Error('no set of drones');
  return best;
}

/**
 * The floors up to `lastFloor` that give `target` (an ore's or a vein's id), each with its best set of
 * drones, best first, the lower floor first on a tie.
 */
export function farmFloors(
  target: string,
  lastFloor: number,
  inputs: FarmInputs,
): readonly FarmFloor[] {
  const rate = setRater(target, inputs);
  const rated = floors
    .filter((floor) => floor <= lastFloor)
    .map((floor) => ({ floor, best: bestSet(rate(floor)) }))
    .filter(({ best }) => best.rate > 0)
    .sort((a, b) => b.best.rate - a.best.rate || a.floor - b.floor);
  const top = rated[0]?.best.rate ?? 1;
  return rated.map(({ floor, best }) => ({
    floor,
    drones: best.drones,
    portals: best.drones.includes('void'),
    relative: best.rate / top,
    ores: oresOn(floor).map(({ ore, share }) => ({
      name: ore.sourceId,
      share,
      modifier: ore.modifier,
    })),
  }));
}

/** How many sets `otherDroneSets` lists, before the one it may add. */
const OTHER_SETS = 3;

/**
 * The next best sets of drones on `floor` after its best one, best first: three, and the best one
 * without the Void Drone when the best set has it, or with it when that doesn't. But for that one, a set
 * in which a drone adds nothing isn't listed, unless it is a kept Elixir Drone.
 */
export function otherDroneSets(
  target: string,
  floor: number,
  inputs: FarmInputs,
): readonly FarmDroneSet[] {
  const sets = setRater(target, inputs)(floor);
  const best = bestSet(sets);
  const listed = sets
    .filter(
      (set) =>
        set !== best &&
        !sets.some(
          (smaller) =>
            smaller.drones.length < set.drones.length &&
            smaller.drones.every((drone) => set.drones.includes(drone)) &&
            smaller.rate >= set.rate,
        ),
    )
    .sort((a, b) => b.rate - a.rate)
    .slice(0, OTHER_SETS);
  const opposite = sets.filter(
    (set) => set.drones.includes('void') !== best.drones.includes('void'),
  );
  const added = opposite.length === 0 ? [] : [bestSet(opposite)];
  return [...new Set([...listed, ...added])]
    .sort((a, b) => b.rate - a.rate)
    .map(({ drones, rate }) => ({ drones, relative: rate / best.rate }));
}
