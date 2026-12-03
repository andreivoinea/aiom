import { Effect, Schema } from 'effect';
import { describe, expect, it } from 'vitest';
import { parseExport } from '../profile/export';
import ownerExport from '../profile/fixtures/owner-v2.2.52.json' with { type: 'json' };
import {
  applyImport,
  emptyProfile,
  loadProfile,
  type Profile,
  setManualStat,
} from '../profile/profile';
import { farmOreStats } from './farm';
import {
  bestFloor,
  bestFloorDefaults,
  bestFloorRefusal,
  type BestFloorResult,
  BestFloorSettings,
} from './farm-settings';

const now = new Date('2026-11-29T12:00:00.000Z');
/**
 * The owner's export with `changes` to its stats; an `undefined` one is removed. `running` are the ids
 * of the timed buffs ticked at its import.
 */
const withStats = (
  changes: Record<string, unknown>,
  running?: readonly string[],
) =>
  loadProfile(
    applyImport(
      emptyProfile(now),
      Effect.runSync(
        parseExport(
          JSON.stringify({
            ...ownerExport,
            stats: { ...ownerExport.stats, ...changes },
          }),
        ),
      ),
      now,
      running,
    ),
  );
const ore = (id: string): BestFloorSettings => ({
  ...bestFloorDefaults,
  kind: 'ore',
  ore: id,
});
const vein = (id: string): BestFloorSettings => ({
  ...bestFloorDefaults,
  kind: 'vein',
  vein: id,
});
const resultOf = (
  changes: Record<string, unknown>,
  settings: BestFloorSettings,
): BestFloorResult => {
  const output = bestFloor(withStats(changes), settings);
  if (!('floors' in output)) throw new Error(JSON.stringify(output));
  return output;
};
const floor = (output: BestFloorResult, n: number) =>
  output.floors.find((f) => f.floor === n);

/** An export from floor 60, whose ores change no stat the tool reads. */
const neutral = { current_floor: 60, golden_floor_chance: 100 };
/** The owner had the Elixir Drone equipped. */
const noDrones = {
  drones_suit_owned_array: ownerExport.stats.drones_suit_owned_array.map(
    () => 0,
  ),
  is_drone_elixir_equipped: false,
};
const fueledVoid = {
  ...neutral,
  is_drone_void_equipped: true,
  is_drone_void_equipped_and_fueled: true,
  void_portal_chance: 40,
};

