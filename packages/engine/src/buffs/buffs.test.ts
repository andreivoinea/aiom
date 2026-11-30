import { manualStatDefinitions } from '@aiom/data';
import { Effect } from 'effect';
import { describe, expect, it } from 'vitest';
import { parseExport } from '../profile/export';
import {
  applyImport,
  emptyProfile,
  loadProfile,
  type Profile,
  setManualStat,
} from '../profile/profile';
import {
  activeBuffs,
  permanentBuffs,
  tickedBuffs,
  type TimedBuff,
  timedBuffs,
  toolStats,
} from './buffs';

const t0 = new Date('2026-11-30T10:00:00.000Z');
const t1 = new Date('2026-11-30T11:00:00.000Z');

const imported = (stats: object): Profile =>
  applyImport(
    emptyProfile(t0),
    Effect.runSync(
      parseExport(JSON.stringify({ version: 'v2.2.61', time: 46356, stats })),
    ),
    t0,
  );

/** `profile` with `ids` ticked as running at its export. */
const ticked = (profile: Profile, ids: readonly string[]): Profile => {
  if (profile.export === undefined) throw new Error('no export');
  const { importedAt } = profile.export;
  return {
    ...profile,
    export: { ...profile.export, activeBuffs: { importedAt, ids } },
  };
};

const permanent = (profile: Profile, ...ids: string[]): Profile =>
  ids.reduce(
    (p, id) => Effect.runSync(setManualStat(p, `permanent_${id}`, true, t1)),
    profile,
  );

const ids = (buffs: readonly TimedBuff[]) => buffs.map((buff) => buff.id);

describe('timedBuffs', () => {
  it('merges the Lootbug buffs into the Elixir buffs with their effects; Blue Cow by id', () => {
    expect(timedBuffs.map((b) => [b.id, b.lootbugBuffs, b.items])).toEqual([
      [
        '2x_game_speed',
        ['free_2x_game_speed', 'gem_2x_game_speed'],
        ['blue_cow'],
      ],
      ['10x_bomb_recharge', ['gem_10x_bomb_recharge'], []],
      ['3x_coal_production_speed', [], []],
      ['2x_ore', ['free_2x_ore_income', 'gem_2x_ore_income'], []],
      [
        '3x_vein_spawn_rate',
        ['free_3x_vein_spawn_rate', 'gem_3x_vein_spawn_rate'],
        [],
      ],
      [
        '100_percent_star_autocatch',
        ['free_100_percent_auto_catch', 'gem_100_percent_auto_catch'],
        [],
      ],
      [
        '2x_star_spawn_rate',
        ['free_2x_star_spawn_rate', 'gem_2x_star_spawn_rate'],
        [],
      ],
      // Strawberries' ×3 Exp is an item: not merged by effect.
      ['3x_experience', [], []],
      ['3x_super_star_spawn_rate', [], []],
      // 3x Fishing Tick Speed is left out.
    ]);
  });

  it('has one permanent flag per buff in the Buffs manual stats', () => {
    const flags = manualStatDefinitions.filter((d) => d.category === 'Buffs');
    expect(flags.map((d) => d.id)).toEqual(
      timedBuffs.map((b) => `permanent_${b.id}`),
    );
    expect(flags.every((d) => d.kind === 'boolean')).toBe(true);
  });
});

