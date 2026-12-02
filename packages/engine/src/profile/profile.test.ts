import { statDefinitions } from '@aiom/data';
import { Effect } from 'effect';
import { describe, expect, it } from 'vitest';
import { parseExport } from './export';
import {
  applyImport,
  clearManualStat,
  clearStoredValue,
  decodeProfile,
  effectiveStats,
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

  it('rejects unknown ids and stats the stored export has', () => {
    expect(setError('no_such_stat', 1).message).toBe(
      'Unknown manual stat "no_such_stat".',
    );
    const imported = applyImport(
      emptyProfile(t0),
      exportData({ obelisk_level: 71 }),
      t0,
    );
    const error = Effect.runSync(
      Effect.flip(setManualStat(imported, 'obelisk_level', 70, t1)),
    );
    expect(error.message).toMatch(/comes from the stats export/);
  });

  it('accepts export stats the stored export lacks (older game versions)', () => {
    const imported = applyImport(emptyProfile(t0), exportData({}), t0);
    const profile = set(imported, 'is_drone_chain_equipped', true);
    expect(profile.manual).toEqual({ is_drone_chain_equipped: true });
    expect(setError('is_drone_chain_equipped', 1).message).toBe(
      'Chain Drone Equipped: Expected boolean, got 1',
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

describe('clearManualStat', () => {
  it('removes a stored value and leaves a profile without it as is', () => {
    const profile = set(emptyProfile(t0), 'player_level', 120);
    const cleared = clearManualStat(profile, 'player_level', t2);
    expect(cleared.manual).toEqual({});
    expect(cleared.updatedAt).toBe('2026-11-03T10:00:00.000Z');
    expect(clearManualStat(cleared, 'player_level', t2)).toBe(cleared);
  });
});

describe('clearStoredValue', () => {
  const both: Profile = {
    ...emptyProfile(t0),
    manual: { player_level: 100 },
    quarantinedManual: { player_level: '[7]' },
  };

  it('removes the quarantined text and keeps the manual value', () => {
    const cleared = clearStoredValue(
      both,
      'quarantinedManual',
      'player_level',
      t2,
    );
    expect(cleared.manual).toEqual({ player_level: 100 });
    expect(cleared.quarantinedManual).toEqual({});
    expect(cleared.updatedAt).toBe('2026-11-03T10:00:00.000Z');
  });

  it('removes the manual value and keeps the quarantined text', () => {
    const cleared = clearStoredValue(both, 'manual', 'player_level', t2);
    expect(cleared.manual).toEqual({});
    expect(cleared.quarantinedManual).toEqual({ player_level: '[7]' });
  });

  it('leaves a profile without that value as is', () => {
    const manualOnly = set(emptyProfile(t0), 'player_level', 120);
    expect(
      clearStoredValue(manualOnly, 'quarantinedManual', 'player_level', t2),
    ).toBe(manualOnly);
    expect(clearStoredValue(both, 'manual', 'orion_cap', t2)).toBe(both);
  });
});

describe('effectiveStats', () => {
  it('takes the export value, else the valid manual value, else missing', () => {
    let profile = applyImport(
      emptyProfile(t0),
      exportData({ obelisk_level: 71, bomb_damage: 'x' }),
      t0,
    );
    profile = set(profile, 'is_drone_chain_equipped', true);
    profile = set(profile, 'bomb_damage', 5);
    profile = { ...profile, manual: { ...profile.manual, player_level: 0 } };
    const stats = effectiveStats(loadProfile(profile));
    expect(stats.obelisk_level).toEqual({ source: 'export', value: 71 });
    expect(stats.is_drone_chain_equipped).toEqual({
      source: 'manual',
      value: true,
    });
    // The export's bomb_damage is unusable, so the manual value applies.
    expect(stats.bomb_damage).toEqual({ source: 'manual', value: 5 });
    // player_level 0 fails its check (min 1), so it is not used.
    expect(stats.player_level).toEqual({ source: 'missing' });
    expect(Object.keys(stats)).toHaveLength(statDefinitions.length);
  });

  it('lets a valid manual value apply over an export value out of range', () => {
    let profile = set(emptyProfile(t0), 'player_level', 120);
    profile = applyImport(profile, exportData({ player_level: 0.5 }), t1);
    const loaded = loadProfile(profile);
    expect(loaded.export?.stats).toEqual({});
    expect(effectiveStats(loaded).player_level).toEqual({
      source: 'manual',
      value: 120,
    });
    expect(set(profile, 'player_level', 121).manual.player_level).toBe(121);
  });

  it("uses an export value outside its stat's range; manual entry still checks it", () => {
    const profile = applyImport(emptyProfile(t0), exportData({}), t0);
    expect(
      Effect.runSync(
        Effect.flip(setManualStat(profile, 'archaeology_ascension', 3, t1)),
      ).message,
    ).toBe('Archaeology Ascension: Expected at most 2, got 3');
    const newer = applyImport(
      profile,
      exportData({ archaeology_ascension: 3, statue_0_set1: 4 }),
      t2,
    );
    const loaded = loadProfile(newer);
    expect(loaded.export?.warnings.map((w) => w.path)).toEqual([
      'stats.archaeology_ascension',
      'stats.statue_0_set1',
    ]);
    expect(loaded.issues).toEqual([]);
    expect(effectiveStats(loaded)).toMatchObject({
      archaeology_ascension: { source: 'export', value: 3 },
      statue_0_set1: { source: 'export', value: 4 },
    });
  });

  it('lets a newer export win and reports the manual value it hides', () => {
    let profile = applyImport(emptyProfile(t0), exportData({}), t0);
    profile = set(profile, 'is_drone_chain_equipped', true);
    profile = set(profile, 'mana_regen_per_minute', 4);
    const newer = exportData({
      is_drone_chain_equipped: false,
      mana_regen_per_minute: 6,
    });
    profile = applyImport(profile, newer, t2);
    const loaded = loadProfile(profile);
    expect(loaded.export?.unknownKeys).toEqual([]);
    expect(effectiveStats(loaded)).toMatchObject({
      is_drone_chain_equipped: {
        source: 'export',
        value: false,
        shadowed: true,
      },
      mana_regen_per_minute: { source: 'export', value: 6, shadowed: 4 },
    });
    expect(profile.manual).toEqual({
      is_drone_chain_equipped: true,
      mana_regen_per_minute: 4,
    });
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

  it('keeps fields from a newer AIOM version through load, edit and save', () => {
    const imported = applyImport(emptyProfile(t0), exportData({}), t0);
    const saved = {
      ...imported,
      theme: 'dark',
      export: { ...imported.export, source: 'clipboard' },
    };
    const loaded = Effect.runSync(
      decodeProfile(JSON.parse(JSON.stringify(saved))),
    );
    expect(loaded.stored).toEqual(saved);
    const edited = set(loaded.stored, 'player_level', 120);
    expect(edited).toMatchObject({
      theme: 'dark',
      export: { source: 'clipboard' },
    });
    expect(clearManualStat(edited, 'player_level', t2)).toMatchObject({
      theme: 'dark',
    });
    expect(applyImport(edited, exportData({}), t2)).toMatchObject({
      theme: 'dark',
    });
  });

  it('keeps newer fields of the stored export through a re-import', () => {
    const data = exportData({ obelisk_level: 71 });
    const imported = applyImport(emptyProfile(t0), data, t0);
    const saved = { ...imported, export: { ...imported.export, note: 'mine' } };
    const loaded = Effect.runSync(
      decodeProfile(JSON.parse(JSON.stringify(saved))),
    );
    expect(applyImport(loaded.stored, data, t2).export).toEqual({
      text: data.text,
      importedAt: '2026-11-03T10:00:00.000Z',
      note: 'mine',
    });
  });

  it('treats "__proto__" keys as plain data through import, save and load', () => {
    const text =
      '{"version":"v2.2.20","time":45658.5,"__proto__":{"polluted":true},' +
      '"stats":{"__proto__":{"polluted":true},"pickaxe_damage":1}}';
    const parsed = Effect.runSync(parseExport(text));
    const profile = applyImport(emptyProfile(t0), parsed, t1);
    const loaded = Effect.runSync(
      decodeProfile(JSON.parse(JSON.stringify(profile))),
    );
    expect(loaded.stored.export?.text).toBe(text);
    expect(loaded.export?.unknownKeys).toEqual([
      '__proto__',
      'stats.__proto__',
    ]);
    expect(loaded.export?.stats).toEqual({ pickaxe_damage: 1 });
    expect(Object.getPrototypeOf(loaded.export?.stats)).toBe(Object.prototype);
    expect(({} as Record<string, unknown>).polluted).toBeUndefined();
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

  it('keeps a stored manual value of the wrong type and still loads the rest', () => {
    const imported = applyImport(
      emptyProfile(t0),
      exportData({ obelisk_level: 71 }),
      t0,
    );
    const manual = {
      player_level: '120',
      orion_cap: null,
      bomb_damage: 7,
      future_card_levels: { c1: 3 },
    };
    const loaded = Effect.runSync(decodeProfile({ ...imported, manual }));
    expect(loaded.stored.manual).toEqual({
      player_level: '120',
      bomb_damage: 7,
    });
    expect(loaded.stored.quarantinedManual).toEqual({
      orion_cap: 'null',
      future_card_levels: '{"c1":3}',
    });
    expect(loaded.export?.stats).toEqual({ obelisk_level: 71 });
    expect(loaded.issues).toEqual([
      { path: 'manual.player_level', message: 'Expected number, got "120"' },
      {
        path: 'quarantinedManual.orion_cap',
        message:
          'Kept as JSON text and not used (not a number, boolean or string): null',
      },
      {
        path: 'quarantinedManual.future_card_levels',
        message:
          'Kept as JSON text and not used (not a number, boolean or string): {"c1":3}',
      },
    ]);
    expect(effectiveStats(loaded)).toMatchObject({
      obelisk_level: { source: 'export', value: 71 },
      bomb_damage: { source: 'manual', value: 7 },
      player_level: { source: 'missing' },
      orion_cap: { source: 'missing' },
    });
    expect(set(loaded.stored, 'player_level', 120).manual.player_level).toBe(
      120,
    );
  });

  it('quarantines manual values Firestore or JSON cannot save as they are', () => {
    const saved = {
      ...emptyProfile(t0),
      manual: {
        player_level: [[7]],
        orion_cap: { level: [5] },
        bomb_damage: 7,
      },
    };
    const loaded = Effect.runSync(decodeProfile(saved));
    expect(loaded.stored.manual).toEqual({ bomb_damage: 7 });
    expect(loaded.stored.quarantinedManual).toEqual({
      player_level: '[[7]]',
      orion_cap: '{"level":[5]}',
    });
    expect(loaded.issues.map((issue) => issue.path)).toEqual([
      'quarantinedManual.player_level',
      'quarantinedManual.orion_cap',
    ]);
    expect(effectiveStats(loaded)).toMatchObject({
      player_level: { source: 'missing' },
      orion_cap: { source: 'missing' },
      bomb_damage: { source: 'manual', value: 7 },
    });
    // Editing another stat keeps them, through a JSON save and load.
    const edited = set(loaded.stored, 'mana_regen_per_minute', 4);
    const reloaded = Effect.runSync(
      decodeProfile(JSON.parse(JSON.stringify(edited))),
    );
    expect(reloaded.stored).toEqual(edited);
    expect(reloaded.issues).toEqual(loadProfile(edited).issues);
    expect(reloaded.issues).toHaveLength(2);
    // Setting or clearing the same id replaces or removes them.
    const fixed = set(reloaded.stored, 'player_level', 120);
    expect(fixed.quarantinedManual).toEqual({ orion_cap: '{"level":[5]}' });
    const cleared = clearManualStat(fixed, 'orion_cap', t2);
    expect(cleared.quarantinedManual).toEqual({});
    expect(loadProfile(cleared).issues).toEqual([]);
  });

  it('keeps saved quarantined values when it quarantines new ones', () => {
    const loaded = Effect.runSync(
      decodeProfile({
        ...emptyProfile(t0),
        manual: { a: [[1]] },
        quarantinedManual: { b: '{"x":1}' },
      }),
    );
    expect(loaded.stored.quarantinedManual).toEqual({
      b: '{"x":1}',
      a: '[[1]]',
    });
  });

  it('keeps both values when a manual value collides with a quarantined one', () => {
    const loaded = Effect.runSync(
      decodeProfile({
        ...emptyProfile(t0),
        manual: { orion_cap: [9], player_level: [7] },
        quarantinedManual: {
          orion_cap: '[7]',
          'orion_cap~2': '[8]',
          player_level: '[7]',
        },
      }),
    );
    expect(loaded.stored.manual).toEqual({});
    expect(loaded.stored.quarantinedManual).toEqual({
      orion_cap: '[7]',
      'orion_cap~2': '[8]',
      'orion_cap~3': '[9]',
      player_level: '[7]',
    });
    expect(loaded.issues.slice(4)).toEqual([
      {
        path: 'manual.orion_cap',
        message:
          'Kept as quarantinedManual.orion_cap~3: quarantinedManual.orion_cap holds another value',
      },
    ]);
    const reloaded = Effect.runSync(
      decodeProfile(JSON.parse(JSON.stringify(loaded.stored))),
    );
    expect(reloaded.stored).toEqual(loaded.stored);
    expect(reloaded.issues).toHaveLength(4);
  });

  it('never gives a quarantined copy the id of a saved manual value', () => {
    const loaded = Effect.runSync(
      decodeProfile({
        ...emptyProfile(t0),
        manual: { orion_cap: [8], 'orion_cap~2': 42 },
        quarantinedManual: { orion_cap: '[7]' },
      }),
    );
    expect(loaded.stored.manual).toEqual({ 'orion_cap~2': 42 });
    expect(loaded.stored.quarantinedManual).toEqual({
      orion_cap: '[7]',
      'orion_cap~3': '[8]',
    });
    const cleared = clearManualStat(loaded.stored, 'orion_cap~3', t1);
    expect(cleared.manual).toEqual({ 'orion_cap~2': 42 });
    expect(cleared.quarantinedManual).toEqual({ orion_cap: '[7]' });
  });

  it('does not copy a text that a numbered copy of the id already holds', () => {
    const quarantinedManual = {
      orion_cap: '[7]',
      'orion_cap~2': '[8]',
      player_level: '[1]',
      'player_level~3': '[3]',
    };
    const loaded = Effect.runSync(
      decodeProfile({
        ...emptyProfile(t0),
        manual: { orion_cap: [8], player_level: [3] },
        quarantinedManual,
      }),
    );
    expect(loaded.stored.manual).toEqual({});
    expect(loaded.stored.quarantinedManual).toEqual(quarantinedManual);
    expect(loaded.issues).toEqual(loadProfile(loaded.stored).issues);
  });

  it('re-encodes a saved quarantined value that is not text and loads the rest', () => {
    const imported = applyImport(
      emptyProfile(t0),
      exportData({ obelisk_level: 71 }),
      t0,
    );
    const loaded = Effect.runSync(
      decodeProfile({
        ...imported,
        manual: { bomb_damage: 7 },
        quarantinedManual: { orion_cap: [7], player_level: Number.NaN, a: '1' },
      }),
    );
    expect(loaded.stored.quarantinedManual).toEqual({
      orion_cap: '[7]',
      a: '1',
    });
    expect(loaded.issues.slice(2)).toEqual([
      {
        path: 'quarantinedManual.orion_cap',
        message: 'Expected a string; kept as its JSON text',
      },
      {
        path: 'quarantinedManual.player_level',
        message: 'Dropped: JSON cannot store NaN',
      },
    ]);
    expect(loaded.export?.stats).toEqual({ obelisk_level: 71 });
    expect(effectiveStats(loaded)).toMatchObject({
      obelisk_level: { source: 'export', value: 71 },
      bomb_damage: { source: 'manual', value: 7 },
    });
  });

  it('gives the type error once, then reports a quarantined value as kept', () => {
    const loaded = Effect.runSync(
      decodeProfile({
        ...emptyProfile(t0),
        quarantinedManual: { orion_cap: 7 },
      }),
    );
    expect(loaded.issues).toContainEqual({
      path: 'quarantinedManual.orion_cap',
      message: 'Expected a string; kept as its JSON text',
    });
    const reloaded = Effect.runSync(
      decodeProfile(JSON.parse(JSON.stringify(loaded.stored))),
    );
    expect(reloaded.issues).toEqual([
      {
        path: 'quarantinedManual.orion_cap',
        message: 'Kept as JSON text and not used: 7',
      },
    ]);
  });

  it('drops manual values JSON cannot store and says so', () => {
    const json =
      '{"schemaVersion":1,"updatedAt":"2026-11-01T10:00:00.000Z",' +
      '"manual":{"player_level":1e400,"orion_cap":[1,-1e400],"bomb_damage":7}}';
    const fromJson = Effect.runSync(decodeProfile(JSON.parse(json)));
    expect(fromJson.stored.manual).toEqual({ bomb_damage: 7 });
    expect(fromJson.stored.quarantinedManual).toBeUndefined();
    expect(fromJson.issues).toEqual([
      {
        path: 'manual.player_level',
        message: 'Dropped: JSON cannot store Infinity',
      },
      {
        path: 'manual.orion_cap',
        message: 'Dropped: JSON cannot store this value exactly',
      },
    ]);
    // Firestore can hold NaN; JSON cannot.
    const nan = Effect.runSync(
      decodeProfile({
        ...emptyProfile(t0),
        manual: { player_level: Number.NaN },
      }),
    );
    expect(nan.stored.manual).toEqual({});
    expect(nan.issues).toEqual([
      {
        path: 'manual.player_level',
        message: 'Dropped: JSON cannot store NaN',
      },
    ]);
    const reloaded = Effect.runSync(
      decodeProfile(JSON.parse(JSON.stringify(fromJson.stored))),
    );
    expect(reloaded.stored).toEqual(fromJson.stored);
    expect(reloaded.issues).toEqual([]);
  });

  it('rejects invalid saved data with readable issues', () => {
    const error = Effect.runSync(
      Effect.flip(
        decodeProfile({
          schemaVersion: 0,
          manual: { player_level: 'high' },
          updatedAt: 'yesterday',
        }),
      ),
    );
    expect(error._tag).toBe('ProfileDecodeError');
    expect(error.issues.map((issue) => issue.path).sort()).toEqual([
      'schemaVersion',
      'updatedAt',
    ]);
    expect(error.message).toMatch(/^The saved profile is invalid:\n- /);
  });
});

describe('export.activeBuffs', () => {
  const imported = applyImport(emptyProfile(t0), exportData({}), t1);
  const withTicks = (activeBuffs: unknown) => ({
    ...imported,
    export: {
      text: imported.export?.text,
      importedAt: t1.toISOString(),
      activeBuffs,
    },
  });

  it('reports ticks of an earlier import and still loads', () => {
    const current = { importedAt: t1.toISOString(), ids: ['2x_ore'] };
    const kept = Effect.runSync(decodeProfile(withTicks(current)));
    expect(kept.issues).toEqual([]);
    expect(kept.stored.export?.activeBuffs).toEqual(current);
    const loaded = Effect.runSync(
      decodeProfile(withTicks({ ...current, importedAt: t0.toISOString() })),
    );
    expect(loaded.export).toEqual(loadProfile(imported).export);
    expect(loaded.issues).toEqual([
      {
        path: 'export.activeBuffs',
        message:
          'Not used: ticked for the import of 2026-11-01T10:00:00.000Z, not this one',
      },
    ]);
  });

  it('reports malformed ticks and still loads', () => {
    const loaded = Effect.runSync(
      decodeProfile(withTicks({ importedAt: 'yesterday', ids: [1] })),
    );
    expect(loaded.export).toEqual(loadProfile(imported).export);
    expect(loaded.issues.map((issue) => issue.path)).toEqual([
      'export.activeBuffs.importedAt',
      'export.activeBuffs.ids[0]',
    ]);
    const notAnObject = Effect.runSync(decodeProfile(withTicks('2x_ore')));
    expect(notAnObject.issues.map((issue) => issue.path)).toEqual([
      'export.activeBuffs',
    ]);
  });
});
