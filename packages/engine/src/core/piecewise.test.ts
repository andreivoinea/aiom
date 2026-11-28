import { describe, expect, it } from 'vitest';
import { parsePiecewise, piecewiseAt } from './piecewise';

const at = (text: string, index: number): number | undefined =>
  piecewiseAt(parsePiecewise(text), index);

describe('piecewise encoding', () => {
  it('resolves linear segments', () => {
    // User:Painezor/Cards/data rev 29771, Ore gild_gems; Cards/Card Costs/Ores rev 30893 lists
    // 50, 60, 70, 80, 90 gems for Tin, Copper, Mithril, Adamant, Runite.
    const oreGems = '24:50:10,44:1500,56:125000,66:1250000,67:';
    expect([0, 1, 2, 3, 4].map((i) => at(oreGems, i))).toEqual([
      50, 60, 70, 80, 90,
    ]);
  });

  it('extends the last segment past its index', () => {
    // User:Painezor/Cards/data rev 29771, Fish gild_gems / gild_pp; Cards/Card Costs/Fish
    // rev 30902: Guppy 1k gems 1b PP, Bass 1.25k / 1.25b, Catfish 1.5k gems.
    expect([0, 1, 2].map((i) => at('0:1000:250', i))).toEqual([
      1000, 1250, 1500,
    ]);
    expect(at('0:1e9:2.5e8', 1)).toBe(1.25e9);
  });

  it('resolves geometric segments with their offset', () => {
    // User:Painezor/Cards/data rev 29771, Fish drop_odds / poly_drop_odds; Cards rev 32773 shows
    // them floored: Guppy (0) 1 in 1,500, Wreckshell Pilferer (23) 1 in 13,431, Stonescale Carp
    // (24) 1 in 1,477,459 / 14,774,599, Sturgem (25) 1 in 1,625,205.
    const normal = '23:1500:1.1:0,24:150000:1.1:24';
    const poly = '23:15000:1.1:0,24:1500000:1.1:24';
    const floored = (text: string, i: number): number =>
      Math.floor(at(text, i) ?? NaN);
    expect([0, 23, 24, 25].map((i) => floored(normal, i))).toEqual([
      1500, 13431, 1477459, 1625205,
    ]);
    expect(floored(poly, 24)).toBe(14774599);
  });

  it('resolves constant and empty segments', () => {
    // User:Painezor/Cards/data rev 29771, Ore gild_pp. An empty value means no value.
    const orePp = '24:250000,44:2500000000000,45:';
    expect(at(orePp, 0)).toBe(250000);
    expect(at(orePp, 24)).toBe(250000);
    expect(at(orePp, 25)).toBe(2.5e12);
    expect(at(orePp, 45)).toBeUndefined();
    expect(at(orePp, 90)).toBeUndefined();
  });

  it('treats a bare value as one constant', () => {
    // User:Painezor/Cards/data rev 29771, Bomb gild_pp.
    expect(at('250000', 0)).toBe(250000);
    expect(at('250000', 40)).toBe(250000);
  });

  it.each(['', 'abc', '5:1,3:2', '5:1,5:2', '-1:5', 'x:5', '1:x', '1:2:3:4:5'])(
    'rejects %j',
    (text) => {
      expect(() => parsePiecewise(text)).toThrow();
    },
  );

  it('rejects negative or fractional indices', () => {
    const piecewise = parsePiecewise('0:1000:250');
    expect(() => piecewiseAt(piecewise, -1)).toThrow(RangeError);
    expect(() => piecewiseAt(piecewise, 1.5)).toThrow(RangeError);
  });
});