describe('bestFloor', () => {
  it('takes a golden floor chance the export floor sets from the relics', () => {
    // The owner exported on floor 69, where Cyrogem sets it to 50%; 20 relics of 5% give 100%
    // (Chests rev 32677). Blood Onyx's floor 68 keeps it, 70 sets it to 50%.
    const { relics_array: relics } = ownerExport.stats;
    const ratio = (changes: Record<string, unknown>) => {
      const output = resultOf(
        { golden_floor_multi: 5, ...noDrones, ...changes },
        ore('blood_onyx'),
      );
      return (
        (floor(output, 70)?.relative ?? 0) / (floor(output, 68)?.relative ?? 0)
      );
    };
    expect(ratio({})).toBeCloseTo(3 / 5);
    // 10 relics are 50%, whatever else the array holds.
    const half = relics.map((level, index) => (index === 14 ? 10 : level));
    expect(ratio({ relics_array: half })).toBeCloseTo(1);
    // On a floor that doesn't set it the export's own value counts.
    expect(
      ratio({ ...neutral, golden_floor_chance: 0, relics_array: relics }),
    ).toBeCloseTo(3);
  });

  it('refuses an ore when its value off the export floor is unknown', () => {
    const changed = (changes: Record<string, unknown>) =>
      bestFloor(withStats(changes), ore('tin'));
    expect(changed({ relics_array: undefined })).toMatchObject({
      exportFloor: 69,
      changed: ['golden_floor_chance'],
    });
    // Ores rev 32641: Carnivorian halves the rainbow multiplier on floors 65-66.
    expect(changed({ current_floor: 65 })).toMatchObject({
      exportFloor: 65,
      changed: ['rainbow_floor_multi'],
    });
    // Veins don't read them.
    expect(
      resultOf({ ...noDrones, relics_array: undefined }, vein('space_vein'))
        .floors[0]?.floor,
    ).toBe(25);
  });

  it('checks the export floor for exported values only, and only a floor that exists', () => {
    // A typed value isn't the export's, so no floor changed it.
    const typed = setManualStat(
      withStats({ current_floor: 65, rainbow_floor_multi: undefined }).stored,
      'rainbow_floor_multi',
      50,
      now,
    );
    expect(
      bestFloor(loadProfile(Effect.runSync(typed)), ore('tin')),
    ).toHaveProperty('floors');
    // The floors end at 132 (Floors rev 31647); others change nothing.
    for (const current_floor of [0, 200]) {
      expect(resultOf({ current_floor }, ore('tin')).floors[0]?.floor).toBe(1);
    }
  });

  it("stops at the last unlocked world's floor", () => {
    // The owner has 3 worlds; World 3 ends at floor 102 (Floors rev 31647).
    const all = resultOf(
      { ...neutral, vein_researched_array: 21 },
      ore('mvpd_1988'),
    );
    expect(all.targets.at(-1)?.id).toBe('neon_vein');
    expect(all.floors.map((f) => f.floor)).toEqual([102, 101]);
    const low = resultOf({ ...neutral, worlds_unlocked: 1 }, ore('mvpd_1988'));
    // Not reachable: the first ore, Tin, instead. World 1 ends at floor 42.
    expect(low.target).toBe('tin');
    expect(low.targets.at(-1)?.id).toBe('atomic_vein');
    expect(
      resultOf({ ...neutral, worlds_unlocked: 1 }, ore('cranium'))
        .floors.map((f) => f.floor)
        .sort((a, b) => a - b),
    ).toEqual([41, 42]);
  });

  it("removes World 3's speed penalty with notice 14", () => {
    // Portals bring Stone Veins everywhere: floor 73 against 70 shows the speed.
    const ratio = (notices: number[]) => {
      const output = resultOf(
        { ...fueledVoid, fishing_notices_array: notices },
        vein('stone_vein'),
      );
      return (
        (floor(output, 73)?.relative ?? 0) / (floor(output, 70)?.relative ?? 0)
      );
    };
    const none = Array.from({ length: 23 }, () => 0);
    const bought = none.map((level, i) => (i === 14 ? 1 : level));
    expect(ratio(none) / ratio(bought)).toBeCloseTo(0.7);
  });

  it('reads the World 4 quests once World 4 is unlocked', () => {
    // Floors rev 31647: quests 1 and 4 each give 10% of World 4's -80% back.
    const ratio = (quests: number) => {
      const output = resultOf(
        { ...fueledVoid, worlds_unlocked: 4, world_4_quest_progress: quests },
        vein('stone_vein'),
      );
      return (
        (floor(output, 107)?.relative ?? 0) / (floor(output, 70)?.relative ?? 0)
      );
    };
    expect(ratio(4) / ratio(0)).toBeCloseTo(2);
  });

  it('rates every floor for the drones the player owns', () => {
    expect(resultOf({ ...neutral, ...noDrones }, ore('tin'))).toMatchObject({
      droneCount: 3,
      otherSets: [],
      floors: [
        { floor: 1, drones: [], relative: 1 },
        { floor: 2, drones: [], relative: 0.625 },
      ],
    });
    // The owner has every suit but Prism and Minotaur, at level 13: portals 10% + 2% × 13 = 36%, and
    // at Void grade 18 they give (3 + 18) × 1.1 = 23.1x. Elixir, grade 25, gives one of 10 buffs every
    // 165 s for 3.1 times as long. Chain, grade 26: 4.1x on every floor (all are golden).
    const share = 0.8 * 0.64 + 0.36 * 23.1 * (0.8 / 3 + 0.2 / 4);
    const mithril = resultOf(neutral, ore('mithril'));
    expect(mithril.floors[0]).toMatchObject({
      floor: 5,
      drones: ['chain_bomber', 'elixir', 'void'],
    });
    const r = (seconds: number) => (seconds * 3.1) / (165 * 10);
    expect(mithril.otherSets).toEqual([
      {
        drones: ['chain_bomber', 'void'],
        relative: expect.closeTo((1 - r(120)) / (1 + r(180)), 9) as number,
      },
      {
        drones: ['chain_bomber', 'elixir'],
        relative: expect.closeTo(0.8 / share, 9) as number,
      },
      {
        drones: ['elixir', 'void'],
        relative: expect.closeTo(1 / 4.1, 9) as number,
      },
    ]);
    // Cranium is the 26th ore: on floor 42 a portal brings it 1/26 of the time, from its own half.
    const cranium = resultOf(neutral, ore('cranium'));
    expect(cranium.floors[0]).toMatchObject({
      floor: 42,
      drones: ['chain_bomber', 'elixir'],
    });
    expect(cranium.otherSets[0]).toEqual({
      drones: ['chain_bomber', 'elixir', 'void'],
      relative: expect.closeTo(0.64 + (0.36 * 23.1) / 26, 9) as number,
    });
  });

  it('gives the Elixir Drone a slot when asked to', () => {
    const one = { ...neutral, drone_count: 1 };
    const kept = { ...ore('mithril'), keepElixir: true };
    expect(resultOf(one, ore('mithril')).floors[0]?.drones).toEqual([
      'chain_bomber',
    ]);
    expect(resultOf(one, kept).floors[0]?.drones).toEqual(['elixir']);
    const unowned = resultOf({ ...one, ...noDrones }, kept);
    expect(unowned.floors[0]?.drones).toEqual([]);
    expect(resultOf(one, ore('mithril')).ownsElixir).toBe(true);
    expect(unowned.ownsElixir).toBe(false);
  });

  /** Expects the same floors, sets and incomes from an export with `changes` as from one without. */
  const expectSame = (
    settings: BestFloorSettings,
    changes: Record<string, unknown>,
    before: Record<string, unknown> = neutral,
  ) => {
    const incomes = (result: BestFloorResult) => ({
      floors: result.floors.map((f) => [f.floor, ...f.drones]),
      sets: result.otherSets.map((set) => set.drones),
      relative: [...result.floors, ...result.otherSets].map((f) =>
        Number(f.relative.toFixed(9)),
      ),
    });
    expect(incomes(resultOf({ ...before, ...changes }, settings))).toEqual(
      incomes(resultOf(before, settings)),
    );
  };

  it('takes the drones equipped at export out of the exported stats', () => {
    const { stats } = ownerExport;
    expectSame(ore('mithril'), {
      is_drone_chain_equipped: true,
      is_drone_chain_equipped_and_fueled: true,
      golden_floor_multi: stats.golden_floor_multi * 4.1,
    });
    // Equipped, not fueled: the Golden Floor Multiplier has no Chain in it.
    expectSame(ore('mithril'), { is_drone_chain_equipped: true });
    // Its factors would cancel if every set listed had Veinseeker, so one slot, and if no set reached
    // the spawn cap, so a screen of 3 rocks: each is a vein 54% of the time, with Elixir's 3x always.
    expectSame(
      vein('atomic_vein'),
      {
        is_drone_veinseeker_equipped: true,
        is_drone_veinseeker_equipped_and_fueled: true,
        vein_spawn_rate_multi: stats.vein_spawn_rate_multi * 1.36,
        golden_vein_multi: stats.golden_vein_multi * 3,
      },
      { ...neutral, drone_count: 1, ores_per_screen: 3 },
    );
    // Level 13: 36% while the Void Drone is equipped, 0% otherwise.
    expectSame(ore('mithril'), {
      is_drone_void_equipped: true,
      void_portal_chance: 36,
    });
    // Without fuel the portal multiplier is worked out, (3 + 18) × 1.2, whatever the export has.
    const unfueled = {
      is_drone_void_equipped: true,
      void_portal_chance: 36,
      void_portal_multi: 1,
    };
    expectSame(ore('mithril'), unfueled, {
      ...neutral,
      all_void_portal_multi: 1.2,
      void_portal_multi: 25.2,
    });
    const all = {
      ...neutral,
      drones_suit_owned_array: stats.drones_suit_owned_array.map(() => 1),
      drones_suit_level_array: stats.drones_suit_level_array.map(() => 10),
      prism_fuel_grade: 9,
      minotaur_fuel_grade: 19,
      drone_count: 5,
      rainbow_floor_chance: 100,
      golden_void_portal_chance: 50,
      rainbow_void_portal_chance: 50,
      galactic_void_portal_chance: 50,
    };
    // Prism: 0.25% × 11 and, fueled, 0.35% × 10 and +5% × 10. Minotaur: +0.25% × 20.
    expectSame(
      ore('mithril'),
      {
        is_drone_prism_equipped: true,
        is_drone_prism_equipped_and_fueled: true,
        galactic_floor_chance: stats.galactic_floor_chance + 2.75,
        prismatic_floor_chance: stats.prismatic_floor_chance + 3.5,
        prismatic_floor_multi: stats.prismatic_floor_multi * 1.5,
        is_drone_minotaur_equipped: true,
        is_drone_minotaur_equipped_and_fueled: true,
        void_portal_multi: stats.void_portal_multi * 1.05,
        golden_void_portal_multi: stats.golden_void_portal_multi * 1.05,
        rainbow_void_portal_multi: stats.rainbow_void_portal_multi * 1.05,
        galactic_void_portal_multi: stats.galactic_void_portal_multi * 1.05,
      },
      all,
    );
    expect(resultOf(all, ore('mithril')).floors[0]?.drones).toEqual([
      'chain_bomber',
      'elixir',
      'void',
      'prism',
      'minotaur',
    ]);
    expect(resultOf(all, vein('atomic_vein')).floors[0]?.drones).toEqual([
      'veinseeker',
      'elixir',
      'void',
      'minotaur',
    ]);
  });

  it('counts a typed value as entered, without the drones at export', () => {
    const { stored } = withStats({
      ...neutral,
      golden_floor_chance: 50,
      golden_floor_multi: undefined,
      is_drone_chain_equipped: true,
      is_drone_chain_equipped_and_fueled: true,
      drone_count: 1,
    });
    const typed = setManualStat(stored, 'golden_floor_multi', 5, now);
    const output = bestFloor(
      loadProfile(Effect.runSync(typed)),
      ore('cranium'),
    );
    if (!('floors' in output)) throw new Error(JSON.stringify(output));
    // Half the floors golden, 5x without Chain and 4.1 times that with it.
    expect(output.floors[0]?.drones).toEqual(['chain_bomber']);
    expect(
      output.otherSets.find((set) => set.drones.length === 0)?.relative,
    ).toBeCloseTo((0.5 + 0.5 * 5) / (0.5 + 0.5 * 20.5), 9);
  });

  /**
   * Cranium's income on floor 42 with the Void Drone as a share of the best set's, 1 − chance ×
   * (1 − multiplier ÷ 26), see above. `typed` is a stat id and its typed value.
   */
  const withVoid = (
    changes: Record<string, unknown>,
    typed?: readonly [string, number],
  ) => {
    const { stored } = withStats({ ...neutral, ...changes });
    const profile =
      typed === undefined
        ? stored
        : Effect.runSync(setManualStat(stored, ...typed, now));
    const result = bestFloor(loadProfile(profile), ore('cranium'));
    if (!('floors' in result)) throw new Error(JSON.stringify(result));
    const set = result.otherSets.find((s) => s.drones.includes('void'));
    return set?.relative ?? 0;
  };

  it('uses the exported or typed portal chance, and works it out with the drone off', () => {
    const chanceOf = (changes: Record<string, unknown>, typed?: number) =>
      (1 -
        withVoid(
          changes,
          typed === undefined ? undefined : ['void_portal_chance', typed],
        )) /
      (1 - 23.1 / 26);
    const equipped = { is_drone_void_equipped: true, void_portal_chance: 50 };
    expect(chanceOf(equipped)).toBeCloseTo(0.5);
    // Ores rev 32641: Hattium makes it 0.40x on floors 103-106, Mintium on 129-132. 20% there is 50%.
    for (const current_floor of [103, 132]) {
      const there = { ...equipped, void_portal_chance: 20, current_floor };
      expect(chanceOf(there)).toBeCloseTo(0.5);
      expect(chanceOf({ ...there, is_drone_void_equipped: false })).toBeCloseTo(
        0.36,
      );
      // A typed one isn't the export floor's.
      expect(
        chanceOf({ ...there, void_portal_chance: undefined }, 20),
      ).toBeCloseTo(0.2);
    }
    // Typed, it counts as entered with the drone off too.
    expect(chanceOf({ void_portal_chance: undefined }, 50)).toBeCloseTo(0.5);
    expect(chanceOf({ void_portal_chance: undefined })).toBeCloseTo(0.36);
    // Archaeology rev 32882: the first Themis, idol 31, adds 10% from Void fuel grade 100 on.
    const themis = ownerExport.stats.idols_array.map((n, i) =>
      i === 31 ? 1 : n,
    );
    expect(chanceOf({ idols_array: themis })).toBeCloseTo(0.36);
    expect(chanceOf({ idols_array: themis, void_fuel_grade: 100 })).toBeCloseTo(
      0.46,
    );
    // Whatever the export says without the drone.
    expect(
      chanceOf({ ...equipped, is_drone_void_equipped: false }),
    ).toBeCloseTo(0.36);
  });

  it('works the portal multiplier out only for an unfueled drone at export', () => {
    /** Without the base multiplier, 1.1. */
    const multiOf = (...of: Parameters<typeof withVoid>) =>
      ((withVoid(...of) - 0.64) * 26) / 0.36 / 1.1;
    const exported = { void_portal_multi: 10, all_void_portal_multi: 0.5 };
    const equipped = { is_drone_void_equipped: true, void_portal_chance: 36 };
    const fueled = { ...equipped, is_drone_void_equipped_and_fueled: true };
    expect(multiOf(exported)).toBeCloseTo(10);
    expect(multiOf({ ...exported, ...fueled })).toBeCloseTo(10);
    // Void grade 18.
    expect(multiOf({ ...exported, ...equipped })).toBeCloseTo(21 * 0.5);
    // Minotaur's +0.25% × 20 is in the exported All Void Portal Multi.
    const minotaur = {
      is_drone_minotaur_equipped: true,
      is_drone_minotaur_equipped_and_fueled: true,
      minotaur_fuel_grade: 19,
      all_void_portal_multi: 0.5 * 1.05,
    };
    expect(multiOf({ ...exported, ...equipped, ...minotaur })).toBeCloseTo(
      21 * 0.5,
    );
    const none = { ...exported, ...equipped, void_portal_multi: undefined };
    expect(multiOf(none, ['void_portal_multi', 4])).toBeCloseTo(4);
  });

  it('takes the buffs that only ran at export out, and adds no permanent one', () => {
    const spawn = '3x_vein_spawn_rate';
    /** What the Atomic Vein's income keeps without the Elixir Drone. */
    const withoutElixir = (
      changes: Record<string, unknown>,
      running: readonly string[],
      permanent: boolean,
    ) => {
      const { stored } = withStats({ ...neutral, ...changes }, running);
      const profile = Effect.runSync(
        setManualStat(stored, `permanent_${spawn}`, permanent, now),
      );
      const output = bestFloor(loadProfile(profile), vein('atomic_vein'));
      if (!('floors' in output)) throw new Error(JSON.stringify(output));
      return output.otherSets.find((s) => !s.drones.includes('elixir'))
        ?.relative;
    };
    const speed = 1 - (120 * 3.1) / (165 * 10);
    const timed = speed / (1 + (2 * (180 * 3.1)) / (165 * 10));
    const tripled = {
      vein_spawn_rate_multi: ownerExport.stats.vein_spawn_rate_multi * 3,
    };
    expect(withoutElixir({}, [], false)).toBeCloseTo(timed, 9);
    expect(withoutElixir(tripled, [spawn], false)).toBeCloseTo(timed, 9);
    expect(withoutElixir({}, [], true)).toBeCloseTo(speed, 9);
    // Drones rev 32997: the fishing buff, the tenth, comes with Obelisk 37.
    const ofNine = 1 - (120 * 3.1) / (165 * 9);
    expect(withoutElixir({ obelisk_level: 36 }, [], true)).toBeCloseTo(
      ofNine,
      9,
    );
    expect(withoutElixir({ obelisk_level: 37 }, [], true)).toBeCloseTo(
      speed,
      9,
    );
    // Half the buffs crit for twice as long: 1.5 times the duration.
    const crits = { elixir_crit_chance: 50, elixir_crit_multi: 2 };
    expect(withoutElixir(crits, [], true)).toBeCloseTo(
      1 - 1.5 * (1 - speed),
      9,
    );
  });

  it('compares the bombs for an ore only, with Bomb of Plenty and every stat', () => {
    const bombOf = (changes: Record<string, unknown>, settings = ore('tin')) =>
      resultOf({ ...neutral, ...changes }, settings).bomb;
    // Bombs rev 32863: Bomb of Plenty for easy to craft bars, the Transmuter for hard ones. The
    // owner's bars: one crossover in the ores up to World 3.
    const bombs = resultOf(neutral, ore('tin'))
      .targets.filter((t) => t.kind === 'ore')
      .map((t) => bombOf({}, ore(t.id))?.bomb);
    const crossover = bombs.indexOf('transmuter_bomb');
    expect(crossover).toBeGreaterThan(0);
    expect(bombs).toEqual(
      bombs.map((_, i) =>
        i < crossover ? 'bomb_of_plenty' : 'transmuter_bomb',
      ),
    );
    expect(bombOf({}, vein('space_vein'))).toBeUndefined();
    expect(bombOf({ craft_5x_chance: undefined })).toBeUndefined();
    expect(bombOf({ workshop_array: undefined })).toBeUndefined();
    const locked = ownerExport.stats.workshop_array.map(() => 0);
    expect(bombOf({ workshop_array: locked })).toBeUndefined();
    // No average exists when every craft is free.
    expect(bombOf({ free_craft_chance: 100 })).toBeUndefined();
  });

  it('reads the golden ore stats as on the best floor', () => {
    // Ores rev 32641: Carpetite halves the golden ore multiplier on its floors, 115-116. Bomb of
    // Plenty (2x) turns every ore golden, the Transmuter none, and its own bars are negligible.
    const goldChance = {
      ...neutral,
      worlds_unlocked: 4,
      world_4_quest_progress: 0,
      golden_ore_chance: 0,
      golden_ore_multi: 6,
      bomb_of_plenty_make_gold_chance: 100,
      bomb_of_plenty_multi: 2,
      bomb_trans_apply_bop_chance: 0,
      bomb_transmuter_multi: 1e-9,
    };
    expect(resultOf(goldChance, ore('carpetite'))).toMatchObject({
      bomb: { bomb: 'bomb_of_plenty', times: expect.closeTo(2 * 3) as number },
    });
    expect(resultOf(goldChance, ore('tin'))).toMatchObject({
      bomb: { bomb: 'bomb_of_plenty', times: expect.closeTo(2 * 6) as number },
    });
  });

  it('asks for what the export lacks, and only what the target needs', () => {
    const without = {
      ...neutral,
      golden_floor_multi: undefined,
      worlds_unlocked: undefined,
    };
    expect(bestFloor(withStats(without), ore('tin'))).toMatchObject({
      missing: ['worlds_unlocked', 'golden_floor_multi'],
    });
    const manual = loadProfile(
      Effect.runSync(
        setManualStat(withStats(without).stored, 'worlds_unlocked', 1, now),
      ),
    );
    expect(bestFloor(manual, vein('stone_vein'))).toMatchObject({
      target: 'stone_vein',
      droneCount: 3,
    });
  });
});

