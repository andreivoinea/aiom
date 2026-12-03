import { describe, expect, it } from 'vitest';
import {
  farmFloors,
  type FarmInputs,
  floorSpeed,
  otherDroneSets,
} from './farm';

/** No special floors or ores: every multiplier rolls never. */
const plainOre = {
  golden_floor_chance: 0,
  golden_floor_multi: 5,
  rainbow_floor_chance: 0,
  rainbow_floor_multi: 50,
  galactic_floor_chance: 0,
  galactic_floor_multi: 10,
  prismatic_floor_chance: 0,
  prismatic_floor_multi: 1,
  golden_ore_chance: 0,
  golden_ore_multi: 5,
  rainbow_ore_chance: 0,
  rainbow_ore_multi: 3,
};
/** Every rock a portal of `multi`. */
const portals = (multi: number) => ({
  void_portal_chance: 100,
  void_portal_multi: multi,
  void_portal_base_multi: 1,
  golden_void_portal_chance: 0,
  golden_void_portal_multi: 5,
  rainbow_void_portal_chance: 0,
  rainbow_void_portal_multi: 5,
  galactic_void_portal_chance: 0,
  galactic_void_portal_multi: 5,
});
/** Every rock of a World 1 or 2 zone is a vein, none of them golden, rainbow or gleaming. */
const plainVein = {
  vein_spawn_rate_multi: 500,
  vein_2x_spawn_array: -1,
  ores_per_screen: 10,
  golden_vein_chance: 0,
  golden_vein_multi: 5,
  rainbow_vein_chance: 0,
  rainbow_vein_multi: 20,
  gleaming_vein_chance: 0,
  gleaming_vein_multi: 5,
};
const base = {
  ore: plainOre,
  vein: plainVein,
  slots: 5,
  keepElixir: false,
  world3SpeedFixed: false,
  world4Quests: 0,
};
/** Each floor's share of the best, by floor. */
const shares = (floors: ReturnType<typeof farmFloors>) =>
  new Map(floors.map((f) => [f.floor, f.relative]));

describe('floorSpeed', () => {
  it("takes the world's penalty, less what the notice and the quests give back", () => {
    // Floors rev 31647: World 3 -30%, World 4 -80%, and six quests (1, 4, 7, 12, 15, 23) give 10%.
    const fixed = { world3SpeedFixed: true, world4Quests: 0 };
    expect(floorSpeed(42, base)).toBe(1);
    expect(floorSpeed(73, base)).toBeCloseTo(0.7);
    expect(floorSpeed(73, fixed)).toBe(1);
    expect(floorSpeed(103, fixed)).toBeCloseTo(0.2);
    expect(floorSpeed(103, { ...fixed, world4Quests: 4 })).toBeCloseTo(0.4);
    expect(floorSpeed(103, { ...fixed, world4Quests: 30 })).toBeCloseTo(0.8);
  });

  it("takes the floor's own game speed modifier too", () => {
    // Ores rev 32641: Pinnaclite (71-72) and Equinine (89-90) Game speed -25%.
    expect(floorSpeed(70, base)).toBe(1);
    expect(floorSpeed(71, base)).toBe(0.75);
    expect(floorSpeed(89, base)).toBeCloseTo(0.7 * 0.75);
  });
});

