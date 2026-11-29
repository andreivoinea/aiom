import { describe, expect, it } from 'vitest';
import { exportArrayLengths } from './export-stats';
import {
  exportStatDefinitions,
  manualStatDefinitions,
  statDefinitions,
} from './definitions';

describe('stat registry', () => {
  it('has unique lowercase snake_case ids', () => {
    const ids = statDefinitions.map((d) => d.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const id of ids) expect(id).toMatch(/^[a-z0-9]+(_[a-z0-9]+)*$/);
  });

  it('covers the 283 keys of the v2.2.20 example export', () => {
    // 257 scalars + 26 arrays (wiki: Guides/Working With ExportStats/example.json).
    expect(exportStatDefinitions).toHaveLength(257);
    expect(Object.keys(exportArrayLengths)).toHaveLength(26);
  });

  it('types representative keys of the v2.2.20 example export', () => {
    // Written out by hand from the wiki example, so a misspelled or retyped key fails here.
    const expected = {
      pickaxe_damage: 'number',
      obelisk_armor_reduction: 'number',
      game_speed_multi: 'number',
      pizzas_eaten: 'integer',
      world_4_quest_progress: 'integer',
      artifact_tier4_cap_increase: 'integer',
      minotaur_fuel_grade: 'integer',
      statue_0_set1: 'integer',
      vein_researched_array: 'integer',
      is_drone_chain_equipped: 'boolean',
      is_drone_minotaur_equipped_and_fueled: 'boolean',
    };
    const kindById = new Map(exportStatDefinitions.map((d) => [d.id, d.kind]));
    const actual = Object.fromEntries(
      Object.keys(expected).map((id) => [id, kindById.get(id)]),
    );
    expect(actual).toEqual(expected);
    expect(exportArrayLengths).toMatchObject({
      regular_upgrades_array: 93,
      challenge_upgrades_array: 52,
      pet_array: 16,
      fishing_enhance_array: 15,
      item_uptime_array: 29,
    });
  });

  it('links export stats to their key and manual stats to none', () => {
    for (const d of exportStatDefinitions) {
      expect(d).toMatchObject({ source: 'export', exportKey: d.id });
    }
    for (const d of manualStatDefinitions) {
      expect(d.source).toBe('manual');
      expect(d.exportKey).toBeUndefined();
    }
  });

  it('has consistent bounds', () => {
    for (const d of statDefinitions) {
      if (d.kind === 'boolean')
        expect([d.min, d.max]).toEqual([undefined, undefined]);
      if (d.min !== undefined && d.max !== undefined) {
        expect(d.min).toBeLessThanOrEqual(d.max);
      }
    }
  });
});
