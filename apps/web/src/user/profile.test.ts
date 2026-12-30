import { arrayViews } from '@aiom/engine';
import { Result } from 'effect';
import { describe, expect, it } from 'vitest';
import {
  checkImport,
  clearManual,
  defaultActiveBuffs,
  editedEntries,
  editEntry,
  EDITS_CHANGED,
  editProfile,
  exportTime,
  ifEditsAre,
  ifManualIs,
  importExport,
  MANUAL_CHANGED,
  manualValue,
  NEWER_DATA,
  readProfile,
  resetEdited,
  SAVED_EXPORT_CHANGED,
  sameSavedExport,
  savedActiveBuffs,
  setManual,
  shownEdits,
  statsInUse,
  statsOf,
  UNREADABLE_PROFILE,
  unusedManual,
  updateProfile,
  type ImportCheck,
  type ProfileView,
} from './profile';
import { emptyUserDoc, type UserDoc } from './userDoc';

/** A synthetic export: `time` in days since 1899-12-30 (46000 = 2025-12-09). */
const exportText = (time: number, stats: Record<string, unknown> = {}) =>
  JSON.stringify({
    version: 'v2.2.20',
    time,
    stats: { obelisk_level: 12, pickaxe_damage: 1500, ...stats },
  });

const now = new Date('2026-11-29T12:00:00.000Z');
const docWith = (profile: unknown): UserDoc => ({
  ...emptyUserDoc(),
  profile,
});
const profileWith = (fields: Record<string, unknown>) => ({
  schemaVersion: 1,
  manual: {},
  updatedAt: '2026-11-01T10:00:00.000Z',
  ...fields,
});
const savedExport = (text: string) => ({
  export: { text, importedAt: '2026-11-01T10:00:00.000Z' },
});

const ready = (check: ImportCheck) => {
  if (check.kind !== 'ready') throw new Error(`not ready: ${check.message}`);
  return check;
};
const imported = (time: number): UserDoc => {
  const parsed = ready(checkImport(exportText(time), { kind: 'empty' })).parsed;
  return Result.getOrThrow(
    editProfile(emptyUserDoc(), importExport(parsed, undefined), now),
  );
};

describe('readProfile', () => {
  it('reads a null profile as empty', () => {
    expect(readProfile(null)).toEqual({ kind: 'empty' });
  });

  it('reads a saved profile', () => {
    const view = readProfile(profileWith({ manual: { player_level: 120 } }));
    expect(view.kind).toBe('loaded');
    expect(statsOf(view)?.player_level).toEqual({
      source: 'manual',
      value: 120,
    });
  });

  it("reads a newer version's profile with the fields it knows", () => {
    const view = readProfile(
      profileWith({
        schemaVersion: 2,
        manual: { player_level: 120 },
        tabs: [],
      }),
    );
    expect(statsOf(view)?.player_level).toEqual({
      source: 'manual',
      value: 120,
    });
  });

  it('reports a profile it cannot decode', () => {
    const view = readProfile(profileWith({ schemaVersion: 0 }));
    expect(view.kind).toBe('invalid');
    expect(view.kind === 'invalid' && view.message).toContain('schemaVersion');
    expect(statsOf(view)).toBeUndefined();
  });
});

