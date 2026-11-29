import { Effect } from 'effect';
import { describe, expect, it } from 'vitest';
import { parseExport } from './export';
import {
  applyImport,
  decodeProfile,
  emptyProfile,
  loadProfile,
  type Profile,
  setManualStat,
} from './profile';

const t0 = new Date('2026-11-01T10:00:00.000Z');
const t1 = new Date('2026-11-02T10:00:00.000Z');
const t2 = new Date('2026-11-03T10:00:00.000Z');

const exportData = (stats: object, time = 45658.5) =>
  Effect.runSync(
    parseExport(JSON.stringify({ version: 'v2.2.20', time, stats })),
  );

const set = (profile: Profile, id: string, value: number | boolean) =>
  Effect.runSync(setManualStat(profile, id, value, t1));
const setError = (id: string, value: number | boolean) =>
  Effect.runSync(Effect.flip(setManualStat(emptyProfile(t0), id, value, t1)));

describe('profile', () => {
  it('starts empty', () => {
    expect(emptyProfile(t0)).toEqual({
      schemaVersion: 1,
      manual: {},
      updatedAt: '2026-11-01T10:00:00.000Z',
    });
  });

  it('applyImport stores the export text; the rest is derived on load', () => {
    const data = exportData({ obelisk_level: 71, new_stat: 1 });
    const profile = applyImport(emptyProfile(t0), data, t1);
    expect(profile.export).toEqual({
      text: data.text,
      importedAt: '2026-11-02T10:00:00.000Z',
    });
    expect(profile.updatedAt).toBe('2026-11-02T10:00:00.000Z');
    const loaded = loadProfile(profile);
    expect(loaded.export).toEqual(data);
    expect(loaded.export?.exportedAt).toBe('2025-01-01T12:00:00.000Z');
    expect(loaded.export?.unknownKeys).toEqual(['stats.new_stat']);
    expect(loaded.issues).toEqual([]);
  });

  it('re-importing replaces the export and keeps manual stats', () => {
    let profile = applyImport(emptyProfile(t0), exportData({ a: 1 }), t0);
    profile = set(profile, 'player_level', 120);
    const second = exportData({ obelisk_level: 72 }, 45700);
    profile = applyImport(profile, second, t2);
    expect(profile.export?.text).toBe(second.text);
    expect(loadProfile(profile).export?.unknownKeys).toEqual([]);
    expect(profile.manual).toEqual({ player_level: 120 });
  });
});

describe('setManualStat', () => {
  it('stores valid values and bumps updatedAt', () => {
    let profile = set(emptyProfile(t0), 'archaeology_ascension', 2);
    profile = set(profile, 'auto_prestige_unlocked', true);
    profile = set(profile, 'fishing_rod_multi', 12.5);
    expect(profile.manual).toEqual({
      archaeology_ascension: 2,
      auto_prestige_unlocked: true,
      fishing_rod_multi: 12.5,
    });
    expect(profile.updatedAt).toBe('2026-11-02T10:00:00.000Z');
  });

  it('rejects unknown ids and export stats', () => {
    expect(setError('no_such_stat', 1).message).toBe(
      'Unknown manual stat "no_such_stat".',
    );
    expect(setError('obelisk_level', 70).message).toMatch(
      /comes from the stats export/,
    );
  });

  it('checks kind and range against the definition', () => {
    expect(setError('archaeology_ascension', 3).message).toBe(
      'Archaeology Ascension: Expected at most 2, got 3',
    );
    expect(setError('player_level', 0).message).toBe(
      'Player Level: Expected at least 1, got 0',
    );
    expect(setError('player_level', 1.5).message).toBe(
      'Player Level: Expected an integer, got 1.5',
    );
    expect(setError('auto_prestige_unlocked', 1).message).toBe(
      'Auto Prestige Unlocked: Expected boolean, got 1',
    );
    expect(setError('fishing_rod_multi', true).message).toBe(
      'Fishing Rod Multiplier: Expected number, got true',
    );
    expect(setError('fishing_rod_multi', Number.NaN).statId).toBe(
      'fishing_rod_multi',
    );
  });
});

describe('decodeProfile', () => {
  it('loads a profile saved as JSON and derives its export', () => {
    let profile = applyImport(
      emptyProfile(t0),
      exportData({ pickaxe_damage: 3, future_stat: [1, 2] }),
      t1,
    );
    profile = set(profile, 'orion_cap', 5);
    const loaded = Effect.runSync(
      decodeProfile(JSON.parse(JSON.stringify(profile))),
    );
    expect(loaded.stored).toEqual(profile);
    expect(loaded.export?.stats).toEqual({ pickaxe_damage: 3 });
    expect(loaded.export?.unknownKeys).toEqual(['stats.future_stat']);
    expect(loaded.issues).toEqual([]);
  });

  it('keeps manual values whose id this version does not know', () => {
    const saved = { ...emptyProfile(t0), manual: { removed_stat: 4 } };
    expect(Effect.runSync(decodeProfile(saved)).stored.manual).toEqual({
      removed_stat: 4,
    });
  });

  it('reports a stored export that no longer reads and still loads the rest', () => {
    const text = JSON.stringify({ version: 'v2.2.20', time: 45658.5 });
    const saved = {
      ...emptyProfile(t0),
      export: { text, importedAt: '2026-11-01T10:00:00.000Z' },
      manual: { player_level: 120 },
    };
    const loaded = Effect.runSync(decodeProfile(saved));
    expect(loaded.export).toBeUndefined();
    expect(loaded.issues).toEqual([
      { path: 'export.text.stats', message: 'Missing key' },
    ]);
    expect(loaded.stored).toEqual(saved);
  });

  it('keeps and reports stored manual values that fail their check', () => {
    const manual = {
      player_level: true,
      archaeology_ascension: 3,
      orion_cap: 1.5,
      auto_prestige_unlocked: 1,
      fishing_rod_multi: 12.5,
    };
    const loaded = Effect.runSync(
      decodeProfile({ ...emptyProfile(t0), manual }),
    );
    expect(loaded.stored.manual).toEqual(manual);
    expect(loaded.issues).toEqual([
      { path: 'manual.player_level', message: 'Expected number, got true' },
      {
        path: 'manual.archaeology_ascension',
        message: 'Expected at most 2, got 3',
      },
      { path: 'manual.orion_cap', message: 'Expected an integer, got 1.5' },
      {
        path: 'manual.auto_prestige_unlocked',
        message: 'Expected boolean, got 1',
      },
    ]);
  });

  it('rejects invalid saved data with readable issues', () => {
    const error = Effect.runSync(
      Effect.flip(
        decodeProfile({
          schemaVersion: 2,
          manual: { player_level: 'high' },
          updatedAt: 'yesterday',
        }),
      ),
    );
    expect(error._tag).toBe('ProfileDecodeError');
    expect(error.issues.map((issue) => issue.path).sort()).toEqual([
      'manual.player_level',
      'schemaVersion',
      'updatedAt',
    ]);
    expect(error.message).toMatch(/^The saved profile is invalid:\n- /);
  });
});