describe('the drone stats', () => {
  it('are asked for only with a drone that needs them for the target', () => {
    const missingFor = (
      settings: BestFloorSettings,
      changes: Record<string, unknown>,
    ) => {
      const output = bestFloor(withStats({ ...neutral, ...changes }), settings);
      return 'missing' in output ? output.missing : [];
    };
    const without = {
      is_drone_chain_equipped: undefined,
      is_drone_veinseeker_equipped: undefined,
      is_drone_prism_equipped: undefined,
      elixir_crit_multi: undefined,
      void_fuel_grade: undefined,
      void_portal_chance: undefined,
    };
    expect(missingFor(ore('tin'), without)).toEqual([
      'is_drone_chain_equipped',
      'elixir_crit_multi',
    ]);
    expect(missingFor(vein('stone_vein'), without)).toEqual([
      'is_drone_veinseeker_equipped',
      'elixir_crit_multi',
    ]);
    expect(missingFor(ore('tin'), { ...without, ...noDrones })).toEqual([]);
    const noCount = { drone_count: undefined };
    expect(missingFor(ore('tin'), noCount)).toEqual(['drone_count']);
    expect(missingFor(ore('tin'), { ...noCount, ...noDrones })).toEqual([]);
  });

  it('asks without an export for no drone, until one is typed as equipped', () => {
    const missingIn = (stored: Profile) => {
      const output = bestFloor(loadProfile(stored), ore('tin'));
      return 'missing' in output ? output.missing : [];
    };
    const none = emptyProfile(now);
    const asked = ['worlds_unlocked', ...farmOreStats];
    expect(missingIn(none)).toEqual(asked);
    const typed = setManualStat(none, 'is_drone_chain_equipped', true, now);
    expect(missingIn(Effect.runSync(typed))).toEqual([
      'worlds_unlocked',
      'is_drone_chain_equipped_and_fueled',
      ...farmOreStats,
      'drone_count',
    ]);
  });

  it('come from the equipped flags too, with 0 for a missing level or grade', () => {
    // The sets on Cranium's floor 42, where every floor is golden.
    const setsOf = (changes: Record<string, unknown>) => {
      const result = resultOf({ ...neutral, ...changes }, ore('cranium'));
      return [
        { drones: result.floors[0]?.drones, relative: 1 },
        ...result.otherSets,
      ];
    };
    const noArray = { ...noDrones, drones_suit_owned_array: undefined };
    // Chain's fuel grade of 26 doesn't make it owned.
    expect(setsOf(noArray)).toEqual([{ drones: [], relative: 1 }]);
    const chain = {
      ...noArray,
      is_drone_chain_equipped: true,
      is_drone_chain_equipped_and_fueled: true,
      golden_floor_multi: 4.1 * 5,
    };
    const without = (relative: number) => ({
      drones: [],
      relative: expect.closeTo(relative, 9) as number,
    });
    const both = [{ drones: ['chain_bomber'], relative: 1 }];
    expect(setsOf(chain)).toEqual([...both, without(1 / 4.1)]);
    // Grade 0: Chain's +50% alone.
    expect(setsOf({ ...chain, chain_fuel_grade: undefined })).toEqual([
      ...both,
      without(1 / 1.5),
    ]);
    // Suit level 0: portals 10%, at 23.1x from one of 26 ores.
    expect(
      setsOf({ drones_suit_level_array: undefined, drone_count: 1 }).find(
        (set) => set.drones?.includes('void') === true,
      )?.relative,
    ).toBeCloseTo((0.9 + (0.1 * 23.1) / 26) / 4.1, 9);
  });
});