describe('unusedManual', () => {
  it('lists saved values the engine rejects, with the value and the reason', () => {
    const view = readProfile(
      profileWith({
        manual: { player_level: 0, obelisk_level: 'abc', current_floor: 3 },
        quarantinedManual: { pickaxe_damage: '{"a":1}' },
      }),
    );
    expect(Object.fromEntries(unusedManual(view))).toEqual({
      player_level: [
        {
          saved: '0',
          reason: 'Expected at least 1, got 0',
          field: 'manual',
          key: 'player_level',
        },
      ],
      obelisk_level: [
        {
          saved: '"abc"',
          reason: 'Expected number, got "abc"',
          field: 'manual',
          key: 'obelisk_level',
        },
      ],
      pickaxe_damage: [
        {
          saved: '{"a":1}',
          reason: 'Kept as JSON text and not used: {"a":1}',
          field: 'quarantinedManual',
          key: 'pickaxe_damage',
        },
      ],
    });
  });

  it('lists every unused value of a stat under its id, with the key that holds it', () => {
    const view = readProfile(
      profileWith({
        manual: { player_level: 0 },
        quarantinedManual: { player_level: '[7]', 'player_level~2': '[8]' },
      }),
    );
    expect(
      unusedManual(view)
        .get('player_level')
        ?.map(({ field, key }) => `${field}.${key}`),
    ).toEqual([
      'manual.player_level',
      'quarantinedManual.player_level',
      'quarantinedManual.player_level~2',
    ]);
  });

  it('lists nothing for an empty or invalid profile', () => {
    expect(unusedManual({ kind: 'empty' }).size).toBe(0);
    expect(unusedManual(readProfile({ schemaVersion: 2 })).size).toBe(0);
  });

  it('lists nothing once the value is cleared', () => {
    const doc = Result.getOrThrow(
      editProfile(
        docWith(profileWith({ manual: { player_level: 0 } })),
        clearManual('player_level'),
        now,
      ),
    );
    expect(unusedManual(readProfile(doc.profile)).size).toBe(0);
  });
});

describe('clearManual', () => {
  it('removes only the value its field names', () => {
    const doc = docWith(
      profileWith({
        manual: { player_level: 100 },
        quarantinedManual: { player_level: '[7]' },
      }),
    );
    const view = readProfile(doc.profile);
    const unused = unusedManual(view).get('player_level');
    expect(unused?.map(({ field }) => field)).toEqual(['quarantinedManual']);
    const kept = Result.getOrThrow(
      editProfile(doc, clearManual('player_level', 'quarantinedManual'), now),
    );
    expect(statsOf(readProfile(kept.profile))?.player_level).toEqual({
      source: 'manual',
      value: 100,
    });
    expect(unusedManual(readProfile(kept.profile)).size).toBe(0);
    // The active value's Clear leaves the quarantined text for its own Clear.
    const cleared = Result.getOrThrow(
      editProfile(doc, clearManual('player_level'), now),
    );
    expect(
      unusedManual(readProfile(cleared.profile)).get('player_level'),
    ).toEqual(unused);
  });
});

describe('resetEdited', () => {
  it('removes the edits its view counts and keeps the stored edits it does not show', () => {
    const edits = {
      'skill_tree_nodes_array[0]': 0, // Lucky Strikes 1 -> 0: shown and counted
      'skill_tree_nodes_array[1]': 9, // above its cap: unusable, not shown
      'skill_tree_nodes_array[999]': 1, // a newer version's skill: not shown
    };
    const doc = docWith(
      profileWith({
        ...savedExport(exportText(46000, { skill_tree_nodes_array: [1, 0] })),
        edits,
      }),
    );
    const view = readProfile(doc.profile);
    if (view.kind !== 'loaded') throw new Error('not loaded');
    const [tree] = arrayViews(view.loaded);
    if (tree === undefined) throw new Error('no skill tree view');
    expect(editedEntries(tree).map(({ index }) => index)).toEqual([0]);
    const reset = Result.getOrThrow(editProfile(doc, resetEdited(tree), now));
    expect(reset.profile).toMatchObject({
      edits: {
        'skill_tree_nodes_array[1]': 9,
        'skill_tree_nodes_array[999]': 1,
      },
    });
    expect(reset.profile).not.toHaveProperty([
      'edits',
      'skill_tree_nodes_array[0]',
    ]);
  });
});

