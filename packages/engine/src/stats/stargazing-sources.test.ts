import { Effect, Schema } from 'effect';
import { describe, expect, it } from 'vitest';
import { resolveStat } from '../core/stat-key';
import { ExportStats, parseExport } from '../profile/export';
import ownerExport from '../profile/fixtures/owner-v2.2.52.json' with { type: 'json' };
import { explainStat } from './explain';
import { sourceLines } from './sources';
import { stargazingLines } from './stargazing-sources';
import { lineValue, unlisted } from './stat-value';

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
const stargazing = (key: string, stats = owner) =>
  explainStat(key, stats).menus.find((m) => m.menu === 'Stargazing');

/** What every read line naming `key` adds at the owner's levels. */
const total = (key: string) =>
  sourceLines(owner).reduce((sum, { scope, effect, level }) => {
    const stat = resolveStat(effect.stat, scope);
    if (stat?.key !== key || level === undefined) return sum;
    const value = lineValue(effect, level, stat.format, stat.transform);
    if (value === undefined) return sum;
    if (typeof value === 'string' || !('amount' in value)) {
      throw new Error(`${key}: a line that doesn't add`);
    }
    return sum + value.amount;
  }, 0);

describe('stargazingLines', () => {
  it('reads Stargazing upgrades in the export order: Star Supergiant Chance', () => {
    // Stargazing rev 32700: StargazingUpgrade7 gives +0.2% per level. The owner's
    // stars_regular_upgrades_array holds 3 at index 7 only, and the export says 0.6.
    expect(
      stargazingLines(owner)
        .filter((line) => line.source === 'stargazing_upgrade_7')
        .map((line) => line.level),
    ).toEqual([3]);
    expect(total('star_supergiant_chance')).toBeCloseTo(
      owner.star_supergiant_chance ?? NaN,
      12,
    );
  });

  it('reads Super Star upgrades in the export order: Contract Double Points Chance', () => {
    // Stargazing rev 32700: Cancer +1% per level (30), SuperStarUpgrade1 +2% per level (10).
    expect(total('contract_double_points_chance')).toBe(
      owner.contract_double_points_chance,
    );
  });

  it('names a Super Star upgrade by its section: Rainbow Vein Chance', () => {
    // Stats/Ores lists Stargazing#RainbowVeinChance_SSUpgrade; SuperStarUpgrade0 +1% × 10.
    expect(stargazing('rainbow_vein_chance')?.part?.value).toBe(10);
  });

  it('counts a Black Hole bonus once its level is reached', () => {
    // Stargazing rev 32700: BlackHole2 gives Leprechaun Pet Cap +2; Pisces +1 per level (4).
    expect(stargazing('leprechaun_pet_cap')?.part?.value).toBe(4);
    const holes = (level: number) =>
      stargazing('leprechaun_pet_cap', withStats({ black_hole_level: level }))
        ?.part?.value;
    expect(holes(1)).toBe(4);
    expect(holes(2)).toBe(6);
  });

  it('leaves the menu unknown when the export lacks the array', () => {
    const node = stargazing(
      'rainbow_vein_chance',
      withStats({}, 'stars_super_star_upgrades_array'),
    );
    expect(node?.part).toBeUndefined();
    expect(node?.unknown).toContain(
      "super_star_upgrade_0: the player's state has no level for it",
    );
  });

  it('reads each upgrade at its own place in the arrays', () => {
    // Synthetic levels 1, 2, 3 …: `<id>_<n>` (StargazingUpgrade<n>, SuperStarUpgrade<n>) must read
    // n + 1, so a shifted or a fixed index fails.
    const distinct = (length: number) =>
      Array.from({ length }, (_, index) => index + 1);
    const lines = stargazingLines(
      withStats({
        stars_regular_upgrades_array: distinct(16),
        stars_super_star_upgrades_array: distinct(22),
      }),
    ).filter((line) => !line.source.startsWith('black_hole_'));
    expect(lines.length).toBeGreaterThan(30);
    for (const { source, level } of lines) {
      expect([source, level]).toEqual([
        source,
        Number(source.slice(source.lastIndexOf('_') + 1)) + 1,
      ]);
    }
  });

  it('leaves the Black Hole lines unknown when the export lacks black_hole_level', () => {
    const node = stargazing(
      'leprechaun_pet_cap',
      withStats({}, 'black_hole_level'),
    );
    expect(node?.part).toBeUndefined();
    expect(node?.unknown).toContain(
      "black_hole_2: the player's state has no level for it",
    );
  });

  it('names a Black Hole bonus by its ordinal: 24th Black Hole Bonus', () => {
    // Stats/Drones lists Coal Drone Exp Multi's Stargazing line as "24th Black Hole Bonus" only.
    const names = (id: string) =>
      stargazingLines(owner).find((line) => line.source === id)?.names ?? [];
    const things = new Map([
      ['black_hole_24', names('black_hole_24')],
      ['black_hole_21', names('black_hole_21')],
      ['black_hole_23', names('black_hole_23')],
      ['decoy', ['Decoy']],
    ]);
    expect(
      unlisted(
        [
          { name: '24th Black Hole Bonus' },
          { name: '21st Black Hole Bonus' },
          { name: '23rd Black Hole Bonus' },
        ],
        things,
      ),
    ).toEqual(['decoy']);
  });
});
