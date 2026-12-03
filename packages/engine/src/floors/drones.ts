import {
  archIdols,
  blackHoleBonuses,
  droneData,
  type DroneSuit,
  type ElixirBuff,
  skills,
  type StatEffect,
  type StatSource,
  type WikiEffect,
  worldUpgrades,
} from '@aiom/data';
import { requirementMet } from '../core/requirement';
import { statTotal } from '../core/stat';
import { keyedSource, resolveStat } from '../core/stat-key';
import { wikiLineAt } from '../core/wiki-line';
import type { ExportStats } from '../profile/export';

/** The drones that change an ore's or a vein's income (`droneData.droneSuits` ids), in game order. */
export const farmDrones = [
  'chain_bomber',
  'veinseeker',
  'elixir',
  'void',
  'prism',
  'minotaur',
] as const;
export type FarmDrone = (typeof farmDrones)[number];

const found = <T>(thing: T | undefined, name: string): T => {
  if (thing === undefined) throw new Error(`the data has no ${name}`);
  return thing;
};

/** The suit's data. */
export const suitOf = (id: FarmDrone): DroneSuit =>
  found(
    droneData.droneSuits.find((suit) => suit.id === id),
    id,
  );

/** The suit's name in the game. */
export const droneName = (id: FarmDrone): string => suitOf(id).sourceId;

/** What a drone does to one export stat: `(value + add) × factor`. */
export interface DroneGain {
  readonly stat: string;
  readonly add: number;
  readonly factor: number;
}

/** A suit's upgrade level and fuel grade, and whether it is equipped and fueled. */
export interface SuitState {
  readonly level: number;
  readonly grade: number;
  readonly equipped: boolean;
  readonly fueled: boolean;
}

/** All Void Portal Multi and the portal multipliers exported with it factored in (`droneGains`). */
const allPortalMultis = [
  'all_void_portal_multi',
  'void_portal_multi',
  'golden_void_portal_multi',
  'rainbow_void_portal_multi',
  'galactic_void_portal_multi',
];

/**
 * What suit `id` does to the export stats in its state. Its suit (ability and upgrade levels) and its
 * fuel bonus are a line each: a line's own values add up, the lines multiply or add.
 * - Chain is one factor, 1 + 50% + 10% per grade, on the whole Golden Floor Multiplier. A pair of real
 *   exports, one with Chain fueled, proves it exactly once the sources that changed in between (All
 *   Floor Multi, the Iris idol and the Impactium Bar upgrade) are taken out.
 * - Prism and Minotaur fit "Guides/Working With ExportStats/example.json" rev 26131, which has both
 *   fueled, but there is no pair: Prismatic Floor Multi without All Floor Multi, 11.119275, is Prism's
 *   2.55 (grade 30) × 4.3605, and All Void Portal Multi, 1.1202625, is Minotaur's 1.0325 (grade 12) ×
 *   1.085. Prism's chances add up, as Stats/Ore rev 32127 marks them. Assumption
 *   `minotaur-own-factor`: the coal upgrade to the same stat, which the export doesn't show, doesn't
 *   add up with it.
 * - Veinseeker: a pair of real exports, one with it equipped and fueled (level 15, grade 18), has Vein
 *   Spawn Rate at 1.4 times and Golden Vein Multiplier at 3.3 times. So the suit's 10% and its levels'
 *   2% each add up in one factor, although Stats/Veins rev 29813 marks both × (1.43), and the fuel
 *   bonus is 1 + 50% + 10% per grade, like Chain's. The split per level and grade is the wiki's. The
 *   same line gives Minotaur's damage bonuses, which no tool reads and no pair proves.
 * Minotaur's line names the Void Portal Multiplier, but it raises All Void Portal Multi (Stats/Drones
 * rev 31215). The same example export has that factored into the plain, rainbow (13.05 × it) and
 * galactic (5.1 × it) portal multipliers. Assumption `all-portal-multi`: into the golden one too, and
 * the Void Portal Base Multiplier needs none on top.
 */
export function droneGains(
  id: FarmDrone,
  { level, grade, equipped, fueled }: SuitState,
): readonly DroneGain[] {
  const suit = suitOf(id);
  const at = (effects: readonly StatEffect[], count: number) =>
    effects.flatMap((effect) => keyedSource(effect, count, 'drones') ?? []);
  const lines: readonly (readonly StatSource[])[] = [
    equipped
      ? [...at(suit.equipped, 1), ...at(suit.perUpgradeLevel, level)]
      : [],
    fueled ? [...at(suit.fuelled, 1), ...at(suit.perFuelGrade, grade)] : [],
  ];
  const of = (operation: StatSource['operation']) =>
    lines.map((line) => line.filter((s) => s.operation === operation));
  const stats = new Set(lines.flat().map((source) => source.stat));
  return [...stats].flatMap((stat) => {
    const add = of('add').reduce((sum, l) => statTotal(stat, sum, l), 0);
    const factor = of('multiply').reduce((f, l) => statTotal(stat, f, l), 1);
    const raised =
      id === 'minotaur' && stat === 'void_portal_multi'
        ? allPortalMultis
        : [stat];
    return raised.map((key) => ({ stat: key, add, factor }));
  });
}

