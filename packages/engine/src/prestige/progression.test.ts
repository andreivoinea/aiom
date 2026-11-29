import { describe, expect, it } from 'vitest';
import { formatNumber } from '../core/notation';
import {
  levelCap,
  prestigePoints,
  resourcePackPrestigePoints,
  totalExperience,
} from './progression';

describe('prestige points (Calculator:PrestigePoints rev 26408)', () => {
  it('reproduces the calculator default: level 100, multiplier 1 → 17.1k', () => {
    expect(prestigePoints(100, 1)).toBe(17_053);
    expect(formatNumber(prestigePoints(100, 1))).toBe('17.1k');
  });

  it('gives nothing below level 20', () => {
    expect(prestigePoints(19, 1000)).toBe(0);
    expect(prestigePoints(20, 1)).toBeGreaterThan(0);
  });

  it('floors before applying the multiplier and rounds after', () => {
    // floor(17053.4…) × 1.5 = 25579.5 → 25580.
    expect(prestigePoints(100, 1.5)).toBe(25_580);
  });

  it('adds 5% per level above 200 (Prestige rev 29989)', () => {
    expect(prestigePoints(210, 1)).toBe(Math.floor(12 * 1.084 ** 200 * 1.5));
    expect(prestigePoints(200, 1)).toBe(Math.floor(12 * 1.084 ** 190));
  });

  it('rejects a level below 1 or a negative multiplier', () => {
    expect(() => prestigePoints(0, 1)).toThrow(RangeError);
    expect(() => prestigePoints(100, -1)).toThrow(RangeError);
  });
});

describe('resource pack prestige points (Prestige rev 29989)', () => {
  it('gives 0.7× or 2.1× the highest level times the multiplier', () => {
    expect(resourcePackPrestigePoints('small', 100, 2)).toBeCloseTo(140, 9);
    expect(resourcePackPrestigePoints('large', 100, 2)).toBeCloseTo(420, 9);
  });
});

describe('experience (Calculator:LevelExp rev 26406)', () => {
  it('reproduces the calculator default: level 100 → 17.3b', () => {
    expect(totalExperience(100)).toBe(17_253_744_442);
    expect(formatNumber(totalExperience(100))).toBe('17.3b');
  });

  it('needs no experience for level 1', () => {
    expect(totalExperience(1)).toBe(0);
  });
});

describe('level cap (Prestige rev 29989 "Level Cap")', () => {
  it('reproduces table rows', () => {
    expect(levelCap(0)).toBe(30);
    expect(levelCap(20)).toBe(130);
    expect(levelCap(75)).toBe(405);
  });

  it('rejects a negative Obelisk level', () => {
    expect(() => levelCap(-1)).toThrow(RangeError);
  });
});