describe('bestFloorRefusal', () => {
  it('gives the range the tool needs for a value it would not use', () => {
    expect(bestFloorRefusal('golden_floor_multi', 0)).toBe('above 0');
    expect(bestFloorRefusal('golden_floor_multi', 5)).toBeUndefined();
    expect(bestFloorRefusal('golden_floor_chance', -1)).toBe('at least 0');
    expect(bestFloorRefusal('golden_floor_chance', 0)).toBeUndefined();
    expect(bestFloorRefusal('is_drone_void_equipped', true)).toBeUndefined();
    expect(bestFloorRefusal('ores_per_screen', 0)).toBe('at least 1');
    expect(bestFloorRefusal('ores_per_screen', 1)).toBeUndefined();
    // A count of veins: 0 before the first one.
    expect(bestFloorRefusal('vein_2x_spawn_array', 0)).toBeUndefined();
    expect(bestFloorRefusal('vein_2x_spawn_array', -1)).toBe('at least 0');
  });

  it('refuses the typed values the tool reads as missing', () => {
    const { stored } = withStats({ ...neutral, golden_floor_multi: undefined });
    const typed = (value: number) =>
      bestFloor(
        loadProfile(
          Effect.runSync(
            setManualStat(stored, 'golden_floor_multi', value, now),
          ),
        ),
        ore('tin'),
      );
    expect(typed(0)).toMatchObject({ missing: ['golden_floor_multi'] });
    expect(typed(5)).toHaveProperty('floors');
  });
});

