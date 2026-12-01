import { Effect } from 'effect';
import { describe, expect, it } from 'vitest';
import { parseExport } from './export';
import ownerExport from './fixtures/owner-v2.2.52.json' with { type: 'json' };
import {
  applyImport,
  emptyProfile,
  loadProfile,
  type Profile,
  setEdit,
} from './profile';
import { arrayViews } from './views';

const parsed = Effect.runSync(parseExport(JSON.stringify(ownerExport)));
const now = new Date('2026-11-29T12:00:00.000Z');
const imported = applyImport(emptyProfile(now), parsed, now);

describe('arrayViews', () => {
  it('has no views without an export', () => {
    expect(arrayViews(loadProfile(emptyProfile(now)))).toEqual([]);
  });

  it('groups the skill tree by Obelisk Level band, in tree order', () => {
    const [tree, pets] = arrayViews(loadProfile(imported));
    expect(tree?.groups.map((group) => group.label)).toEqual([
      'Obelisk 1+',
      'Obelisk 10+',
      'Obelisk 20+',
      'Obelisk 30+',
      'Obelisk 40+',
      'Obelisk 50+',
      'Obelisk 60+',
      'Obelisk 70+',
    ]);
    expect(tree?.groups.flatMap((group) => group.entries)).toHaveLength(70);
    // Skill-Tree: Lucky Strikes (row 1) opens the tree; Fishing With Friends needs Obelisk 37.
    expect(tree?.groups[0]?.entries[0]).toEqual({
      key: 'skill_tree_nodes_array',
      index: 0,
      id: 'lucky_strikes',
      name: 'Lucky Strikes',
      value: 1,
      cap: 1,
      max: 1,
    });
    expect(
      tree?.groups[3]?.entries.find((entry) => entry.index === 42),
    ).toMatchObject({ name: 'Fishing With Friends', value: 3, cap: 3 });
    expect(pets?.groups).toHaveLength(1);
    expect(pets?.groups[0]?.entries).toHaveLength(16);
    expect(pets?.groups[0]?.entries[0]).toMatchObject({
      id: 'crab',
      name: 'Crab',
      value: 16,
      cap: 25,
    });
  });

  it('shows the edited level and the export level it replaces', () => {
    const profile = Effect.runSync(setEdit(imported, 'pet_array', 0, 20, now));
    const [, pets] = arrayViews(loadProfile(profile));
    expect(pets?.groups[0]?.entries[0]).toMatchObject({
      value: 20,
      editedFrom: 16,
    });
  });

  it('bounds an entry by its export level when that is above the cap (D23)', () => {
    // Crab's cap is 25; the game can be ahead of our data.
    const crab30 = applyImport(
      emptyProfile(now),
      Effect.runSync(
        parseExport(
          JSON.stringify({
            version: 'v2.2.20',
            time: 46000,
            stats: { pet_array: [30] },
          }),
        ),
      ),
      now,
    );
    const crab = (profile: Profile) =>
      arrayViews(loadProfile(profile))[0]?.groups[0]?.entries[0];
    expect(crab(crab30)).toMatchObject({ value: 30, cap: 25, max: 30 });
    const lowered = Effect.runSync(setEdit(crab30, 'pet_array', 0, 29, now));
    expect(crab(lowered)).toMatchObject({ value: 29, max: 30, editedFrom: 30 });
  });
});
