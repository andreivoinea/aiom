import {
  floorClearTiming,
  floorOreShareTable,
  floorPairs,
  worlds,
  zones,
} from '@aiom/data';
import { describe, expect, it } from 'vitest';
import {
  floorClearRequirement,
  floorOreShares,
  maxFloorsPerMinute,
  worldOfFloor,
} from './floors';

describe('floorClearRequirement', () => {
  it('reproduces the Floors examples', () => {
    // Floors rev 31647: floor 1 → 5, 42 → 210, 43 → 645, 72 → 1080, 73 → 2555, 101 → 3535,
    // 103 → 10815. (The page's floor 119 example says 12496; 119 × 105 is 12495.)
    const cases = [
      [1, 5],
      [42, 210],
      [43, 645],
      [72, 1080],
      [73, 2555],
      [101, 3535],
      [103, 10815],
    ] as const;
    for (const [floor, clears] of cases) {
      expect(floorClearRequirement(floor, zones, worlds)).toBe(clears);
    }
  });

  it('rejects floors outside every zone', () => {
    expect(worldOfFloor(132, zones)).toBe(4);
    expect(() => worldOfFloor(133, zones)).toThrow(RangeError);
    expect(() => worldOfFloor(0, zones)).toThrow(RangeError);
  });
});

describe('floorOreShares', () => {
  it('splits 80/20 on the first floor of a pair and 50/50 on the second', () => {
    // Floors rev 31647: 80%/20% on the initially occurring floor, 50%/50% on the following one.
    expect(floorOreShares(1, floorPairs, floorOreShareTable)).toEqual([
      { ore: 'tin', share: 80 },
      { ore: 'copper', share: 20 },
    ]);
    expect(floorOreShares(2, floorPairs, floorOreShareTable)).toEqual([
      { ore: 'tin', share: 50 },
      { ore: 'copper', share: 50 },
    ]);
    expect(floorOreShares(3, floorPairs, floorOreShareTable)[0]).toEqual({
      ore: 'copper',
      share: 80,
    });
  });
});

describe('maxFloorsPerMinute', () => {
  it('is 60 without bombs and 48 with them or for drones', () => {
    // Floors rev 31647: one check per second → 60/min; bombs add 0.25 s → 48/min; drones ≤ 48.
    expect(maxFloorsPerMinute(floorClearTiming)).toBe(60);
    expect(maxFloorsPerMinute(floorClearTiming, { bombs: true })).toBe(48);
    expect(maxFloorsPerMinute(floorClearTiming, { drone: true })).toBe(48);
  });
});