describe('farmFloors without the Void Drone', () => {
  it('lists only the floors the ore or vein is on, the 80% floor first', () => {
    // Floors rev 31647: Mithril is 20% and 50% of floors 3-4, 80% and 50% of 5-6.
    expect(
      farmFloors('mithril', 102, base).map((f) => [f.floor, f.relative]),
    ).toEqual([
      [5, 1],
      [4, 0.625],
      [6, 0.625],
      [3, 0.25],
    ]);
    expect(farmFloors('mithril', 5, base).map((f) => f.floor)).toEqual([
      5, 4, 3,
    ]);
    // Veins rev 31648: the Space Vein's spawn rate is the same across floors 25-30.
    expect(
      farmFloors('space_vein', 102, base).map((f) => [f.floor, f.relative]),
    ).toEqual([25, 26, 27, 28, 29, 30].map((floor) => [floor, 1]));
  });

  it("applies the floor's modifiers to ores: golden chance set, rainbow halved", () => {
    const golden = { ...plainOre, golden_floor_chance: 100 };
    // Ores rev 32641: Cyrogem sets the golden floor chance to 50% on floors 69-72, so floor 70
    // averages 0.5 × 5 + 0.5; Blood Onyx's other floors, 67 and 68, keep 100%.
    const onyx = shares(
      farmFloors('blood_onyx', 102, { ...base, ore: golden }),
    );
    expect(onyx.get(68)).toBe(1);
    expect(onyx.get(70)).toBeCloseTo((0.5 * 3) / (0.5 * 5));
    // In-game check, 2026-12-02: the floor locks the chance, however high the player's is.
    const locked = { ...plainOre, golden_floor_chance: 900 };
    expect(
      shares(farmFloors('blood_onyx', 102, { ...base, ore: locked })).get(70),
    ).toBeCloseTo((0.5 * 3) / (0.5 * 5));
    // Carnivorian halves the rainbow multiplier on floors 65-66: Rafflenium's other floors don't.
    const rainbow = { ...plainOre, rainbow_floor_chance: 100 };
    const raff = shares(
      farmFloors('rafflenium', 102, { ...base, ore: rainbow }),
    );
    expect(raff.get(64)).toBe(1);
    expect(raff.get(65)).toBeCloseTo((0.8 * 25) / (0.5 * 50));
    // Carpetite halves the golden ore multiplier on 115-116; 117 keeps it. Sinbadium sets 117's
    // golden floor chance, so golden floors give nothing extra here.
    const goldenOre = {
      ...plainOre,
      golden_floor_multi: 1,
      golden_ore_chance: 100,
    };
    const djinn = shares(
      farmFloors('djinnium', 132, { ...base, ore: goldenOre }),
    );
    expect(djinn.get(117)).toBe(1);
    expect(djinn.get(116)).toBeCloseTo((0.5 * 2.5) / (0.8 * 5));
    // Frogstone takes 15 points off the prismatic chance on 123-126, down to 0 at the lowest.
    const prismatic = {
      ...plainOre,
      rainbow_floor_chance: 100,
      galactic_floor_chance: 100,
      prismatic_floor_chance: 20,
      prismatic_floor_multi: 11,
    };
    const rose = shares(
      farmFloors('crystal_rose', 132, { ...base, ore: prismatic }),
    );
    // 122 has 20% (×3 on average), 123 5% (×1.5); both have Game Speed -40%.
    expect(rose.get(122)).toBe(1);
    expect(rose.get(123)).toBeCloseTo((0.8 * 1.5) / (0.5 * 3));
  });

  it('leaves the floor multipliers out for veins', () => {
    // Floors rev 31647: "These multipliers do not affect other resources like Veins."
    const volcano = shares(
      farmFloors('volcano_vein', 102, { ...base, ore: undefined }),
    );
    expect(volcano.get(70)).toBe(1);
    expect(volcano.get(71)).toBe(0.75);
    expect(() => farmFloors('tin', 102, { ...base, ore: undefined })).toThrow(
      RangeError,
    );
  });
});

