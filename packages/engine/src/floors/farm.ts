import {
  floorLayers,
  floorOreShareTable,
  floorPairs,
  noticeUpgrades,
  type Ore,
  type OreModifier,
  ores,
  veins,
  worldQuests,
  worlds,
  zones,
} from '@aiom/data';
import { resolveStat } from '../core/stat-key';
import { floorOreShares, worldOfFloor } from './floors';
import { chainedMultiplier, expectedLayeredMultiplier } from './layers';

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
type PortalStats = Readonly<Record<(typeof farmPortalStats)[number], number>>;
/** A portal of an unfueled Void Drone has a chance and nothing else. */
type UnfueledPortalStats = Pick<PortalStats, 'void_portal_chance'>;

export interface FarmInputs {
  /** Needed for an ore; veins don't read them. */
  readonly ore?: OreStats | undefined;
  /**
   * With the Void Drone equipped. While it isn't fueled, only the portal chance: a portal then gives
   * exactly 1x in total. The plain portal is confirmed in-game (2026-12-02); that golden, rainbow
   * and galactic ones give 1x too is our reading of it.
   */
  readonly portal?: PortalStats | UnfueledPortalStats | undefined;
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
  /** The floor gives more of the target with the Void Drone than without. */
  readonly portals: boolean;
  /** The target's income there as a share of the best floor's, 0 to 1. */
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

/** Average resources from a portal against the ore it replaced. */
function portalMultiplier(stats: PortalStats | UnfueledPortalStats): number {
  if (!('void_portal_multi' in stats)) return 1;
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

function sourcesOf(target: string): Sources {
  const vein = veins.find((v) => v.id === target);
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
 * Average of the target per rock on `floor`, against one rock that is it: `own` without the Void
 * Drone, `portals` with it. A portal replaces a rock with an ore picked evenly from Tin up to the
 * rock's own ore (Drones "Void Drone Mechanics").
 */
function perRock(
  { own, portaled }: Sources,
  floor: number,
  portal: FarmInputs['portal'],
): { readonly own: number; readonly portals: number } {
  const rocks = oresOn(floor);
  const sum = (of: (ore: Ore) => number) =>
    rocks.reduce((total, { ore, share }) => total + (share / 100) * of(ore), 0);
  const natural = sum((ore) => (own(ore, floor) ? 1 : 0));
  if (portal === undefined) return { own: natural, portals: 0 };
  const chance = Math.min(
    statOnFloor('void_portal_chance', portal.void_portal_chance, floor) / 100,
    1,
  );
  const brought = sum((ore) => {
    const pool = ores.slice(0, ore.jsonIndex + 1);
    return pool.filter(portaled).length / pool.length;
  });
  return {
    own: natural,
    portals:
      (1 - chance) * natural + chance * portalMultiplier(portal) * brought,
  };
}

/**
 * The floors up to `lastFloor` that give `target` (an ore's or a vein's id), best first, the lower
 * floor first on a tie. Every floor counts as cleared at the same pace at 1x speed: whether the
 * player can one-shot it isn't checked. The same target is compared with itself, so what doesn't
 * depend on the floor (cards, vein rarity and types, ore income) cancels out.
 */
export function farmFloors(
  target: string,
  lastFloor: number,
  inputs: FarmInputs,
): readonly FarmFloor[] {
  const sources = sourcesOf(target);
  const isOre = oreById.has(target);
  const oreStats = isOre ? inputs.ore : undefined;
  if (isOre && oreStats === undefined) {
    throw new RangeError('an ore needs the ore stats');
  }
  const rated = floors
    .filter((floor) => floor <= lastFloor)
    .map((floor) => {
      const rock = perRock(sources, floor, inputs.portal);
      const multiplier =
        oreStats === undefined ? 1 : oreMultiplier(floor, oreStats);
      return {
        floor,
        portals: rock.portals > rock.own,
        rate:
          Math.max(rock.own, rock.portals) *
          multiplier *
          floorSpeed(floor, inputs),
      };
    })
    .filter(({ rate }) => rate > 0)
    .sort((a, b) => b.rate - a.rate || a.floor - b.floor);
  const best = rated[0]?.rate ?? 1;
  return rated.map(({ floor, portals, rate }) => ({
    floor,
    portals,
    relative: rate / best,
    ores: oresOn(floor).map(({ ore, share }) => ({
      name: ore.sourceId,
      share,
      modifier: ore.modifier,
    })),
  }));
}
