import { veins } from '@aiom/data';
import { describe, expect, it } from 'vitest';
import { veinChancePerOre, veinsPerScreen } from './veins';

describe('veins per screen', () => {
  it('reproduces the Veins examples', () => {
    // Veins rev 31648: 100x in Atomic (rarity 40) → 2.5 veins per screen, 5 with the 2x research;
    // 5 veins over 10 ores → 0.5 per ore, over 12 ores → 0.417.
    const atomic = veins.find((v) => v.id === 'atomic_vein');
    expect(atomic?.spawnRarity).toBe(40);
    expect(veinsPerScreen(100, 40)).toBe(2.5);
    expect(veinsPerScreen(100, 40, true)).toBe(5);
    expect(veinChancePerOre(5, 10)).toBe(0.5);
    expect(veinChancePerOre(5, 12)).toBeCloseTo(0.417, 3);
  });

  it('rejects a rarity of 0 and an empty screen', () => {
    expect(() => veinsPerScreen(100, 0)).toThrow(RangeError);
    expect(() => veinChancePerOre(5, 0)).toThrow(RangeError);
  });

  it('caps the chance per ore at 100% and rejects a negative average', () => {
    // The Veins example's 100x in Stone (rarity 15) with the 2x research: 13.33 veins per screen
    // over 10 ores would be 133% per ore; every ore becomes a vein at most.
    const perScreen = veinsPerScreen(100, 15, true);
    expect(perScreen).toBeCloseTo(13.33, 2);
    expect(veinChancePerOre(perScreen, 10)).toBe(1);
    expect(veinChancePerOre(10, 10)).toBe(1);
    expect(veinChancePerOre(9, 10)).toBe(0.9);
    expect(() => veinChancePerOre(-1, 10)).toThrow(RangeError);
  });
});
