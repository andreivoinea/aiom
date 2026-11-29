import { describe, expect, it } from 'vitest';
import { formatNumber, parseNumber } from './notation';

describe('parseNumber', () => {
  it('parses every abbreviation of the game', () => {
    // Options/Notation rev 22722: abbreviation table, 1k = 1e3 … 1nvdc = 1e60.
    const table = [
      ['k', '1e3'],
      ['m', '1e6'],
      ['b', '1e9'],
      ['t', '1e12'],
      ['q', '1e15'],
      ['qi', '1e18'],
      ['sx', '1e21'],
      ['sp', '1e24'],
      ['oc', '1e27'],
      ['no', '1e30'],
      ['dc', '1e33'],
      ['udc', '1e36'],
      ['ddc', '1e39'],
      ['tdc', '1e42'],
      ['qadc', '1e45'],
      ['qidc', '1e48'],
      ['sxdc', '1e51'],
      ['spdc', '1e54'],
      ['ocdc', '1e57'],
      ['nvdc', '1e60'],
    ] as const;
    for (const [abbreviation, scientific] of table) {
      expect(parseNumber(`1${abbreviation}`)).toBe(Number(scientific));
    }
  });

  it('parses wiki cost overrides to the nearest double', () => {
    // Obelisk rev 32644: overrideLevel=2=28,61=64.2oc and 61=2.026dc.
    expect(parseNumber('64.2oc')).toBe(6.42e28);
    expect(parseNumber('2.026dc')).toBe(2.026e33);
    // Drones/Costs rev 32835: Generator overrideLevel 26=16.9k.
    expect(parseNumber('16.9k')).toBe(16900);
  });

  it('accepts plain, scientific, signed, spaced and upper-case input', () => {
    expect(parseNumber('1500')).toBe(1500);
    expect(parseNumber('2.5e6')).toBe(2_500_000);
    expect(parseNumber('-1.5K')).toBe(-1500);
    expect(parseNumber(' 25 m ')).toBe(25_000_000);
    expect(parseNumber('.5k')).toBe(500);
  });

  it('rejects anything else', () => {
    for (const text of [
      '',
      'k',
      'abc',
      '1.5xyz',
      '1e3k',
      '1,500',
      '1e',
      '1 2',
    ]) {
      expect(parseNumber(text)).toBeUndefined();
    }
  });

  it('rejects values that overflow to Infinity', () => {
    for (const text of [
      '1e309',
      '1e400',
      '-1e400',
      '9'.repeat(400),
      `${'9'.repeat(300)}nvdc`,
    ]) {
      expect(parseNumber(text)).toBeUndefined();
    }
  });
});

describe('formatNumber', () => {
  it('matches the wiki calculators', () => {
    // Calculator:DronePoints rev 26405: 12475 gold is shown as 12.5k.
    expect(formatNumber(12475)).toBe('12.5k');
    // Calculator:LevelExp rev 26406: 17253744442 exp is shown as 17.3b.
    expect(formatNumber(17253744442)).toBe('17.3b');
    // Calculator:PrestigePoints rev 26408: 17053 PP is shown as 17.1k.
    expect(formatNumber(17053)).toBe('17.1k');
  });

  it('rolls over to the next suffix when rounding reaches 1000', () => {
    expect(formatNumber(999.4)).toBe('999');
    expect(formatNumber(999.6)).toBe('1k');
    expect(formatNumber(999_960)).toBe('1m');
  });

  it('covers the suffix range and falls back to scientific past nvdc', () => {
    expect(formatNumber(1e60)).toBe('1nvdc');
    expect(formatNumber(1.5e63)).toBe('1.5e63');
  });

  it('formats scientific notation and custom precision', () => {
    expect(formatNumber(1234, 'scientific')).toBe('1.23e3');
    expect(formatNumber(2.026e33, 'suffix', 4)).toBe('2.026dc');
    expect(formatNumber(12.345)).toBe('12.3');
  });

  it('handles zero, negatives and non-finite values', () => {
    expect(formatNumber(0)).toBe('0');
    expect(formatNumber(-12475)).toBe('-12.5k');
    expect(formatNumber(Infinity)).toBe('Infinity');
  });

  it('rejects a digits count that is not an integer from 1 to 100', () => {
    for (const digits of [0, -1, NaN, 2.5, 101]) {
      expect(() => formatNumber(1500, 'suffix', digits)).toThrow(
        /digits must be an integer/,
      );
    }
    expect(formatNumber(1500, 'suffix', 1)).toBe('2k');
    expect(formatNumber(1 / 3, 'suffix', 100)).toBe(String(1 / 3));
  });

  it('round-trips through parseNumber', () => {
    expect(parseNumber(formatNumber(6.42e28))).toBe(6.42e28);
  });

  it('stays parseable when rounding would overflow the double range', () => {
    expect(formatNumber(1.79e308)).toBe('1.79e308');
    expect(formatNumber(Number.MAX_VALUE)).toBe('1.7976931348623157e308');
    expect(parseNumber(formatNumber(Number.MAX_VALUE))).toBe(Number.MAX_VALUE);
    expect(parseNumber(formatNumber(-Number.MAX_VALUE, 'scientific'))).toBe(
      -Number.MAX_VALUE,
    );
  });
});