/** `stats` with `gains` on top. */
export const withGains = <K extends string>(
  stats: Readonly<Record<K, number>>,
  gains: readonly DroneGain[],
): Readonly<Record<K, number>> => {
  const result: Record<K, number> = { ...stats };
  for (const { stat, add, factor } of gains) {
    for (const key in stats) {
      if (key === stat) result[key] = (result[key] + add) * factor;
    }
  }
  return result;
};

/** An exported `value` of `stat` without `gains`, the inverse of `withGains`. */
export const withoutGains = (
  stat: string,
  value: number,
  gains: readonly DroneGain[],
): number =>
  gains
    .filter((gain) => gain.stat === stat)
    .reduceRight((v, { add, factor }) => Math.max(v / factor - add, 0), value);

const schmortal = found(
  skills.find((skill) => skill.id === 'portal_schmortal'),
  'Portal Schmortal skill',
);
const blackHole = found(
  blackHoleBonuses.find((bonus) => bonus.id === 'black_hole_25'),
  '25th Black Hole bonus',
);
const themis = found(
  archIdols.find((idol) => idol.id === 'themis'),
  'Themis idol',
);
/**
 * Slipperite Bar's place in `regular_upgrades_array`, which lists the upgrades in the data's order: the
 * Chain pair of exports (`droneGains`) fits only with the Impactium Bar's level at its place there.
 */
const slipperiteIndex = worldUpgrades.findIndex(
  (upgrade) => upgrade.id === 'w4_void_portal_chance',
);
const slipperite = found(
  worldUpgrades[slipperiteIndex],
  'Slipperite Bar upgrade',
);

/**
 * Void Portal Chance with the Void Drone equipped at its suit level and fuel grade, from its sources
 * (Stats/Drones rev 31215): the suit, and the skill, black hole bonus, idol and bar upgrade, whose
 * levels the export has. The idol's bonus needs a Void fuel grade, its `quest`. The export doesn't show
 * the passive effect of the Rainbow Rift spell, so that is left out. A real export with the drone
 * equipped and none of the other sources proves the suit's part.
 */
export function voidPortalChance(
  { level, grade }: Pick<SuitState, 'level' | 'grade'>,
  stats: ExportStats | undefined,
): number {
  const state = { level, grade, equipped: true, fueled: true };
  const suit = withGains({ void_portal_chance: 0 }, droneGains('void', state));
  const points = (effects: readonly WikiEffect[] = [], count = 0) =>
    effects
      .filter(({ stat }) => resolveStat(stat)?.key === 'void_portal_chance')
      .reduce((sum, effect) => sum + wikiLineAt(effect, count).value, 0);
  const holes = stats?.black_hole_level ?? 0;
  const idols = stats?.idols_array?.[themis.jsonIndex] ?? 0;
  const idolActive =
    idols >= 1 &&
    requirementMet(themis.quest, (id) => {
      if (id === 'Void DroneFuelGrade') return grade;
      throw new RangeError(`unknown Themis requirement ${id}`);
    });
  return (
    suit.void_portal_chance +
    points(
      schmortal.effects,
      stats?.skill_tree_nodes_array?.[schmortal.jsonIndex],
    ) +
    points(blackHole.effects, holes >= blackHole.level ? 1 : 0) +
    points(themis.firstEffects, idolActive ? 1 : 0) +
    points(slipperite.effects, stats?.regular_upgrades_array?.[slipperiteIndex])
  );
}

/**
 * Void Portal Multiplier with the Void Drone fueled at `grade`: the suit's fuel bonus, 3 + 1 per grade,
 * × All Void Portal Multi. The suit's data line names the Void Portal Base Multiplier, but the export
 * has the bonus in this one: "Guides/Working With ExportStats/example.json" rev 26131 has 142.2733375
 * at grade 124, (3 + 124) × its 1.1202625, and real exports fit too, with the drone off and fueled.
 */
export function voidPortalMulti(grade: number, allPortalMulti: number): number {
  const state = { level: 0, grade, equipped: true, fueled: true };
  const gains = droneGains('void', state);
  return (
    withGains({ void_portal_base_multi: 0 }, gains).void_portal_base_multi *
    allPortalMulti
  );
}

/** A buff that multiplies by `factor` for a share of the time, `uptime` (0 to 1). */
export interface BuffShare {
  readonly factor: number;
  readonly uptime: number;
}