describe('farmFloors with the Void Drone', () => {
  it("brings the target in evenly from Tin up to the rock's ore", () => {
    // Drones rev 32997: on floor 5 a portaled Mithril (80%) stays Mithril 1/3 of the time, a
    // portaled Adamant (20%) becomes Mithril 1/4 of the time. So portals win above 0.8 ÷ 0.3167.
    const at5 = (multi: number) =>
      farmFloors('mithril', 5, { ...base, portal: portals(multi) }).find(
        (f) => f.floor === 5,
      )?.drones;
    expect(at5(4)).toEqual(['void']);
    expect(at5(2.6)).toEqual(['void']);
    expect(at5(2.5)).toEqual([]);
    // Void Portal Base Multiplier multiplies the drone's multiplier (Stats/Drones): 2 × 1.3 = 2.6.
    const doubled = { ...portals(1.3), void_portal_base_multi: 2 };
    expect(farmFloors('mithril', 5, { ...base, portal: doubled })[0]).toEqual(
      farmFloors('mithril', 5, { ...base, portal: portals(2.6) })[0],
    );
    // Floors above the ore's own give it too: floor 7 is 80% Adamant (1/4) and 20% Runite (1/5).
    const floors = shares(
      farmFloors('mithril', 7, { ...base, portal: portals(10) }),
    );
    expect(floors.get(7)).toBeCloseTo(
      (0.8 / 4 + 0.2 / 5) / (0.8 / 3 + 0.2 / 4),
    );
  });

  it('averages the golden, rainbow and galactic portals, each with its own stats', () => {
    // Drones rev 32997: a golden portal can become a rainbow one, and that a galactic one. With half
    // the rocks portals, floor 7's Mithril against floor 5's shows what a portal averages.
    const tiers = {
      ...portals(1),
      void_portal_chance: 50,
      golden_void_portal_chance: 50,
      golden_void_portal_multi: 2,
      rainbow_void_portal_chance: 40,
      rainbow_void_portal_multi: 3,
      galactic_void_portal_chance: 20,
      galactic_void_portal_multi: 5,
    };
    const floors = shares(farmFloors('mithril', 7, { ...base, portal: tiers }));
    const galactic = 0.8 + 0.2 * 5;
    const rainbow = 0.6 + 0.4 * 3 * galactic;
    const portal = 0.5 + 0.5 * 2 * rainbow;
    expect((floors.get(7) ?? 0) / (floors.get(5) ?? 0)).toBeCloseTo(
      (portal * (0.8 / 4 + 0.2 / 5)) / (0.8 + portal * (0.8 / 3 + 0.2 / 4)),
      10,
    );
  });

  it('finds a zone vein best on its last floor, from 8x portals on', () => {
    // Drones rev 32997: on floor 42 a portaled Radion-73 gives an Atomic Vein 3/25 of the time and a
    // Cranium 4/26, so 8x portals increase the gain.
    const atomic = (multi: number) =>
      farmFloors('atomic_vein', 42, { ...base, portal: portals(multi) });
    expect(atomic(8)[0]).toMatchObject({ floor: 42, drones: ['void'] });
    expect(atomic(7).every((f) => f.drones.length === 0)).toBe(true);
  });

  it('counts a portaled Runite for the Stone Vein only', () => {
    // Drones rev 32997: Runite exists in the Stone and Magma zones; a portaled one gives a Stone
    // Vein. Floor 9 is 80% Runite (5th ore) and 20% Citrine (6th): only Citrine brings Magma in.
    const magma = farmFloors('magma_vein', 9, {
      ...base,
      portal: portals(1000),
    });
    const stone = farmFloors('stone_vein', 9, {
      ...base,
      portal: portals(1000),
    });
    expect(magma.map((f) => f.floor)).toEqual([9]);
    expect(shares(stone).get(9)).toBeCloseTo(0.8 + 0.2 * (5 / 6));
  });

  it("takes the floor's portal chance modifier before the 100% cap", () => {
    // Ores rev 32641: Hattium makes the portal chance 0.40x on floors 103-106; 102 keeps it.
    const against102 = (chance: number) => {
      const tin = shares(
        farmFloors('tin', 104, {
          ...base,
          portal: { ...portals(1000), void_portal_chance: chance },
        }),
      );
      return (tin.get(104) ?? 0) / (tin.get(102) ?? 0);
    };
    // At 250% raw, 0.4x still makes every rock a portal; at 100% raw only 40% are.
    expect(against102(250) / against102(100)).toBeCloseTo(2.5);
  });
});

/** The best set on `floor` and the next ones, each as `drones: relative`. */
const setsOn = (target: string, floor: number, inputs: FarmInputs) => ({
  best: farmFloors(target, floor, inputs).find((f) => f.floor === floor)
    ?.drones,
  others: otherDroneSets(target, floor, inputs).map(
    ({ drones, relative }) => [drones, relative] as const,
  ),
});
const never = { factor: 1, uptime: 0 };
const factor = (stat: string, by: number) => [{ stat, add: 0, factor: by }];

