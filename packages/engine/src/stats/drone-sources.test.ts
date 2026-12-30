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
});
