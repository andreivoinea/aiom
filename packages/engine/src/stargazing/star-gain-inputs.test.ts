import { Effect } from 'effect';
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
import { readStarGainInputs } from './star-gain-inputs';

const now = new Date('2026-11-29T12:00:00.000Z');
const imported = (stats: object): Profile =>
  applyImport(
    emptyProfile(now),
    Effect.runSync(parseExport(JSON.stringify({ ...ownerExport, stats }))),
    now,
  );
const withManual = (
  profile: Profile,
  values: Record<string, number | boolean>,
): Profile =>
  Object.entries(values).reduce(
    (p, [id, value]) => Effect.runSync(setManualStat(p, id, value, now)),
    profile,
  );
const read = (profile: Profile) => readStarGainInputs(loadProfile(profile));
const inputsOf = (profile: Profile) => {
  const result = read(profile);
  if (!('inputs' in result)) throw new Error('no inputs');
  return result.inputs;
};
/** `profile` with `ids` ticked as running at its export. */
const ticked = (profile: Profile, ids: readonly string[]): Profile => {
  if (profile.export === undefined) throw new Error('no export');
  const { importedAt } = profile.export;
  return {
    ...profile,
    export: { ...profile.export, activeBuffs: { importedAt, ids } },
  };
};

const { skill_tree_nodes_array: skillTree, ...withoutSkillTree } =
  ownerExport.stats;