describe('the best set of drones', () => {
  it('has every drone that fits and adds something, the best ones when not all fit', () => {
    // Every floor golden, 5x: Chain's 3x triples it. Half the time 2x Ore: 1.5x.
    const inputs: FarmInputs = {
      ...base,
      ore: { ...plainOre, golden_floor_chance: 100 },
      gains: { chain_bomber: factor('golden_floor_multi', 3) },
      elixir: { ore: { factor: 2, uptime: 0.5 }, vein: never, speed: never },
    };
    expect(setsOn('tin', 1, inputs)).toEqual({
      best: ['chain_bomber', 'elixir'],
      others: [
        [['chain_bomber'], expect.closeTo(1 / 1.5)],
        [['elixir'], expect.closeTo(1 / 3)],
        [[], expect.closeTo(1 / 4.5)],
      ],
    });
    expect(setsOn('tin', 1, { ...inputs, slots: 1 })).toEqual({
      best: ['chain_bomber'],
      others: [
        [['elixir'], expect.closeTo(0.5)],
        [[], expect.closeTo(1 / 3)],
      ],
    });
    expect(setsOn('tin', 1, { ...inputs, slots: 0 }).best).toEqual([]);
  });

  it('leaves out a drone that adds nothing, but keeps Elixir when asked to', () => {
    // No floor is golden, and the three buffs run anyway.
    const inputs: FarmInputs = {
      ...base,
      gains: { chain_bomber: factor('golden_floor_multi', 3) },
      elixir: { ore: never, vein: never, speed: never },
      portal: portals(10),
    };
    expect(setsOn('mithril', 5, inputs).best).toEqual(['void']);
    const kept = { ...inputs, keepElixir: true };
    expect(setsOn('mithril', 5, kept).best).toEqual(['elixir', 'void']);
    // With one slot it is Elixir's, whatever the portals would give.
    expect(setsOn('mithril', 5, { ...kept, slots: 1 })).toEqual({
      best: ['elixir'],
      others: [],
    });
    expect(setsOn('mithril', 5, { ...kept, slots: 0 }).best).toEqual([]);
  });

  it('has the Void Drone only where its portals win, and lists the best set of the other kind', () => {
    // Drones rev 32997: the portal pool runs from Tin up to the rock's ore. On floor 41 a Radion-73
    // (80%) keeps its kind 1/25 of the time and a Cranium (20%) becomes one 1/26: 0.8 ÷ 0.0397 = 20.2x.
    const brought = 0.8 / 25 + 0.2 / 26;
    const at41 = (multi: number) =>
      setsOn('radion_73', 41, { ...base, portal: portals(multi) });
    expect(at41(21)).toEqual({
      best: ['void'],
      others: [[[], expect.closeTo(0.8 / (21 * brought))]],
    });
    // It loses, so a set with it is listed although a smaller one is better.
    expect(at41(19)).toEqual({
      best: [],
      others: [[['void'], expect.closeTo((19 * brought) / 0.8)]],
    });
    // Without a drone to bring it there, floor 7 gives no Mithril.
    expect(
      setsOn('mithril', 7, { ...base, portal: portals(1) }).others,
    ).toEqual([[[], 0]]);
  });

  it('lists three other sets, and adds the best one without the Void Drone', () => {
    const inputs: FarmInputs = {
      ...base,
      ore: {
        ...plainOre,
        golden_floor_chance: 100,
        rainbow_floor_chance: 100,
      },
      portal: portals(1000),
      gains: {
        chain_bomber: factor('golden_floor_multi', 1.2),
        prism: factor('rainbow_floor_multi', 1.3),
        minotaur: factor('void_portal_multi', 1.1),
      },
    };
    const { best, others } = setsOn('tin', 1, inputs);
    expect(best).toEqual(['chain_bomber', 'void', 'prism', 'minotaur']);
    expect(others.map(([drones]) => drones)).toEqual([
      ['chain_bomber', 'void', 'prism'],
      ['void', 'prism', 'minotaur'],
      ['chain_bomber', 'void', 'minotaur'],
      // Minotaur adds nothing without portals.
      ['chain_bomber', 'prism'],
    ]);
  });

  it("applies a drone's gains to the portals and to the floor's own stats", () => {
    // Mithril on floor 5 against no drone: 4x portals of 2x golden ones, Minotaur 1.5x on both.
    const golden = { ...portals(4), golden_void_portal_chance: 100 };
    const inputs: FarmInputs = {
      ...base,
      portal: { ...golden, golden_void_portal_multi: 2 },
      gains: {
        minotaur: [
          ...factor('void_portal_multi', 1.5),
          ...factor('golden_void_portal_multi', 1.5),
        ],
      },
    };
    expect(setsOn('mithril', 5, inputs)).toEqual({
      best: ['void', 'minotaur'],
      others: [
        [['void'], expect.closeTo(1 / 2.25)],
        [[], expect.closeTo(0.8 / (4 * 2 * 2.25 * (0.8 / 3 + 0.2 / 4)))],
      ],
    });
  });

  it('multiplies every income by the 2x Game Speed share', () => {
    const speed = { factor: 2, uptime: 0.25 };
    const elixir = { ore: never, vein: never, speed };
    for (const target of ['tin', 'stone_vein']) {
      expect(setsOn(target, 1, { ...base, elixir })).toEqual({
        best: ['elixir'],
        others: [[[], expect.closeTo(1 / 1.25)]],
      });
    }
  });
});

