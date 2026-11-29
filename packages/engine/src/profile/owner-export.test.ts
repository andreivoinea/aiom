import { statDefinitions } from '@aiom/data';
import { Effect } from 'effect';
import { describe, expect, it } from 'vitest';
import { parseExport } from './export';
import ownerExport from './fixtures/owner-v2.2.52.json' with { type: 'json' };
import {
  applyImport,
  effectiveStats,
  emptyProfile,
  loadProfile,
} from './profile';

// The owner's real export (game v2.2.52), unchanged; the owner approved it as a fixture.
const parsed = Effect.runSync(parseExport(JSON.stringify(ownerExport)));
const now = new Date('2026-11-29T12:00:00.000Z');

describe("the owner's v2.2.52 export", () => {
  it('parses with every key known and no warnings', () => {
    expect(parsed.version).toBe('v2.2.52');
    expect(parsed.time).toBe(46355.00439236111);
    expect(parsed.exportedAt).toBe('2026-11-29T00:06:19.500Z');
    expect(Object.keys(parsed.stats)).toHaveLength(283);
    expect(parsed.unknownKeys).toEqual([]);
    expect(parsed.warnings).toEqual([]);
  });

  it('keeps values and array lengths as exported', () => {
    expect(parsed.stats).toMatchObject({
      obelisk_level: 50,
      pickaxe_damage: 4.6931013009072246e20,
      statue_3_set2: 1,
      is_drone_basic_equipped: false,
      is_drone_elixir_equipped: true,
    });
    // One more node than the v2.2.20 example (69).
    expect(parsed.stats.skill_tree_nodes_array).toHaveLength(70);
  });

  it('imports and loads without issues; every export stat comes from it', () => {
    const loaded = loadProfile(applyImport(emptyProfile(now), parsed, now));
    expect(loaded.issues).toEqual([]);
    expect(loaded.export).toEqual(parsed);
    const stats = effectiveStats(loaded);
    const fromExport = statDefinitions.filter(
      (d) => stats[d.id]?.source === 'export',
    );
    expect(fromExport).toHaveLength(257);
    expect(fromExport.every((d) => d.source === 'export')).toBe(true);
  });
});