describe('ifEditsAre', () => {
  it("refuses a typed level after a sync saved its entry an edit this version can't use", () => {
    const key = 'skill_tree_nodes_array';
    const exported = savedExport(
      exportText(46000, { skill_tree_nodes_array: [1, 0] }),
    );
    const start = docWith(profileWith(exported));
    const shown = shownEdits(start.profile, key, 0);
    // Above Lucky Strikes' cap: not used, so the row still shows the export's level.
    const synced = docWith(
      profileWith({ ...exported, edits: { [`${key}[0]`]: 9 } }),
    );
    const edit = ifEditsAre(key, 0, shown, editEntry(key, 0, 0));
    expect(Result.isSuccess(editProfile(start, edit, now))).toBe(true);
    expect(editProfile(synced, edit, now)).toEqual(Result.fail(EDITS_CHANGED));
  });
});

describe('ifManualIs', () => {
  const doc = docWith(profileWith({ manual: { player_level: 150 } }));

  it.each([
    ['a set', setManual('player_level', 120)],
    ['a clear', clearManual('player_level')],
  ])('refuses %s that started from another value', (_, change) => {
    expect(
      editProfile(doc, ifManualIs('player_level', 100, change), now),
    ).toEqual(Result.fail(MANUAL_CHANGED));
    // Started from no value: one saved since is a change too.
    expect(
      editProfile(doc, ifManualIs('player_level', undefined, change), now),
    ).toEqual(Result.fail(MANUAL_CHANGED));
  });

  it.each([
    ['a set', setManual('player_level', 120), { player_level: 120 }],
    ['a clear', clearManual('player_level'), {}],
  ])(
    'accepts %s that matches the value saved since, without a write',
    (_, change, manual) => {
      const saved = docWith(profileWith({ manual }));
      expect(
        Result.getOrThrow(
          editProfile(saved, ifManualIs('player_level', 100, change), now),
        ),
      ).toBe(saved);
    },
  );

  it('applies the edit while the value is the one it started from', () => {
    const next = Result.getOrThrow(
      editProfile(
        doc,
        ifManualIs('player_level', 150, setManual('player_level', 120)),
        now,
      ),
    );
    expect(manualValue(statsOf(readProfile(next.profile))?.player_level)).toBe(
      120,
    );
  });
});

describe('editProfile', () => {
  it('creates the profile on the first edit', () => {
    const doc = Result.getOrThrow(
      editProfile(emptyUserDoc(), setManual('player_level', 250), now),
    );
    expect(doc.profile).toEqual({
      schemaVersion: 1,
      manual: { player_level: 250 },
      updatedAt: now.toISOString(),
    });
  });

  it('never writes over a profile it cannot decode', () => {
    // A newer version's profile without `updatedAt`.
    const doc = docWith({ schemaVersion: 2, manual: { a: 1 } });
    const result = editProfile(doc, setManual('player_level', 250), now);
    expect(result).toEqual(Result.fail(UNREADABLE_PROFILE));
    const parsed = ready(checkImport(exportText(46000), { kind: 'empty' }));
    expect(
      Result.isFailure(
        editProfile(doc, importExport(parsed.parsed, undefined), now),
      ),
    ).toBe(true);
  });

  it.each([
    ['profile', docWith(profileWith({ schemaVersion: 2 }))],
    ['doc', { ...docWith(profileWith({})), schemaVersion: 2 }],
  ])("never writes over a newer version's %s it can read", (_, doc) => {
    expect(editProfile(doc, setManual('player_level', 250), now)).toEqual(
      Result.fail(NEWER_DATA),
    );
  });

  it('refuses a manual value out of range and changes nothing', () => {
    const result = editProfile(
      emptyUserDoc(),
      setManual('player_level', 0),
      now,
    );
    expect(Result.isFailure(result)).toBe(true);
    expect(Result.isFailure(result) && result.failure).toContain(
      'Player Level',
    );
  });

  it('refuses a manual value for a stat the export has', () => {
    const result = editProfile(
      imported(46000),
      setManual('obelisk_level', 20),
      now,
    );
    expect(Result.isFailure(result) && result.failure).toContain(
      'comes from the stats export',
    );
  });

  it('returns the doc itself when clearing a value that is not set', () => {
    const doc = imported(46000);
    expect(editProfile(doc, clearManual('player_level'), now)).toEqual(
      Result.succeed(doc),
    );
    expect(Result.getOrThrow(editProfile(doc, clearManual('x'), now))).toBe(
      doc,
    );
  });

  it('keeps manual values when importing an export', () => {
    const doc = Result.getOrThrow(
      editProfile(imported(46000), setManual('player_level', 250), now),
    );
    const parsed = ready(
      checkImport(exportText(46001), readProfile(doc.profile)),
    );
    const next = Result.getOrThrow(
      editProfile(doc, importExport(parsed.parsed, parsed.saved), now),
    );
    const stats = statsOf(readProfile(next.profile));
    expect(stats?.player_level).toEqual({ source: 'manual', value: 250 });
    expect(stats?.pickaxe_damage).toEqual({ source: 'export', value: 1500 });
  });
});

