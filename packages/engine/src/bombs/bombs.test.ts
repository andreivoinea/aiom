import { bombMultiplierCap, bombs } from '@aiom/data';
import { describe, expect, it } from 'vitest';
import { bombDamageMultiplier, giftCherryCharges } from './bombs';

const bomb = (id: string) => {
  const found = bombs.find((b) => b.id === id);
  if (found === undefined) throw new Error(`no bomb ${id}`);
  return found;
};

describe('bombDamageMultiplier', () => {
  it('adds the per-gem and per-fired bonuses', () => {
    // Bombs rev 32863: Gem Bomb +0.04x per gem owned; User:Painezor/Bombs/Data rev 29636:
    // Infinity Bomb +0.010x per Infinity Bomb fired, both on a base multiplier of 1.
    expect(bombDamageMultiplier(bomb('gem_bomb'), 0, bombMultiplierCap)).toBe(
      1,
    );
    expect(bombDamageMultiplier(bomb('gem_bomb'), 100, bombMultiplierCap)).toBe(
      5,
    );
    expect(
      bombDamageMultiplier(bomb('infinity_bomb'), 1000, bombMultiplierCap),
    ).toBe(11);
    expect(bombDamageMultiplier(bomb('megabomb'), 50, bombMultiplierCap)).toBe(
      25,
    );
  });

  it('caps at 99999x', () => {
    // Bombs rev 32863: "All Bombs multipliers are capped at 99999x".
    expect(
      bombDamageMultiplier(bomb('gem_bomb'), 10_000_000, bombMultiplierCap),
    ).toBe(99999);
    expect(() =>
      bombDamageMultiplier(bomb('gem_bomb'), -1, bombMultiplierCap),
    ).toThrow(RangeError);
  });

  it('rejects a negative or non-finite cap', () => {
    expect(() => bombDamageMultiplier(bomb('gem_bomb'), 0, -1)).toThrow(
      RangeError,
    );
    expect(() => bombDamageMultiplier(bomb('gem_bomb'), 0, NaN)).toThrow(
      RangeError,
    );
  });
});

describe('cherry charges', () => {
  it('follows the Store gift formula', () => {
    // Store rev 31921: (Obelisk Level − 36) / 6 × roll + round(Bomb Cap / 100).
    expect(giftCherryCharges(36, 5, 1000)).toBe(10);
    expect(giftCherryCharges(42, 3, 150)).toBe(3 + 2);
  });

  it('rejects a bad Obelisk level, roll or Bomb Cap', () => {
    expect(() => giftCherryCharges(NaN, 1, 100)).toThrow(RangeError);
    expect(() => giftCherryCharges(36.5, 1, 100)).toThrow(RangeError);
    expect(() => giftCherryCharges(42, Infinity, 100)).toThrow(RangeError);
    expect(() => giftCherryCharges(42, 1, -100)).toThrow(RangeError);
  });

  it('rejects an Obelisk level below 36, where the formula would go negative', () => {
    expect(() => giftCherryCharges(35, 5, 1000)).toThrow(RangeError);
    expect(() => giftCherryCharges(0, 5, 1000)).toThrow(RangeError);
  });
});
