import { Effect } from 'effect';
import { describe, expect, it } from 'vitest';
import { readLootbugAdvisorInputs } from '../lootbugs/advisor-inputs';
import type { EditableArray } from './edits';
import { parseExport } from './export';
import ownerExport from './fixtures/owner-v2.2.52.json' with { type: 'json' };
import {
  applyImport,
  clearEdit,
  decodeProfile,
  emptyProfile,
  loadProfile,
  type Profile,
  setEdit,
  UNSTORABLE_EDITS,
} from './profile';

// The owner's v2.2.52 export: skill [30] Stonks 1 (cap 1), [42] Fishing With Friends 3 (cap 3),
// [43] Friendship Ended With Tier 1 Items 0 (cap 3); pet [0] Crab 16 (cap 25).
const parsed = Effect.runSync(parseExport(JSON.stringify(ownerExport)));
const t0 = new Date('2026-11-29T12:00:00.000Z');
const t1 = new Date('2026-11-30T12:00:00.000Z');
const imported = applyImport(emptyProfile(t0), parsed, t0);

const skills = 'skill_tree_nodes_array';
const exportOf = (stats: Record<string, unknown>) =>
  Effect.runSync(
    parseExport(JSON.stringify({ version: 'v2.2.20', time: 46000, stats })),
  );
const edit = (profile: Profile, index: number, value: number) =>
  Effect.runSync(setEdit(profile, skills, index, value, t1));
const editError = (profile: Profile, index: number, value: number) =>
  Effect.runSync(Effect.flip(setEdit(profile, skills, index, value, t1)))
    .message;