/** What the Elixir Drone's buffs give on top of the permanent ones. */
export interface ElixirBuffs {
  /** 2x Ore. */
  readonly ore: BuffShare;
  /** 3x Vein Spawn Rate. */
  readonly vein: BuffShare;
  /** 2x Game Speed. */
  readonly speed: BuffShare;
}

const never: BuffShare = { factor: 1, uptime: 0 };
export const noElixir: ElixirBuffs = { ore: never, vein: never, speed: never };

/** The average of a multiplier that is `factor` for `uptime` of the time. */
export const averageBuff = ({ factor, uptime }: BuffShare): number =>
  1 + uptime * (factor - 1);

/**
 * How long the fueled Elixir Drone keeps its 2x Ore, 3x Vein Spawn Rate and 2x Game Speed running, at
 * suit `level` and fuel `grade`. Every interval it gives one of the available buffs, each equally
 * likely, and a buff's duration adds to its timer (in-game check, 2026-11-30), so in the long run a
 * buff runs for its share of the time, r = duration ÷ (interval × buffs), up to all of it.
 * - The interval and the timers count game seconds, so the game speed cancels. A series of real exports
 *   fits that, the 10 equally likely buffs and a duration of 1 + 60% + 6% per grade: the fishing buff,
 *   whose timer counts real seconds, came within 2% of the expected number of times, about 1,000.
 * - The 2x Game Speed timer runs at the speed without itself: pairs of real exports have it falling
 *   half as fast as the others. While it runs the intervals pass `factor` times as fast, so its share of
 *   the real time, u = r × (1 + (factor − 1) × u), is r ÷ (1 − r) at 2x.
 * - 100% Star Auto-Catch keeps its slot: from 75% Auto-Catch on it gives 3x Experience instead (Drones
 *   rev 32997). The fishing buff comes with Obelisk 37.
 * A `permanent` buff runs anyway: the drone adds nothing to it. An interval of 0 or less, at a suit level
 * above the game's 15, keeps every buff running.
 */
export function elixirBuffs(inputs: {
  readonly level: number;
  readonly grade: number;
  /** Elixir Crit Chance, in percentage points. */
  readonly critChance: number;
  readonly critMulti: number;
  readonly obeliskLevel: number;
  /** `droneData.elixirBuffs` ids of the buffs the player marked as always running. */
  readonly permanent: ReadonlySet<string>;
}): ElixirBuffs {
  const gains = droneGains('elixir', {
    level: inputs.level,
    grade: inputs.grade,
    equipped: true,
    fueled: true,
  });
  const drone = withGains(
    { elixir_buff_interval_seconds: 0, elixir_buff_duration: 0 },
    gains,
  );
  const buffs: readonly ElixirBuff[] = droneData.elixirBuffs;
  const available = buffs.filter(
    ({ requirement, replacedBy }) =>
      requirement === undefined ||
      replacedBy !== undefined ||
      requirementMet(requirement, (id, menu) => {
        if (menu === 'Obelisk' && id === 'Level') return inputs.obeliskLevel;
        throw new RangeError(`unknown Elixir buff requirement ${id}`);
      }),
  ).length;
  const crit =
    1 + Math.min(inputs.critChance / 100, 1) * (inputs.critMulti - 1);
  const duration = (1 + drone.elixir_buff_duration / 100) * crit;
  const interval = Math.max(drone.elixir_buff_interval_seconds, 0);
  const share = (id: string): BuffShare => {
    const buff = found(
      buffs.find((b) => b.id === id),
      id,
    );
    const factor = buff.effects.reduce(
      (product, effect) =>
        product * (keyedSource(effect, 1, 'drones')?.value ?? 1),
      1,
    );
    if (inputs.permanent.has(id)) return { factor, uptime: 0 };
    const ratio = (buff.duration * duration) / (interval * available);
    const own = buff.durationExcludesOwnEffect === true ? factor : 1;
    return {
      factor,
      uptime: ratio * own >= 1 ? 1 : ratio / (1 - (own - 1) * ratio),
    };
  };
  return {
    ore: share('2x_ore'),
    vein: share('3x_vein_spawn_rate'),
    speed: share('2x_game_speed'),
  };
}

/**
 * Every set of at most `slots` of the `owned` drones that has every `kept` one, smaller sets first,
 * each in the order of `owned`.
 */
export const droneSets = (
  owned: readonly FarmDrone[],
  slots: number,
  kept: readonly FarmDrone[],
): readonly (readonly FarmDrone[])[] =>
  owned
    .reduce<readonly (readonly FarmDrone[])[]>(
      (sets, drone) => [...sets, ...sets.map((set) => [...set, drone])],
      [[]],
    )
    .filter(
      (set) =>
        set.length <= slots && kept.every((drone) => set.includes(drone)),
    )
    .sort((a, b) => a.length - b.length);