describe('readStarGainInputs', () => {
  it("asks for the floor clear rate the owner's export doesn't have", () => {
    expect(read(imported(ownerExport.stats))).toEqual({
      missing: ['floors_cleared_per_minute'],
    });
  });

  it("reads each input from its stat in the owner's export", () => {
    // Values as the owner's v2.2.52 export has them; Ctrl+F (skill node 38) is 1.
    expect(skillTree[38]).toBe(1);
    const profile = withManual(imported(ownerExport.stats), {
      floors_cleared_per_minute: 48,
    });
    expect(read(profile)).toEqual({
      inputs: {
        floorsPerMinute: 48,
        gameSpeed: 4.025447711999999,
        starSpawnRate: 12.138809760000001,
        doubleSpawnChance: 100,
        tripleSpawnChance: 46,
        superStarSpawnRate: 2.805863192,
        superTripleChance: 20,
        superTenChance: 8.4,
        autoCatchChance: 100,
      },
      followUnlocked: true,
      followFrom: 'skill_tree_nodes_array',
    });
  });

  it('divides a buff ticked as running at export out of its rate', () => {
    // The owner's v2.2.61 export (2026-11-30) with 3x Super Star Spawn Rate running, not
    // permanent: 8.96268186 = 3 × 2.98756062, the export without it.
    const profile = withManual(
      ticked(
        imported({ ...ownerExport.stats, super_star_spawn_multi: 8.96268186 }),
        ['3x_super_star_spawn_rate'],
      ),
      { floors_cleared_per_minute: 48 },
    );
    expect(inputsOf(profile).superStarSpawnRate).toBe(2.98756062);
  });

  it('keeps a permanent buff in the exported rate when no buffs were ticked', () => {
    // Without ticks, the permanent buffs are the ones running in the export: nothing to reapply.
    const permanent = withManual(imported(ownerExport.stats), {
      floors_cleared_per_minute: 48,
      permanent_2x_star_spawn_rate: true,
    });
    expect(inputsOf(permanent).starSpawnRate).toBe(12.138809760000001);
    // Ticks without it say it wasn't running at export, so it is put back.
    expect(inputsOf(ticked(permanent, [])).starSpawnRate).toBe(
      2 * 12.138809760000001,
    );
  });

  it('lists the buffs divided out or reapplied whose factors no export has proven', () => {
    // Ticked: 3x Super Star Spawn Rate (proven), 100% Star Auto-Catch, and 2x Ore, which changes
    // no star rate. Permanent, not ticked: 2x Star Spawn Rate, and 2x Game Speed (proven).
    const profile = withManual(
      ticked(imported(ownerExport.stats), [
        '3x_super_star_spawn_rate',
        '100_percent_star_autocatch',
        '2x_ore',
      ]),
      {
        floors_cleared_per_minute: 48,
        permanent_2x_star_spawn_rate: true,
        permanent_2x_game_speed: true,
      },
    );
    expect(inputsOf(profile).unprovenBuffs).toEqual([
      '2x_star_spawn_rate',
      '100_percent_star_autocatch',
    ]);
    // Only proven factors divided out or reapplied: none.
    const proven = withManual(
      ticked(imported(ownerExport.stats), ['3x_super_star_spawn_rate']),
      { floors_cleared_per_minute: 48, permanent_2x_game_speed: true },
    );
    expect(inputsOf(proven).unprovenBuffs).toBeUndefined();
    // Without ticks, a permanent buff stays as exported, so its factor isn't used: none.
    const stays = withManual(imported(ownerExport.stats), {
      floors_cleared_per_minute: 48,
      permanent_2x_star_spawn_rate: true,
    });
    expect(inputsOf(stays).unprovenBuffs).toBeUndefined();
  });

  it('reads the Ctrl+F unlock only from the skill tree, whatever the manual stat says', () => {
    const noCtrlF = skillTree.map((level, i) => (i === 38 ? 0 : level));
    const profile = withManual(
      imported({ ...ownerExport.stats, skill_tree_nodes_array: noCtrlF }),
      { floors_cleared_per_minute: 48, follow_stars_unlocked: true },
    );
    expect(read(profile)).toMatchObject({
      followUnlocked: false,
      followFrom: 'skill_tree_nodes_array',
    });
  });

  it('falls back to Follow Stars Unlocked without a skill tree', () => {
    const profile = imported(withoutSkillTree);
    expect(
      read(withManual(profile, { floors_cleared_per_minute: 48 })),
    ).toEqual({ missing: ['follow_stars_unlocked'] });
    const manual = read(
      withManual(profile, {
        floors_cleared_per_minute: 48,
        follow_stars_unlocked: false,
      }),
    );
    expect(manual).toMatchObject({
      followUnlocked: false,
      followFrom: 'follow_stars_unlocked',
    });
  });

  it('lists every missing stat of an empty profile', () => {
    expect(read(emptyProfile(now))).toEqual({
      missing: [
        'floors_cleared_per_minute',
        'game_speed_multi',
        'star_spawn_rate',
        'star_double_spawn_chance',
        'star_triple_spawn_chance',
        'super_star_spawn_multi',
        'super_star_triple_chance',
        'super_star_10x_chance',
        'star_auto_catch_chance',
        'follow_stars_unlocked',
      ],
    });
  });

  it('says which rates to check when the gain is too large to count', () => {
    const profile = withManual(
      imported({ ...ownerExport.stats, game_speed_multi: 1e308 }),
      { floors_cleared_per_minute: 48 },
    );
    expect(read(profile)).toEqual({
      tooLarge: [
        'game_speed_multi',
        'star_spawn_rate',
        'super_star_spawn_multi',
      ],
    });
  });

  it('says which rates to check when only the offline gain is too large to count', () => {
    // The owner's rates at 1e304x game speed spawn 1.72e307 stars an hour, too many to count
    // offline.
    const profile = withManual(
      imported({ ...ownerExport.stats, game_speed_multi: 1e304 }),
      { floors_cleared_per_minute: 48 },
    );
    expect(read(profile)).toEqual({
      tooLarge: [
        'game_speed_multi',
        'star_spawn_rate',
        'super_star_spawn_multi',
      ],
    });
  });

  it('reads a stat at 0 as 0, not as missing', () => {
    const profile = withManual(
      imported({ ...ownerExport.stats, star_triple_spawn_chance: 0 }),
      { floors_cleared_per_minute: 48 },
    );
    expect(read(profile)).toMatchObject({ inputs: { tripleSpawnChance: 0 } });
  });

  it('reports ticks that take an export rate below 0 as a conflict, not as missing', () => {
    // 100% Star Auto-Catch ticked on a 4% export: 4 − 100 = −96. The export has the stat, so it
    // can't be set by hand; only importing again with the right ticks fixes it.
    const profile = withManual(
      ticked(imported({ ...ownerExport.stats, star_auto_catch_chance: 4 }), [
        '100_percent_star_autocatch',
      ]),
      { floors_cleared_per_minute: 48 },
    );
    expect(read(profile)).toEqual({
      ticksConflicts: [
        {
          stat: 'star_auto_catch_chance',
          buffs: ['100_percent_star_autocatch'],
        },
      ],
    });
  });

  it('reports a conflicting tick that is also permanent, from the rate as exported', () => {
    // 100% Star Auto-Catch on a 4% export, ticked and marked permanent: taking it out and putting
    // it back cancel, but the export can't have had it running.
    const profile = withManual(
      imported({ ...ownerExport.stats, star_auto_catch_chance: 4 }),
      {
        floors_cleared_per_minute: 48,
        permanent_100_percent_star_autocatch: true,
      },
    );
    expect(read(ticked(profile, ['100_percent_star_autocatch']))).toEqual({
      ticksConflicts: [
        {
          stat: 'star_auto_catch_chance',
          buffs: ['100_percent_star_autocatch'],
        },
      ],
    });
    // Without ticks the permanent buffs count as running, unchecked: the export's 4% is used.
    expect(inputsOf(profile).autoCatchChance).toBe(4);
  });

  it('treats a negative export value as missing', () => {
    const profile = withManual(
      imported({ ...ownerExport.stats, star_spawn_rate: -1 }),
      { floors_cleared_per_minute: 48 },
    );
    expect(read(profile)).toEqual({ missing: ['star_spawn_rate'] });
  });

  it('treats a negative export value as missing when a permanent buff is put back', () => {
    // −1% Auto-Catch, nothing ticked, 100% Star Auto-Catch permanent: −1 + 100 is 99, but the
    // export's −1 is no chance.
    const profile = withManual(
      ticked(
        imported({ ...ownerExport.stats, star_auto_catch_chance: -1 }),
        [],
      ),
      {
        floors_cleared_per_minute: 48,
        permanent_100_percent_star_autocatch: true,
      },
    );
    expect(read(profile)).toEqual({ missing: ['star_auto_catch_chance'] });
  });
});
