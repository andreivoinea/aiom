import { describe, expect, it } from 'vitest';
import { expectedBarsPerCraft, expectedCraftMultiplier } from './craft';

// Craft rev 29052 "Craft Chance": E = (1 + p2)(1 + 2p3)(1 + 4p5)(1 + 9p10)(1 + 19p20)(1 + 99p100);
// bars per craft = E × 1/(1 − pf) × Bar Card multiplier; a chance above 100% adds nothing more.
describe('expectedCraftMultiplier', () => {
  it('is 1 with no chances and 1 + p for a lone double chance', () => {
    expect(expectedCraftMultiplier({})).toBe(1);
    expect(expectedCraftMultiplier({ double: 50 })).toBe(1.5);
  });

  it('multiplies the independent rolls', () => {
    expect(expectedCraftMultiplier({ double: 100, triple: 50, x100: 1 })).toBe(
      2 * 2 * 1.99,
    );
    expect(
      expectedCraftMultiplier({
        double: 100,
        triple: 100,
        x5: 100,
        x10: 100,
        x20: 100,
        x100: 100,
      }),
    ).toBe(2 * 3 * 5 * 10 * 20 * 100);
  });

  it('caps each chance at 100% and rejects negative chances', () => {
    expect(expectedCraftMultiplier({ x10: 250 })).toBe(10);
    expect(() => expectedCraftMultiplier({ x5: -1 })).toThrow(RangeError);
  });
});

describe('expectedBarsPerCraft', () => {
  it('chains free crafts as 1/(1 − pf) and applies the bar card', () => {
    expect(expectedBarsPerCraft({ double: 100 }, 0)).toBe(2);
    expect(expectedBarsPerCraft({ double: 100 }, 50)).toBe(4);
    expect(expectedBarsPerCraft({}, 75, 1.5)).toBe(6);
  });

  it('rejects a free craft chance of 100% or more', () => {
    expect(() => expectedBarsPerCraft({}, 100)).toThrow(RangeError);
  });

  it('rejects a negative or non-finite bar card multiplier', () => {
    expect(() => expectedBarsPerCraft({}, 0, -1)).toThrow(RangeError);
    expect(() => expectedBarsPerCraft({}, 0, NaN)).toThrow(RangeError);
  });
});
