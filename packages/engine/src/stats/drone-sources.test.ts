import { droneData } from '@aiom/data';
import { Effect, Schema } from 'effect';
import { describe, expect, it } from 'vitest';
import { ExportStats, parseExport } from '../profile/export';
import ownerExport from '../profile/fixtures/owner-v2.2.52.json' with { type: 'json' };
import { droneLines } from './drone-sources';
import { explainStat } from './explain';

const owner = Effect.runSync(parseExport(JSON.stringify(ownerExport))).stats;
const withStats = (
  changes: Record<string, unknown>,
  without?: string,
): ExportStats =>
  Schema.decodeUnknownSync(ExportStats)(
    Object.fromEntries(
      Object.entries({ ...owner, ...changes }).filter(([k]) => k !== without),
    ),
  );
const drones = (key: string, stats: ExportStats) =>
  explainStat(key, stats).menus.find((m) => m.menu === 'Drones');
const fueledVeinseeker = {
  is_drone_veinseeker_equipped: true,
  is_drone_veinseeker_equipped_and_fueled: true,
};

describe('droneLines', () => {
  it("reads an equipped and fueled suit's level and fuel grade: Starburst", () => {
    // The owner's Starburst (jsonIndex 5) is equipped and fueled: level 13, starburst_fuel_grade 17.
    expect(
      droneLines(owner)
        .filter((line) => line.source === 'starburst')
        .map((line) => [line.effect.stat, line.level]),
    ).toEqual([
      ['Star Triple Spawn Chance', 1],
      ['Star Triple Spawn Chance', 13],
      ['Star Auto Catch Chance', 1],
      ['Star Spawn Rate', 1],
      ['Star Spawn Rate', 17],
    ]);
  });

  it('counts the fuel bonus at the fuel grade: Veinseeker on Golden Vein Multiplier', () => {
    // Drones rev 32997: fueled Veinseeker gives 50% + 10% per grade. A pair of real exports at
    // grade 18 has it at 3.3 times (floors/drones.ts `droneGains`); the owner's grade is 15.
    expect(drones('golden_vein_multi', owner)?.part).toBeUndefined();
    expect(
      drones('golden_vein_multi', withStats(fueledVeinseeker))?.part?.value,
    ).toBeCloseTo(3, 12);
    expect(
      drones(
        'golden_vein_multi',
        withStats({ ...fueledVeinseeker, veinseeker_fuel_grade: 18 }),
      )?.part?.value,
    ).toBeCloseTo(3.3, 12);
  });

  it('counts no fuel bonus while the suit is only equipped', () => {
    const node = drones(
      'golden_vein_multi',
      withStats({ is_drone_veinseeker_equipped: true }),
    );
    expect(node?.unknown).toBeUndefined();
    expect(node?.part).toBeUndefined();
  });

  it('leaves the menu unknown when the export lacks the flag', () => {
    const node = drones(
      'golden_vein_multi',
      withStats({}, 'is_drone_veinseeker_equipped_and_fueled'),
    );
    expect(node?.part).toBeUndefined();
    expect(node?.unknown).toContain(
      "veinseeker: the player's state has no level for it",
    );
  });

  /** Every suit equipped and fueled, its export name to `on`. */
  const everySuit = (on: boolean) =>
    Object.fromEntries(
      [
        'bear',
        'chain',
        'midas',
        'frogger',
        'veinseeker',
        'starburst',
        'elixir',
        'void',
        'angler',
        'prism',
        'minotaur',
      ].flatMap((name) => [
        [`is_drone_${name}_equipped`, on],
        [`is_drone_${name}_equipped_and_fueled`, on],
      ]),
    );
  const perUpgradeLevel = new Set<object>(
    droneData.droneSuits.flatMap(
      (suit): readonly object[] => suit.perUpgradeLevel,
    ),
  );
  const upgradeLevels = (stats: ExportStats) =>
    Object.fromEntries(
      droneLines(stats)
        .filter((line) => perUpgradeLevel.has(line.effect))
        .map((line) => [line.source, line.level]),
    );

  it("reads each suit's upgrade level at its own slot", () => {
    // Synthetic levels 1 … 11, in the drone export order the owner confirmed in game (D38):
    // Veinseeker at 4 and Elixir at 6, as User:Painezor/Drones/data rev 29667 has them.
    const levels = upgradeLevels(
      withStats({
        ...everySuit(true),
        drones_suit_level_array: Array.from({ length: 11 }, (_, i) => i + 1),
      }),
    );
    expect(levels).toEqual({
      bomb_bear: 1,
      chain_bomber: 2,
      midas: 3,
      frogger: 4,
      veinseeker: 5,
      starburst: 6,
      elixir: 7,
      void: 8,
      angler: 9,
      prism: 10,
      minotaur: 11,
    });
    const swapped = upgradeLevels(
      withStats({
        ...everySuit(true),
        drones_suit_level_array: [0, 0, 0, 0, 5, 0, 9, 0, 0, 0, 0],
      }),
    );
    expect([swapped.veinseeker, swapped.elixir]).toEqual([5, 9]);
    expect(upgradeLevels(withStats(everySuit(false))).veinseeker).toBe(0);
  });

  it('counts the upgrade levels of an equipped suit: Prism on Galactic Floor Chance', () => {
    // Drones rev 32997: equipped Prism gives 0.25% + 0.25% per upgrade level (slot 9).
    const levels = [...(owner.drones_suit_level_array ?? [])];
    levels[9] = 4;
    const prism = { is_drone_prism_equipped: true };
    expect(
      drones(
        'galactic_floor_chance',
        withStats({ ...prism, drones_suit_level_array: levels }),
      )?.part?.value,
    ).toBeCloseTo(1.25, 12);
    const missing = drones(
      'galactic_floor_chance',
      withStats(prism, 'drones_suit_level_array'),
    );
    expect(missing?.part).toBeUndefined();
    expect(missing?.unknown).toContain(
      "prism: the player's state has no level for it",
    );
  });

  it("leaves out the fuel lines the export holds elsewhere: Void's and Minotaur's portal bonus", () => {
    // Void's fuel bonus is in Void Portal Multiplier (floors/drones.ts `voidPortalMulti`);
    // Minotaur's raises All Void Portal Multi (example.json rev 26131: 1.0325 × 1.085).
    const stats = withStats(everySuit(true));
    const fuel = (source: string) =>
      droneLines(stats)
        .filter((line) => line.source === source && line.level === 1)
        .map((line) => line.effect.stat);
    expect(fuel('void')).toEqual(['Void Portal Chance']);
    expect(fuel('minotaur')).toEqual([
      'Pickaxe Damage',
      'Bomb Damage',
      'Bomb Recharge Speed',
    ]);
    expect(
      drones('void_portal_base_multi', stats)?.sources.map((s) => s.id),
    ).not.toContain('void');
  });
});
