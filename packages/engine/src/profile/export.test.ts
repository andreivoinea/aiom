import { Effect } from 'effect';
import { describe, expect, it } from 'vitest';
import {
  excelSerialToIso,
  MAX_EXPORT_LENGTH,
  parseExport,
  type ParsedExport,
} from './export';

const exportText = (stats: unknown, top: object = {}): string =>
  JSON.stringify({ version: 'v2.2.20', time: 45658.5, stats, ...top });

const parse = (text: string): ParsedExport => Effect.runSync(parseExport(text));
const parseError = (text: string) =>
  Effect.runSync(Effect.flip(parseExport(text)));

// The 26 arrays of the v2.2.20 example export, with made-up values.
const allArrays = {
  regular_upgrades_array: [171, 16, 0],
  workshop_array: [1, 30],
  contracts_array: [15, 19],
  skill_tree_nodes_array: [1, 3, 0],
  relics_array: [218322, 100],
  gem_upgrades_array: [22, 17, 17, 14, 22, 14],
  challenge_upgrades_array: [3, 2, 1, 0],
  pet_array: [25, 20],
  pet_quest_array: [11, 10],
  pet_skin_set_a_array: [1, 0],
  pet_skin_set_b_array: [1, 0],
  stickers_array: [4, 7],
  drones_suit_owned_array: [1, 1, 0],
  drones_suit_level_array: [15, 11],
  fishing_notices_array: [40, 1],
  fishing_upgrades_array: [60, 50],
  fishing_enhance_array: [100, 25],
  fishing_legendary_tribute_levels_array: [3, 0],
  fishing_legendary_card_levels_array: [4, 2],
  fishing_regular_card_array: [4, 3],
  stars_star_level_array: [28, 0],
  stars_regular_upgrades_array: [20, 15],
  stars_super_star_upgrades_array: [10, 2],
  idols_array: [500, 150],
  item_uptime_array: [985706173.235482, -0.325167, 0],
  lootbug_and_elixir_uptime_array: [96824868.816431, -0.934709],
};

