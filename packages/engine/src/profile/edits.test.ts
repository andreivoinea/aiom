import { Effect } from 'effect';
import { describe, expect, it } from 'vitest';
import { readLootbugAdvisorInputs } from '../lootbugs/advisor-inputs';
import { parseExport } from './export';
import ownerExport from './fixtures/owner-v2.2.52.json' with { type: 'json' };
import {
  applyImport,
  clearEdit,
  clearEdits,
  decodeProfile,
  emptyProfile,
  loadProfile,
  type Profile,
  setEdit,
} from './profile';

// The owner's v2.2.52 export: skill [30] Stonks 1 (cap 1), [42] Fishing With Friends 3 (cap 3),
// [43] Friendship Ended With Tier 1 Items 0 (cap 3); pet [0] Crab 16 (cap 25).
const parsed = Effect.runSync(parseExport(JSON.stringify(ownerExport)));
const t0 = new Date('2026-11-29T12:00:00.000Z');
const t1 = new Date('2026-11-30T12:00:00.000Z');
const imported = applyImport(emptyProfile(t0), parsed, t0);

const skills = 'skill_tree_nodes_array';
const edit = (profile: Profile, index: number, value: number) =>
  Effect.runSync(setEdit(profile, skills, index, value, t1));
const editError = (profile: Profile, index: number, value: number) =>
  Effect.runSync(Effect.flip(setEdit(profile, skills, index, value, t1)))
    .message;

describe('edits', () => {
  it('apply to the loaded export, and tools read the edited value', () => {
    expect(readLootbugAdvisorInputs(loadProfile(imported))).toMatchObject({
      stonks: 'unlocked',
    });
    const profile = edit(edit(imported, 43, 2), 30, 0);
    expect(profile.edits).toEqual({
      'skill_tree_nodes_array[43]': 2,
      'skill_tree_nodes_array[30]': 0,
    });
    expect(profile.export).toEqual(imported.export);
    expect(profile.updatedAt).toBe(t1.toISOString());
    const loaded = loadProfile(profile);
    expect(loaded.issues).toEqual([]);
    expect(loaded.export?.stats[skills]?.slice(42, 44)).toEqual([3, 2]);
    expect(loaded.editedFrom).toEqual({
      'skill_tree_nodes_array[43]': 0,
      'skill_tree_nodes_array[30]': 1,
    });
    expect(readLootbugAdvisorInputs(loaded)).toMatchObject({
      stonks: 'locked',
    });
  });

  it('are bounded by 0 and the entry cap', () => {
    expect(editError(imported, 43, 4)).toMatch(/4/u);
    expect(editError(imported, 43, -1)).toMatch(/-1/u);
    expect(editError(imported, 43, 1.5)).toMatch(/integer/u);
    expect(edit(imported, 43, 3).edits).toEqual({
      'skill_tree_nodes_array[43]': 3,
    });
    const pets = Effect.runSync(setEdit(imported, 'pet_array', 0, 25, t1));
    expect(loadProfile(pets).export?.stats.pet_array?.[0]).toBe(25);
    expect(
      Effect.runSync(Effect.flip(setEdit(imported, 'pet_array', 0, 26, t1)))
        .message,
    ).toMatch(/26/u);
  });

  it('need an export that has the entry', () => {
    expect(editError(emptyProfile(t0), 43, 1)).toBe('Import an export first.');
    const short = Effect.runSync(
      parseExport(
        JSON.stringify({
          version: 'v2.2.20',
          time: 46000,
          stats: { [skills]: [1, 1] },
        }),
      ),
    );
    const profile = applyImport(emptyProfile(t0), short, t0);
    expect(editError(profile, 43, 1)).toBe(
      'Not used: the export has no such entry',
    );
  });

  it('reset: one entry, one array, or all; the export value removes the edit', () => {
    const profile = Effect.runSync(
      setEdit(edit(edit(imported, 43, 2), 42, 1), 'pet_array', 0, 20, t1),
    );
    expect(edit(profile, 43, 0).edits).toEqual({
      'skill_tree_nodes_array[42]': 1,
      'pet_array[0]': 20,
    });
    expect(clearEdit(profile, skills, 42, t1).edits).toEqual({
      'skill_tree_nodes_array[43]': 2,
      'pet_array[0]': 20,
    });
    expect(clearEdits(profile, t1, skills).edits).toEqual({
      'pet_array[0]': 20,
    });
    const cleared = clearEdits(profile, t1);
    expect(cleared).toEqual({ ...imported, updatedAt: t1.toISOString() });
    expect(loadProfile(cleared).editedFrom).toEqual({});
    expect(clearEdit(imported, skills, 42, t1)).toBe(imported);
  });

  it('are cleared by an import', () => {
    const profile = edit(imported, 43, 2);
    const reimported = applyImport(profile, parsed, t1);
    expect(reimported.edits).toBeUndefined();
    expect(loadProfile(reimported).export?.stats[skills]?.[43]).toBe(0);
  });

  it('keeps and reports an unusable stored edit; the profile still loads', () => {
    const saved = {
      ...imported,
      edits: {
        'skill_tree_nodes_array[43]': 'two',
        'skill_tree_nodes_array[42]': 9,
        'skill_tree_nodes_array[41]': 0,
        'stars_star_level_array[0]': 5,
      },
    };
    const loaded = Effect.runSync(decodeProfile(saved));
    expect(loaded.stored).toEqual(saved);
    expect(loaded.issues.map((issue) => issue.path)).toEqual([
      'edits.skill_tree_nodes_array[43]',
      'edits.skill_tree_nodes_array[42]',
    ]);
    expect(loaded.export?.stats[skills]?.slice(41, 44)).toEqual([0, 3, 0]);
    expect(loaded.editedFrom).toEqual({ 'skill_tree_nodes_array[41]': 1 });
    // Editing another entry keeps them in storage.
    expect(edit(loaded.stored, 0, 0).edits).toMatchObject(saved.edits);
  });

  it('a profile without edits loads as before; edits round-trip through JSON', () => {
    const loaded = Effect.runSync(decodeProfile(imported));
    expect(loaded.export).toEqual(parsed);
    expect(loaded.editedFrom).toEqual({});
    const profile = edit(imported, 43, 2);
    const back = Effect.runSync(
      decodeProfile(JSON.parse(JSON.stringify(profile))),
    );
    expect(back.stored).toEqual(profile);
    expect(back.export?.stats[skills]?.[43]).toBe(2);
  });
});
