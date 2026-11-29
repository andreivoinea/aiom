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
});
