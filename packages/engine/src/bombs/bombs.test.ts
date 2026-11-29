import { bombMultiplierCap, bombs } from '@aiom/data';
import { describe, expect, it } from 'vitest';
import {
  bombDamageMultiplier,
  founderSupplyCherryCharges,
  giftCherryCharges,
} from './bombs';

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
});

describe('cherry charges', () => {
  it('follows the Store gift formula', () => {
    // Store rev 31921: (Obelisk Level − 36) / 6 × roll + round(Bomb Cap / 100).
    expect(giftCherryCharges(36, 5, 1000)).toBe(10);
    expect(giftCherryCharges(42, 3, 150)).toBe(3 + 2);
  });

  it('follows the Founder supply drop formula with its minimum of 50', () => {
    // Founder rev 32612: Worlds Unlocked × Obelisk Level × 5, at least 50.
    expect(founderSupplyCherryCharges(1, 5)).toBe(50);
    expect(founderSupplyCherryCharges(4, 50)).toBe(1000);
  });
});
