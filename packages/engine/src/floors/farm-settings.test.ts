import { Effect, Schema } from 'effect';
import { describe, expect, it } from 'vitest';
import { parseExport } from '../profile/export';
import ownerExport from '../profile/fixtures/owner-v2.2.52.json' with { type: 'json' };
import {
  applyImport,
  emptyProfile,
  loadProfile,
  setManualStat,
} from '../profile/profile';
import {
  bestFloor,
  bestFloorDefaults,
  bestFloorRefusal,
  type BestFloorResult,
  BestFloorSettings,
} from './farm-settings';

const now = new Date('2026-11-29T12:00:00.000Z');
/** The owner's export with `changes` to its stats; an `undefined` one is removed. */
const withStats = (changes: Record<string, unknown>) =>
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
        { golden_floor_multi: 5, ...changes },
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
      resultOf({ relics_array: undefined }, vein('space_vein')).floors[0]
        ?.floor,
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
    const all = resultOf(neutral, ore('mvpd_1988'));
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

  it('uses portals only as the Void Drone was at export', () => {
    // Grade 18 exports Void Portal Multiplier 21 whether fueled or not (3 + 18, Drones rev 32997).
    expect(resultOf(neutral, ore('tin'))).toMatchObject({
      voidDrone: 'off',
      floors: [
        { floor: 1, portals: false, relative: 1 },
        { floor: 2, portals: false, relative: 0.625 },
      ],
    });
    // Mithril on floor 5: portals win from 4x on (Drones rev 32997), so only fueled ones do.
    const fueled = resultOf(fueledVoid, ore('mithril'));
    expect(fueled.voidDrone).toBe('fueled');
    expect(floor(fueled, 5)?.portals).toBe(true);
    const unfueled = resultOf(
      { ...fueledVoid, is_drone_void_equipped_and_fueled: false },
      ore('mithril'),
    );
    expect(unfueled.voidDrone).toBe('unfueled');
    expect(floor(unfueled, 5)?.portals).toBe(false);
  });

  it('gives exactly 1x from an unfueled portal, whatever the base multiplier', () => {
    // In-game check, 2026-12-02. 1x portals only swap rocks for lower ores: floor 5's Mithril share
    // falls, so the drone stays off; a base multiplier of 10 would win there.
    const output = resultOf(
      {
        ...fueledVoid,
        is_drone_void_equipped_and_fueled: false,
        void_portal_base_multi: 10,
      },
      ore('mithril'),
    );
    expect(floor(output, 5)?.portals).toBe(false);
  });

  it('reads only the portal chance while the Void Drone is unfueled', () => {
    // 1x in total: the same floors as from fueled portals that multiply nothing. With the golden,
    // rainbow and galactic ones counted, portals would win for Mithril on floor 5.
    const tiers = {
      golden_void_portal_chance: 100,
      rainbow_void_portal_chance: 50,
      galactic_void_portal_chance: 50,
    };
    const unfueled = {
      ...fueledVoid,
      ...tiers,
      is_drone_void_equipped_and_fueled: false,
    };
    const plain = {
      ...fueledVoid,
      void_portal_multi: 1,
      void_portal_base_multi: 1,
      golden_void_portal_chance: 0,
    };
    const { floors } = resultOf(unfueled, ore('mithril'));
    expect(floors).toEqual(resultOf(plain, ore('mithril')).floors);
    // The other portal stats aren't asked for.
    const without = {
      ...unfueled,
      void_portal_multi: undefined,
      void_portal_base_multi: undefined,
      golden_void_portal_chance: undefined,
      golden_void_portal_multi: undefined,
      rainbow_void_portal_chance: undefined,
      rainbow_void_portal_multi: undefined,
      galactic_void_portal_chance: undefined,
      galactic_void_portal_multi: undefined,
    };
    expect(resultOf(without, ore('mithril')).floors).toEqual(floors);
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
      voidDrone: 'off',
    });
  });
});

describe('bestFloorRefusal', () => {
  it('gives the range the tool needs for a value it would not use', () => {
    expect(bestFloorRefusal('golden_floor_multi', 0)).toBe('above 0');
    expect(bestFloorRefusal('golden_floor_multi', 5)).toBeUndefined();
    expect(bestFloorRefusal('golden_floor_chance', -1)).toBe('at least 0');
    expect(bestFloorRefusal('golden_floor_chance', 0)).toBeUndefined();
    expect(bestFloorRefusal('is_drone_void_equipped', true)).toBeUndefined();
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