describe('parseExport', () => {
  it('decodes typed scalars, booleans and every array field', () => {
    const data = parse(
      exportText({
        ...allArrays,
        obelisk_level: 71,
        pickaxe_damage: 1.0566957307383522e41,
        is_drone_bear_equipped: true,
        vein_researched_array: 20,
      }),
    );
    const damage: number | undefined = data.stats.pickaxe_damage;
    const bear: boolean | undefined = data.stats.is_drone_bear_equipped;
    const pets: readonly number[] | undefined = data.stats.pet_array;
    expect(damage).toBe(1.0566957307383522e41);
    expect(bear).toBe(true);
    expect(pets).toEqual([25, 20]);
    expect(data.stats.vein_researched_array).toBe(20);
    expect(data.stats).toMatchObject(allArrays);
    expect(data.version).toBe('v2.2.20');
    expect(data.exportedAt).toBe('2025-01-01T12:00:00.000Z');
    expect(data.unknownKeys).toEqual([]);
  });

  it('matches keys case-insensitively and stores them lowercase', () => {
    const data = parse(
      JSON.stringify({
        Version: 'v2.2.20',
        TIME: 45658.5,
        Stats: {
          Pickaxe_damage: 5,
          Is_drone_chain_equipped: false,
          Fishing_enhance_array: [1, 2],
        },
      }),
    );
    expect(data.stats).toEqual({
      pickaxe_damage: 5,
      is_drone_chain_equipped: false,
      fishing_enhance_array: [1, 2],
    });
    expect(data.time).toBe(45658.5);
  });

  it('accepts exports that lack known keys (older game versions)', () => {
    expect(parse(exportText({})).stats).toEqual({});
  });

  it('lists unknown keys and keeps them only in the text', () => {
    const text = exportText(
      { pickaxe_damage: 1, Future_Stat: 7, future_list: [1, 'a'] },
      { platform: 'ios' },
    );
    const data = parse(text);
    expect(data.stats).toEqual({ pickaxe_damage: 1 });
    expect(data.unknownKeys).toEqual([
      'platform',
      'stats.future_stat',
      'stats.future_list',
    ]);
    expect(data.text).toBe(text);
  });

  it('ignores a leading BOM and surrounding whitespace', () => {
    const text = `\uFEFF \n${exportText({ pickaxe_damage: 1 })}\r\n\t `;
    expect(parse(text).stats).toEqual({ pickaxe_damage: 1 });
  });

  it('rejects text that is not JSON', () => {
    const error = parseError('{"version": "v2.2.20", "stats": {');
    expect(error._tag).toBe('ExportParseError');
    expect(error.message).toMatch(/not valid JSON/);
    expect(error.issues).toEqual([]);
  });

  it('rejects text too long to sync', () => {
    const text = exportText({ pad: 'x'.repeat(MAX_EXPORT_LENGTH) });
    expect(parseError(text).message).toMatch(/too long/);
    const fits = exportText({ pad: '' });
    const padded = exportText({
      pad: 'x'.repeat(MAX_EXPORT_LENGTH - fits.length),
    });
    expect(parse(padded).text).toHaveLength(MAX_EXPORT_LENGTH);
  });

  it('rejects a missing or non-object stats field', () => {
    expect(
      parseError(JSON.stringify({ version: 'v1', time: 1 })).issues,
    ).toEqual([{ path: 'stats', message: 'Missing key' }]);
    expect(parseError(exportText([1, 2])).issues).toEqual([
      { path: 'stats', message: 'Expected object, got [1,2]' },
    ]);
    expect(parseError('42').issues).toEqual([
      { path: '', message: 'Expected object, got 42' },
    ]);
  });

  it('rejects an unusable version', () => {
    expect(parseError(exportText({}, { version: 2 })).issues).toEqual([
      { path: 'version', message: 'Expected string, got 2' },
    ]);
  });

  it('lists each problem of the outer shape in the error message', () => {
    expect(parseError(exportText({}, { version: 2, time: 'x' })).message).toBe(
      'This is not a valid stats export:\n' +
        '- version: Expected string, got 2\n' +
        '- time: Expected number, got "x"',
    );
  });

  it('skips known keys with an unusable value and warns about each', () => {
    const data = parse(
      exportText({
        pickaxe_damage: 'lots',
        is_drone_void_equipped: 1,
        pet_array: [25, '20'],
        workshop_array: 3,
        vein_researched_array: [1, 2, 3],
        bomb_damage: 2,
      }),
    );
    expect(data.stats).toEqual({ bomb_damage: 2 });
    const expected = [
      { path: 'stats.pickaxe_damage', message: 'Expected number, got "lots"' },
      { path: 'stats.pet_array[1]', message: 'Expected number, got "20"' },
      { path: 'stats.workshop_array', message: 'Expected array, got 3' },
      {
        path: 'stats.is_drone_void_equipped',
        message: 'Expected boolean, got 1',
      },
      {
        path: 'stats.vein_researched_array',
        message: 'Expected number, got [1,2,3]',
      },
    ];
    expect(data.warnings).toHaveLength(expected.length);
    expect(data.warnings).toEqual(expect.arrayContaining(expected));
    expect(data.unknownKeys).toEqual([]);
  });

  it("skips values of the wrong kind and uses values outside the stat's range, with a warning", () => {
    const data = parse(
      exportText({
        obelisk_level: 71.5,
        statue_0_set1: 4,
        statue_1_set1: 3,
        statue_2_set1: 4.5,
      }),
    );
    expect(data.stats).toEqual({ statue_0_set1: 4, statue_1_set1: 3 });
    expect(data.warnings).toEqual([
      { path: 'stats.obelisk_level', message: 'Expected an integer, got 71.5' },
      {
        path: 'stats.statue_0_set1',
        message:
          'Expected at most 3, got 4; used as exported, newer game versions may allow it',
      },
      {
        path: 'stats.statue_2_set1',
        message: 'Expected at most 3, got 4.5; Expected an integer, got 4.5',
      },
    ]);
  });

  it('warns once per key, with the count of unusable values', () => {
    const upgrades = Array.from({ length: 93 }, (_, level) => ({ level }));
    const data = parse(
      exportText({ regular_upgrades_array: upgrades, player_level: 0.5 }),
    );
    expect(data.warnings).toEqual([
      {
        path: 'stats.regular_upgrades_array',
        message:
          '93 unusable values, first [0]: Expected number, got {"level":0}',
      },
      {
        path: 'stats.player_level',
        message: 'Expected at least 1, got 0.5; Expected an integer, got 0.5',
      },
    ]);
  });

  it('skips numbers JSON cannot hold (1e400) with a warning', () => {
    const data = parse(
      '{"version":"v2.2.20","time":45658.5,"stats":{"pickaxe_damage":1e400,"bomb_damage":2}}',
    );
    expect(data.stats).toEqual({ bomb_damage: 2 });
    expect(data.warnings).toEqual([
      {
        path: 'stats.pickaxe_damage',
        message: 'Expected a finite number, got Infinity',
      },
    ]);
  });

  it('shortens a long offending value in the message', () => {
    const error = parseError(exportText({}, { version: ['x'.repeat(2000)] }));
    const issue = error.issues[0];
    expect(issue?.path).toBe('version');
    expect(issue?.message).toMatch(/^Expected string, got \["x{50,}…$/);
    expect(issue?.message.length).toBe(120);
    expect(error.message.length).toBeLessThan(200);
  });

  it('skips stats keys that collide after lowercasing', () => {
    const data = parse(
      exportText({ bomb_damage: 1, Bomb_Damage: 2, pickaxe_damage: 3 }),
    );
    expect(data.stats).toEqual({ pickaxe_damage: 3 });
    expect(data.warnings).toEqual([
      {
        path: 'stats.bomb_damage',
        message: 'Key appears twice (keys are not case-sensitive)',
      },
    ]);
  });

  it('rejects top-level keys that collide after lowercasing', () => {
    expect(parseError(exportText({}, { Time: 1 })).issues).toEqual([
      {
        path: 'time',
        message: 'Key appears twice (keys are not case-sensitive)',
      },
    ]);
  });

  it('rejects a time outside years 1899-9999', () => {
    for (const time of [-1, 2958466]) {
      expect(parseError(exportText({}, { time })).issues[0]?.path).toBe('time');
    }
  });

  it('bounds time by its rounded millisecond', () => {
    const lastMs = 2958465 + 86_399_999 / 86_400_000;
    expect(excelSerialToIso(parse(exportText({}, { time: lastMs })).time)).toBe(
      '9999-12-31T23:59:59.999Z',
    );
    // Rounds up to 10000-01-01T00:00:00.000Z.
    expect(
      parseError(exportText({}, { time: 2958465.999999999 })).issues,
    ).toEqual([
      {
        path: 'time',
        message:
          'Expected a date from 1899-12-30 to 9999-12-31 as days since 1899-12-30, got 2958465.999999999',
      },
    ]);
  });
});

describe('excelSerialToIso', () => {
  it('counts days from 1899-12-30', () => {
    expect(excelSerialToIso(0)).toBe('1899-12-30T00:00:00.000Z');
    expect(excelSerialToIso(25569)).toBe('1970-01-01T00:00:00.000Z');
    expect(excelSerialToIso(45658.5)).toBe('2025-01-01T12:00:00.000Z');
  });

  it('decodes the time of the wiki example export (v2.2.20)', () => {
    expect(excelSerialToIso(46276.74548032407)).toBe(
      '2026-09-11T17:53:29.500Z',
    );
  });
});