const clear = (profile: Profile, key: EditableArray, index: number) =>
  Effect.runSync(clearEdit(profile, key, index, t1));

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
    expect(editError(imported, 43, 4)).toMatch(/between 0 and 3, got 4/u);
    expect(editError(imported, 43, -1)).toMatch(/between 0 and 3, got -1/u);
    expect(editError(imported, 43, 1.5)).toMatch(/integer/u);
    expect(edit(imported, 43, 3).edits).toEqual({
      'skill_tree_nodes_array[43]': 3,
    });
    const pets = Effect.runSync(setEdit(imported, 'pet_array', 0, 25, t1));
    expect(loadProfile(pets).export?.stats.pet_array?.[0]).toBe(25);
    expect(
      Effect.runSync(Effect.flip(setEdit(imported, 'pet_array', 0, 26, t1)))
        .message,
    ).toMatch(/between 0 and 25, got 26/u);
  });

  it('above the cap, are bounded by the export value (D23)', () => {
    // Crab's cap is 25; the game can be ahead of our data.
    const crab30 = applyImport(
      emptyProfile(t0),
      exportOf({ pet_array: [30] }),
      t0,
    );
    const setPet = (profile: Profile, value: number) =>
      setEdit(profile, 'pet_array', 0, value, t1);
    const lowered = Effect.runSync(setPet(crab30, 29));
    expect(lowered.edits).toEqual({ 'pet_array[0]': 29 });
    expect(Effect.runSync(setPet(lowered, 30))).toEqual({
      ...crab30,
      updatedAt: t1.toISOString(),
    });
    expect(Effect.runSync(Effect.flip(setPet(crab30, 31))).message).toMatch(
      /between 0 and 30, got 31/u,
    );
    const reloaded = Effect.runSync(
      decodeProfile(JSON.parse(JSON.stringify(lowered))),
    );
    expect(reloaded.issues).toEqual([]);
    expect(reloaded.export?.stats.pet_array).toEqual([29]);
    expect(reloaded.editedFrom).toEqual({ 'pet_array[0]': 30 });
  });

  it('need an export that has the entry', () => {
    expect(editError(emptyProfile(t0), 43, 1)).toBe('Import an export first.');
    const short = exportOf({ [skills]: [1, 1] });
    const profile = applyImport(emptyProfile(t0), short, t0);
    expect(editError(profile, 43, 1)).toBe(
      'Not used: the export has no such entry',
    );
  });

  it('need an entry this version knows', () => {
    // A newer game's 71st skill: in the export, not in our data.
    const newer = exportOf({ [skills]: Array.from({ length: 71 }, () => 0) });
    const profile = applyImport(emptyProfile(t0), newer, t0);
    expect(editError(profile, 70, 1)).toBe('Not an editable entry');
  });

  it('reset: one entry; the export value removes the edit', () => {
    const profile = Effect.runSync(
      setEdit(edit(edit(imported, 43, 2), 42, 1), 'pet_array', 0, 20, t1),
    );
    expect(edit(profile, 43, 0).edits).toEqual({
      'skill_tree_nodes_array[42]': 1,
      'pet_array[0]': 20,
    });
    expect(clear(profile, skills, 42).edits).toEqual({
      'skill_tree_nodes_array[43]': 2,
      'pet_array[0]': 20,
    });
    const cleared = clear(
      clear(clear(profile, skills, 42), skills, 43),
      'pet_array',
      0,
    );
    expect(cleared).toEqual({ ...imported, updatedAt: t1.toISOString() });
    expect(loadProfile(cleared).editedFrom).toEqual({});
    expect(clear(imported, skills, 42)).toBe(imported);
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

  it('an edits field that is not an object is kept and reported; the profile still loads', () => {
    for (const edits of [null, 5, 'x', true]) {
      const loaded = Effect.runSync(decodeProfile({ ...imported, edits }));
      expect(loaded.stored.edits).toBe(edits);
      expect(loaded.export).toEqual(parsed);
      expect(loaded.issues).toEqual([
        { path: 'edits', message: 'Not used: expected edits by entry' },
      ]);
    }
    const list = Effect.runSync(decodeProfile({ ...imported, edits: [[1]] }));
    expect(list.stored.edits).toBe('[[1]]');
    expect(list.issues.map((issue) => issue.path)).toEqual(['edits', 'edits']);
  });

  it('an edits field that is not an object refuses edit writes until an import replaces it', () => {
    // E.g. a newer version stored another shape: overwriting it would wipe it on every device.
    for (const edits of [null, 5, '[[1]]']) {
      const stored = Effect.runSync(
        decodeProfile({ ...imported, edits }),
      ).stored;
      expect(editError(stored, 43, 2)).toMatch(/can't read/u);
      const reset = Effect.flip(clearEdit(stored, skills, 43, t1));
      expect(Effect.runSync(reset).message).toMatch(/can't read/u);
      expect(stored.edits).toBe(edits);
      const reimported = applyImport(stored, parsed, t1);
      expect(reimported.edits).toBeUndefined();
      expect(edit(reimported, 43, 2).edits).toEqual({
        'skill_tree_nodes_array[43]': 2,
      });
    }
  });

  it('an edits field that is a class value or that JSON cannot hold stays stored and blocks edit writes', () => {
    // A Firestore Timestamp: a class value, not a map of edits.
    class Timestamp {
      constructor(
        readonly seconds: number,
        readonly nanoseconds: number,
      ) {}
    }
    for (const [edits, kept] of [
      [new Timestamp(1, 0), '{"seconds":1,"nanoseconds":0}'],
      [Number.POSITIVE_INFINITY, UNSTORABLE_EDITS],
    ] as const) {
      const loaded = Effect.runSync(decodeProfile({ ...imported, edits }));
      expect(loaded.stored.edits).toBe(kept);
      expect(loaded.issues.map((issue) => issue.path)).toEqual([
        'edits',
        'edits',
      ]);
      expect(editError(loaded.stored, 43, 2)).toMatch(/can't read/u);
      const reset = Effect.flip(clearEdit(loaded.stored, skills, 43, t1));
      expect(Effect.runSync(reset).message).toMatch(/can't read/u);
      // Saved as JSON and read back, it stays and still blocks edit writes until an import.
      const back = Effect.runSync(
        decodeProfile(JSON.parse(JSON.stringify(loaded.stored))),
      ).stored;
      expect(back.edits).toBe(kept);
      expect(editError(back, 43, 2)).toMatch(/can't read/u);
      expect(edit(applyImport(back, parsed, t1), 43, 2).edits).toEqual({
        'skill_tree_nodes_array[43]': 2,
      });
    }
  });

  it('keeps stored edits JSON or Firestore cannot save as their JSON text, or drops them', () => {
    const loaded = Effect.runSync(
      decodeProfile({
        ...imported,
        edits: {
          'pet_array[0]': [[1]],
          'pet_array[1]': Number.NaN,
          'skill_tree_nodes_array[43]': 2,
        },
      }),
    );
    expect(loaded.stored.edits).toEqual({
      'pet_array[0]': '[[1]]',
      'skill_tree_nodes_array[43]': 2,
    });
    expect(loaded.issues).toEqual(
      expect.arrayContaining([
        {
          path: 'edits.pet_array[0]',
          message: 'Kept as its JSON text and not used',
        },
        {
          path: 'edits.pet_array[1]',
          message: 'Dropped: JSON cannot store NaN',
        },
      ]),
    );
    expect(loaded.export?.stats[skills]?.[43]).toBe(2);
    // An unrelated write, saved as JSON and read back, keeps the rest as it was.
    const written = edit(loaded.stored, 42, 1);
    const back = Effect.runSync(
      decodeProfile(JSON.parse(JSON.stringify(written))),
    );
    expect(back.stored).toEqual(written);
    expect(back.stored.edits).toEqual({
      'pet_array[0]': '[[1]]',
      'skill_tree_nodes_array[43]': 2,
      'skill_tree_nodes_array[42]': 1,
    });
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