describe('toolStats', () => {
  // The owner's v2.2.61 exports (2026-11-30), with and without the buffs running.
  it('divides ticked buffs out of export values', () => {
    const profile = ticked(
      imported({
        super_star_spawn_multi: 8.96268186,
        coal_generation_seconds: 18.333333333333332,
        bomb_recharge_speed: 482.7610353646082,
      }),
      [
        '3x_super_star_spawn_rate',
        '3x_coal_production_speed',
        '10x_bomb_recharge',
      ],
    );
    const stats = toolStats(loadProfile(profile));
    expect(stats.super_star_spawn_multi).toEqual({
      source: 'export',
      value: 2.98756062,
      exported: 8.96268186,
      removed: timedBuffs.filter((b) => b.id === '3x_super_star_spawn_rate'),
      reapplied: [],
    });
    // Coal generation is in seconds: a 3x production speed divides it, so removing it multiplies.
    expect(stats.coal_generation_seconds).toMatchObject({ value: 55 });
    expect(stats.bomb_recharge_speed).toMatchObject({
      value: 48.276103536460816,
    });
  });

  it('subtracts a ticked add', () => {
    // A made-up 104 that checks the subtraction. No export shows Star Auto-Catch's +100 yet, so
    // the add itself is an assumption (D50).
    const profile = ticked(imported({ star_auto_catch_chance: 104 }), [
      '100_percent_star_autocatch',
    ]);
    expect(
      toolStats(loadProfile(profile)).star_auto_catch_chance,
    ).toMatchObject({ value: 4 });
  });

  it('reapplies a permanent buff that was not ticked', () => {
    // A made-up 2.026129248, half the owner's 4.052258496: their 2x Game Speed never runs out, so
    // no export holds it without the buff. The ×2 is owner-confirmed.
    const profile = permanent(
      ticked(imported({ game_speed_multi: 2.026129248 }), []),
      '2x_game_speed',
    );
    expect(toolStats(loadProfile(profile)).game_speed_multi).toEqual({
      source: 'export',
      value: 4.052258496,
      exported: 2.026129248,
      removed: [],
      reapplied: timedBuffs.filter((b) => b.id === '2x_game_speed'),
    });
  });

  it('counts the permanent buffs as running when nothing was ticked', () => {
    const profile = permanent(
      imported({ super_star_spawn_multi: 8.96268186 }),
      '3x_super_star_spawn_rate',
    );
    const loaded = loadProfile(profile);
    expect(ids(activeBuffs(loaded))).toEqual(['3x_super_star_spawn_rate']);
    expect(toolStats(loaded).super_star_spawn_multi).toMatchObject({
      value: 8.96268186,
      removed: [],
      reapplied: [],
    });
  });

  it('ignores stale ticks: the permanent buffs count as running', () => {
    const stale = ticked(imported({ super_star_spawn_multi: 8.96268186 }), [
      '3x_super_star_spawn_rate',
    ]);
    const profile = permanent(
      applyImport(
        stale,
        Effect.runSync(
          parseExport(
            JSON.stringify({
              version: 'v2.2.61',
              time: 46357,
              stats: { super_star_spawn_multi: 8.96268186 },
            }),
          ),
        ),
        t1,
      ),
      '2x_game_speed',
    );
    const loaded = loadProfile(profile);
    expect(ids(activeBuffs(loaded))).toEqual(['2x_game_speed']);
    expect(toolStats(loaded).super_star_spawn_multi).toMatchObject({
      value: 8.96268186,
    });
  });

  it('ignores ticks of a replaced export imported at the same millisecond', () => {
    const first = ticked(imported({ game_speed_multi: 3 }), ['2x_game_speed']);
    const replaced = applyImport(
      first,
      Effect.runSync(
        parseExport(
          JSON.stringify({
            version: 'v2.2.61',
            time: 46357,
            stats: { game_speed_multi: 3 },
          }),
        ),
      ),
      t0,
    );
    expect(replaced.export?.importedAt).toBe('2026-11-30T10:00:00.001Z');
    const loaded = loadProfile(replaced);
    expect(ids(activeBuffs(loaded))).toEqual([]);
    expect(toolStats(loaded).game_speed_multi).toMatchObject({ value: 3 });
    // A third import in that millisecond moves on again, so the first ticks stay stale.
    const third = applyImport(
      replaced,
      Effect.runSync(
        parseExport(
          JSON.stringify({
            version: 'v2.2.61',
            time: 46358,
            stats: { game_speed_multi: 3 },
          }),
        ),
      ),
      t0,
    );
    expect(third.export?.importedAt).toBe('2026-11-30T10:00:00.002Z');
    expect(ids(activeBuffs(loadProfile(third)))).toEqual([]);
  });

  it('passes an export value no buff touches through unchanged, -0 included', () => {
    // JSON.stringify writes -0 as 0, so the export text is written out.
    const text =
      '{"version":"v2.2.61","time":46356,"stats":{"coal_generation_seconds":-0}}';
    const profile = applyImport(
      emptyProfile(t0),
      Effect.runSync(parseExport(text)),
      t0,
    );
    expect(
      toolStats(loadProfile(profile)).coal_generation_seconds,
    ).toMatchObject({
      value: -0,
    });
  });

  it('never has one stat with both an add and a multiply (D50: the order is unsettled)', () => {
    // When a data refresh gives a stat both, settle the order with an export before using it.
    const operations = new Map<string, Set<string>>();
    for (const effect of timedBuffs.flatMap((buff) => buff.effects)) {
      const seen = operations.get(effect.stat) ?? new Set<string>();
      seen.add(effect.operation);
      operations.set(effect.stat, seen);
    }
    expect([...operations].filter(([, ops]) => ops.size > 1)).toEqual([]);
  });

  it('uses manual values as entered', () => {
    let profile = ticked(imported({}), ['3x_super_star_spawn_rate']);
    profile = permanent(profile, '2x_game_speed');
    profile = Effect.runSync(
      setManualStat(profile, 'super_star_spawn_multi', 8.96268186, t1),
    );
    profile = Effect.runSync(
      setManualStat(profile, 'game_speed_multi', 2.026129248, t1),
    );
    const stats = toolStats(loadProfile(profile));
    expect(stats.super_star_spawn_multi).toEqual({
      source: 'manual',
      value: 8.96268186,
    });
    expect(stats.game_speed_multi).toEqual({
      source: 'manual',
      value: 2.026129248,
    });
  });

  it('reads the ticks applyImport stores for its own import only', () => {
    const parse = (time: number) =>
      Effect.runSync(
        parseExport(JSON.stringify({ version: 'v2.2.61', time, stats: {} })),
      );
    const profile = applyImport(emptyProfile(t0), parse(46356), t0, [
      '2x_ore',
      'newer_buff',
    ]);
    expect(profile.export?.activeBuffs).toEqual({
      importedAt: t0.toISOString(),
      ids: ['2x_ore', 'newer_buff'],
    });
    expect(tickedBuffs(loadProfile(profile))?.map((b) => b.id)).toEqual([
      '2x_ore',
    ]);
    // Imported again without ticks: the old ones are stale.
    const again = applyImport(profile, parse(46357), t1);
    expect(tickedBuffs(loadProfile(again))).toBeUndefined();
    expect(
      tickedBuffs(loadProfile(applyImport(again, parse(46358), t1, []))),
    ).toEqual([]);
  });

  it('lists the permanent buffs, ignoring ticked ids it does not know', () => {
    const profile = permanent(
      ticked(imported({}), ['3x_experience', 'newer_buff']),
      '2x_ore',
      '3x_experience',
    );
    const loaded = loadProfile(profile);
    expect(ids(permanentBuffs(loaded))).toEqual(['2x_ore', '3x_experience']);
    expect(ids(activeBuffs(loaded))).toEqual(['3x_experience']);
    expect(loaded.issues).toEqual([]);
  });
});