describe('importExport', () => {
  it('refuses when the saved export is not the one the check compared with', () => {
    // The summary was made against export 46000; another device then saved 46002.
    const checked = ready(
      checkImport(exportText(46001), readProfile(imported(46000).profile)),
    );
    const doc = imported(46002);
    const edit = importExport(checked.parsed, checked.saved);
    expect(editProfile(doc, edit, now)).toEqual(
      Result.fail(SAVED_EXPORT_CHANGED),
    );
    // Checked again against the saved export, it applies (after confirming: 46002 is newer).
    const again = ready(
      checkImport(exportText(46001), readProfile(doc.profile)),
    );
    expect(again.confirm).toBe('older');
    const next = editProfile(doc, importExport(again.parsed, again.saved), now);
    expect(Result.isSuccess(next)).toBe(true);
  });

  it('refuses when the saved export was imported again elsewhere, its text unchanged', () => {
    const doc = imported(46002);
    const checked = ready(
      checkImport(exportText(46001), readProfile(doc.profile)),
    );
    expect(checked.confirm).toBe('older');
    // Another device imports the saved text again with other ticks, in the same millisecond.
    const same = ready(
      checkImport(exportText(46002), readProfile(doc.profile)),
    );
    const synced = Result.getOrThrow(
      editProfile(doc, importExport(same.parsed, same.saved, ['2x_ore']), now),
    );
    expect(
      editProfile(synced, importExport(checked.parsed, checked.saved), now),
    ).toEqual(Result.fail(SAVED_EXPORT_CHANGED));
    // Checked again, the summary asks again, and then applies.
    const again = ready(
      checkImport(exportText(46001), readProfile(synced.profile)),
    );
    expect(again.confirm).toBe('older');
    expect(
      Result.isSuccess(
        editProfile(synced, importExport(again.parsed, again.saved), now),
      ),
    ).toBe(true);
  });

  it('refuses when an export was saved after a check against no export', () => {
    const checked = ready(checkImport(exportText(46001), { kind: 'empty' }));
    expect(checked.saved).toBeUndefined();
    expect(
      editProfile(
        imported(46000),
        importExport(checked.parsed, checked.saved),
        now,
      ),
    ).toEqual(Result.fail(SAVED_EXPORT_CHANGED));
  });
});

