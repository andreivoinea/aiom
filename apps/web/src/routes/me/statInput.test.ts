import { describe, expect, it } from 'vitest';
import {
  formatStat,
  inputText,
  matchesQuery,
  parseStatInput,
  rangeHint,
} from './statInput';

const number = { kind: 'number' } as const;
const boolean = { kind: 'boolean' } as const;

describe('parseStatInput', () => {
  it.each([
    ['1500', 1500],
    [' 1.5k ', 1500],
    ['2.5e3', 2500],
    ['-3', -3],
  ])('reads %j as a number', (raw, value) => {
    expect(parseStatInput(number, raw)).toEqual({ kind: 'set', value });
  });

  it.each(['', '   '])('clears on empty input %j', (raw) => {
    expect(parseStatInput(number, raw)).toEqual({ kind: 'clear' });
    expect(parseStatInput(boolean, raw)).toEqual({ kind: 'clear' });
  });

  it.each(['abc', '1,500', '1.5zz', '1e999'])(
    'reports %j as not a number',
    (raw) => {
      expect(parseStatInput(number, raw).kind).toBe('error');
    },
  );

  it('reads booleans from the select values', () => {
    expect(parseStatInput(boolean, 'true')).toEqual({
      kind: 'set',
      value: true,
    });
    expect(parseStatInput(boolean, 'false')).toEqual({
      kind: 'set',
      value: false,
    });
    expect(parseStatInput(boolean, 'yes').kind).toBe('error');
  });

  it('reads back what an input shows', () => {
    for (const value of [1e21, 0.1 + 0.2, 7]) {
      expect(parseStatInput(number, inputText(value))).toEqual({
        kind: 'set',
        value,
      });
    }
  });
});

describe('rangeHint', () => {
  it.each([
    [{ kind: 'integer', min: 0, max: 3 }, 'whole number, 0 to 3'],
    [{ kind: 'integer', min: 1 }, 'whole number, at least 1'],
    [{ kind: 'number', max: 100 }, 'at most 100'],
    [{ kind: 'number' }, ''],
  ] as const)('%j → %j', (definition, hint) => {
    expect(rangeHint(definition)).toBe(hint);
  });
});

describe('formatStat', () => {
  it('shows booleans as yes/no and numbers in game notation', () => {
    expect(formatStat(true)).toBe('Yes');
    expect(formatStat(false)).toBe('No');
    expect(formatStat(1500)).toBe('1.5k');
    expect(formatStat(12)).toBe('12');
  });
});

describe('matchesQuery', () => {
  const stat = { id: 'pickaxe_crit_chance', label: 'Pickaxe Crit Chance' };

  it.each(['', 'crit', 'PICKAXE chance', 'crit_chance', '  crit  '])(
    'matches %j',
    (query) => {
      expect(matchesQuery(stat, query)).toBe(true);
    },
  );

  it.each(['bomb', 'crit damage'])('does not match %j', (query) => {
    expect(matchesQuery(stat, query)).toBe(false);
  });
});