describe('the choice of targets', () => {
  it('has the floors each is on, and the first of its kind for one not reachable', () => {
    const world1 = { ...neutral, worlds_unlocked: 1 };
    const { targets } = resultOf(world1, ore('tin'));
    // Floors and Veins: Runite is on floors 7-10, the Magma Vein's zone is 9-18.
    expect(targets).toContainEqual({
      id: 'runite',
      name: 'Runite',
      kind: 'ore',
      minFloor: 7,
      maxFloor: 10,
    });
    expect(targets).toContainEqual({
      id: 'magma_vein',
      name: 'Magma Vein',
      kind: 'vein',
      minFloor: 9,
      maxFloor: 18,
    });
    expect(resultOf(world1, vein('neon_vein')).target).toBe('stone_vein');
  });

  it('has only the researched veins', () => {
    const veinsAt = (researched: number | undefined) =>
      resultOf(
        { ...neutral, vein_researched_array: researched },
        ore('tin'),
      ).targets.flatMap((t) => (t.kind === 'vein' ? [t.id] : []));
    // In-game, 2026-12-03: at 13 the Roman Vein is the last one and Industrial the next.
    expect(veinsAt(13).slice(-2)).toEqual(['jurassic_vein', 'roman_vein']);
    // None: the chosen ore instead of a vein.
    expect(veinsAt(0)).toEqual([]);
    const none = { ...neutral, vein_researched_array: 0 };
    const chosen = { ...vein('stone_vein'), ore: 'mithril' };
    expect(resultOf(none, chosen)).toEqual(resultOf(none, ore('mithril')));
    // Unknown: every vein of the unlocked worlds.
    expect(veinsAt(undefined).at(-1)).toBe('neon_vein');
  });

  it('stays while the chosen ore is refused or lacks a stat', () => {
    const { targets } = resultOf(neutral, ore('tin'));
    const blocked = ore('mithril');
    expect(bestFloor(withStats({ current_floor: 65 }), blocked)).toEqual({
      targets,
      target: 'mithril',
      exportFloor: 65,
      changed: ['rainbow_floor_multi'],
    });
    expect(
      bestFloor(
        withStats({ ...neutral, golden_floor_multi: undefined }),
        blocked,
      ),
    ).toEqual({ targets, target: 'mithril', missing: ['golden_floor_multi'] });
  });

  it("lists World 1's while the worlds unlocked are missing", () => {
    const world1 = resultOf(
      { ...neutral, worlds_unlocked: 1 },
      ore('tin'),
    ).targets;
    const without = withStats({ ...neutral, worlds_unlocked: undefined });
    expect(bestFloor(without, vein('stone_vein'))).toEqual({
      targets: world1,
      target: 'stone_vein',
      missing: ['worlds_unlocked'],
    });
  });
});

describe('BestFloorSettings', () => {
  it('accepts ores and veins', () => {
    const ok = Schema.is(BestFloorSettings);
    expect(ok(bestFloorDefaults)).toBe(true);
    expect(ok(vein('neon_vein'))).toBe(true);
    expect(ok(ore('cheese'))).toBe(false);
    expect(ok(ore('neon_vein'))).toBe(false);
    expect(ok(vein('tin'))).toBe(false);
    // Release 11's choice: the tool starts from the defaults once.
    expect(ok({ target: 'tin' })).toBe(false);
  });
});