describe('buffs running at export', () => {
  const later = new Date('2026-11-29T13:00:00.000Z');
  const loadedOf = (doc: UserDoc) => {
    const view = readProfile(doc.profile);
    if (view.kind !== 'loaded') throw new Error(`not loaded: ${view.kind}`);
    return view.loaded;
  };
  const reimport = (doc: UserDoc, ids?: readonly string[]) => {
    const check = ready(
      checkImport(exportText(46001), readProfile(doc.profile)),
    );
    return editProfile(
      doc,
      importExport(check.parsed, check.saved, ids),
      later,
    );
  };

  it('saves the ticks with the import they belong to', () => {
    const doc = Result.getOrThrow(
      reimport(imported(46000), ['2x_game_speed', '3x_super_star_spawn_rate']),
    );
    const loaded = loadedOf(doc);
    expect(loaded.stored.export).toMatchObject({
      importedAt: later.toISOString(),
      activeBuffs: {
        importedAt: later.toISOString(),
        ids: ['2x_game_speed', '3x_super_star_spawn_rate'],
      },
    });
    expect(savedActiveBuffs(loaded)).toEqual([
      '2x Game Speed',
      '3x Super Star Spawn Rate',
    ]);
    expect(
      savedActiveBuffs(loadedOf(Result.getOrThrow(reimport(doc, [])))),
    ).toEqual([]);
    // Imported without ticks: nothing to show.
    expect(savedActiveBuffs(loadedOf(imported(46000)))).toBeUndefined();
  });

  it('starts a new import with the permanent buffs ticked', () => {
    const doc = [
      setManual('permanent_3x_super_star_spawn_rate', true),
      setManual('permanent_2x_game_speed', true),
      setManual('permanent_3x_experience', false),
    ].reduce(
      (current, edit) => Result.getOrThrow(editProfile(current, edit, now)),
      imported(46000),
    );
    expect(defaultActiveBuffs(readProfile(doc.profile))).toEqual([
      '2x_game_speed',
      '3x_super_star_spawn_rate',
    ]);
    expect(defaultActiveBuffs({ kind: 'empty' })).toEqual([]);
  });

  it("starts a new import with the last import's ticks plus the permanent buffs", () => {
    const doc = Result.getOrThrow(
      editProfile(
        Result.getOrThrow(
          reimport(imported(46000), ['3x_experience', '2x_ore']),
        ),
        setManual('permanent_2x_game_speed', true),
        later,
      ),
    );
    expect(defaultActiveBuffs(readProfile(doc.profile))).toEqual([
      '2x_game_speed',
      '2x_ore',
      '3x_experience',
    ]);
    // Ticked and permanent: listed once.
    const both = Result.getOrThrow(reimport(doc, ['2x_game_speed']));
    expect(defaultActiveBuffs(readProfile(both.profile))).toEqual([
      '2x_game_speed',
    ]);
  });

  it('still refuses ticks when the saved export changed, and saves them once checked again', () => {
    const checked = ready(
      checkImport(exportText(46001), readProfile(imported(46000).profile)),
    );
    const doc = imported(46002);
    expect(
      editProfile(
        doc,
        importExport(checked.parsed, checked.saved, ['2x_ore']),
        later,
      ),
    ).toEqual(Result.fail(SAVED_EXPORT_CHANGED));
    const next = Result.getOrThrow(reimport(doc, ['2x_ore']));
    expect(savedActiveBuffs(loadedOf(next))).toEqual(['2x Ore']);
  });

  it('tells apart two imports of the same text from one copy by their ticks', () => {
    // Two devices import the saved text again from the same copy; their clocks tie, so both get
    // the same `importedAt`. The other device ticked 2x Ore, or recorded no ticks at all.
    const start = imported(46000);
    const again = ready(
      checkImport(exportText(46000), readProfile(start.profile)),
    );
    const importWith = (ids?: readonly string[]) =>
      Result.getOrThrow(
        editProfile(start, importExport(again.parsed, again.saved, ids), now),
      );
    const mine = importWith([]);
    for (const theirs of [importWith(['2x_ore']), importWith()]) {
      expect(loadedOf(theirs).stored.export?.importedAt).toBe(
        loadedOf(mine).stored.export?.importedAt,
      );
      // This device checks an older export against its copy; then the other device's copy wins.
      const checked = ready(
        checkImport(exportText(45999), readProfile(mine.profile)),
      );
      expect(checked.confirm).toBe('older');
      const synced = ready(
        checkImport(exportText(45999), readProfile(theirs.profile)),
      );
      // The confirm button is a new one, and the old confirmation is refused.
      expect(sameSavedExport(checked.saved, synced.saved)).toBe(false);
      expect(
        editProfile(theirs, importExport(checked.parsed, checked.saved), now),
      ).toEqual(Result.fail(SAVED_EXPORT_CHANGED));
    }
  });
});