describe('veins and drones', () => {
  /** A rock of the Atomic zone becomes a vein with `chance`: rarity 40, 10 ores on screen. */
  const atomic = (chance: number): FarmInputs => ({
    ...base,
    vein: { ...plainVein, vein_spawn_rate_multi: chance * 40 * 10 },
  });
  const only = (target: string, floor: number, inputs: FarmInputs) => {
    const { best, others } = setsOn(target, floor, inputs);
    return {
      best,
      without: others.find(([drones]) => drones.length === 0)?.[1],
    };
  };

  it('gives a spawn bonus only up to a vein from every rock', () => {
    const seeker = {
      gains: { veinseeker: factor('vein_spawn_rate_multi', 1.5) },
    };
    expect(only('atomic_vein', 37, { ...atomic(0.5), ...seeker })).toEqual({
      best: ['veinseeker'],
      without: expect.closeTo(1 / 1.5) as number,
    });
    expect(only('atomic_vein', 37, { ...atomic(0.8), ...seeker })).toEqual({
      best: ['veinseeker'],
      without: expect.closeTo(0.8) as number,
    });
    expect(only('atomic_vein', 37, { ...atomic(1), ...seeker })).toEqual({
      best: [],
      without: undefined,
    });
  });

  it('caps the spawn chance while 3x Vein Spawn Rate runs and while it does not', () => {
    const vein = { factor: 3, uptime: 0.5 };
    const elixir = { ore: never, vein, speed: never };
    // Half the time 0.5, half the time min(1.5, 1): 0.75, not min(0.5 × 2, 1).
    expect(only('atomic_vein', 37, { ...atomic(0.5), elixir })).toEqual({
      best: ['elixir'],
      without: expect.closeTo(0.5 / 0.75) as number,
    });
    expect(only('atomic_vein', 37, { ...atomic(1), elixir }).best).toEqual([]);
  });

  it('doubles the spawn rate up to the vein the 2x research has reached', () => {
    // Working With ExportStats rev 32685: vein_2x_spawn_array >= the vein's index, the Atomic's is 5.
    const seeker = {
      gains: { veinseeker: factor('vein_spawn_rate_multi', 2) },
    };
    const at = (reached: number) =>
      only('atomic_vein', 37, {
        ...base,
        ...seeker,
        vein: {
          ...plainVein,
          vein_spawn_rate_multi: 0.5 * 40 * 10,
          vein_2x_spawn_array: reached,
        },
      }).best;
    expect(at(4)).toEqual(['veinseeker']);
    expect(at(5)).toEqual([]);
  });

  it('averages golden, rainbow and gleaming veins', () => {
    // Veins rev 31648: rainbow rolls on golden veins only, gleaming on its own. A Veinseeker of 2x
    // golden: 0.5 + 0.5 × 5 × (0.9 + 0.1 × 20) = 7.75 without it, 15 with it.
    const vein = {
      ...plainVein,
      golden_vein_chance: 50,
      rainbow_vein_chance: 10,
      gleaming_vein_chance: 20,
    };
    const inputs = { ...base, vein };
    const gains = { veinseeker: factor('golden_vein_multi', 2) };
    expect(only('stone_vein', 1, { ...inputs, gains }).without).toBeCloseTo(
      7.75 / 15,
    );
    // Gleaming, 1 + 0.2 × 4 = 1.8, with 3x: 1 + 0.2 × 14 = 3.8.
    const gleam = { veinseeker: factor('gleaming_vein_multi', 3) };
    expect(
      only('stone_vein', 1, { ...inputs, gains: gleam }).without,
    ).toBeCloseTo(1.8 / 3.8);
  });

  it('needs the vein stats', () => {
    expect(() =>
      farmFloors('stone_vein', 1, { ...base, vein: undefined }),
    ).toThrow(RangeError);
  });
});