describe('updateProfile', () => {
  const fakeStore = (doc: UserDoc) => {
    const state = { doc };
    return {
      state,
      update: (change: (current: UserDoc) => UserDoc) => {
        state.doc = change(state.doc);
      },
    };
  };

  it('saves an edit and reports nothing', () => {
    const store = fakeStore(emptyUserDoc());
    expect(
      updateProfile(store, setManual('player_level', 250), now),
    ).toBeUndefined();
    expect(statsOf(readProfile(store.state.doc.profile))?.player_level).toEqual(
      { source: 'manual', value: 250 },
    );
  });

  it('returns the reason for a refused edit and leaves the doc as is', () => {
    const doc = emptyUserDoc();
    const store = fakeStore(doc);
    expect(updateProfile(store, setManual('player_level', 1.5), now)).toMatch(
      /Player Level/,
    );
    expect(store.state.doc).toBe(doc);
  });
});

describe('checkImport', () => {
  const empty: ProfileView = { kind: 'empty' };

  it('reports text that is not JSON', () => {
    const check = checkImport('{"version":', empty);
    expect(check.kind).toBe('error');
    expect(check.kind === 'error' && check.message).toContain('not valid JSON');
  });

  it('reports JSON that is not an export', () => {
    const check = checkImport('{"stats": {}}', empty);
    expect(check.kind === 'error' && check.message).toContain(
      'not a valid stats export',
    );
  });

  it('summarises an export: version, time, stats read, warnings, unknown keys', () => {
    const text = JSON.stringify({
      version: 'v2.2.21',
      time: 46000.5,
      extra: true,
      stats: {
        obelisk_level: 1.5,
        pickaxe_damage: 1500,
        bomb_capacity: 3,
        brand_new_stat: 1,
        pet_array: [1, 2],
      },
    });
    const check = ready(checkImport(text, empty));
    expect(check.parsed.version).toBe('v2.2.21');
    expect(exportTime(check.parsed.exportedAt)).toBe('2025-12-09 12:00');
    // obelisk_level is not an integer: a warning, not read. pet_array is not a stat.
    expect(check.statsRead).toBe(2);
    expect(check.parsed.warnings.map((w) => w.path)).toEqual([
      'stats.obelisk_level',
    ]);
    expect(check.parsed.unknownKeys).toEqual(['extra', 'stats.brand_new_stat']);
    expect(check.confirm).toBeUndefined();
  });

  it('asks to confirm when the saved export is newer', () => {
    const view = readProfile(imported(46000).profile);
    expect(ready(checkImport(exportText(45999.9), view)).confirm).toBe('older');
  });

  it.each([
    ['newer', 46000.1],
    ['equally old', 46000],
  ])('applies an %s export without asking', (_, time) => {
    const view = readProfile(imported(46000).profile);
    expect(ready(checkImport(exportText(time), view)).confirm).toBeUndefined();
  });

  it('asks to confirm when the saved export cannot be read to compare', () => {
    const view = readProfile(profileWith(savedExport('not json')));
    expect(ready(checkImport(exportText(46000), view)).confirm).toBe(
      'unreadable',
    );
  });

  it('applies without asking when the profile has no export yet', () => {
    const view = readProfile(profileWith({ manual: { player_level: 3 } }));
    expect(ready(checkImport(exportText(1), view)).confirm).toBeUndefined();
  });
});

describe('statsInUse', () => {
  it('adds the manual values the export lacks, never over an exported one', () => {
    const view = readProfile(
      profileWith({
        ...savedExport(exportText(46000)),
        manual: { player_level: 120, obelisk_level: 99 },
      }),
    );
    expect(statsInUse(view)).toMatchObject({
      obelisk_level: 12,
      pickaxe_damage: 1500,
      player_level: 120,
    });
  });

  it('has the manual values alone without an export, and nothing while invalid', () => {
    const manual = readProfile(profileWith({ manual: { player_level: 120 } }));
    expect(statsInUse(manual)).toEqual({ player_level: 120 });
    expect(statsInUse({ kind: 'invalid', message: 'damaged' })).toEqual({});
  });
});
