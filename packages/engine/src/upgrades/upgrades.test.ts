import { describe, expect, it } from 'vitest';
import { upgradePickaxeBaseDamage, worldUpgradeCost } from './upgrades';

describe('upgradePickaxeBaseDamage', () => {
  it('is (level + 1)(level + 2) / 2', () => {
    // Upgrades rev 30772 "Damage Calculation"; Upgrade Pickaxe goes up to level 171.
    expect(upgradePickaxeBaseDamage(0)).toBe(1);
    expect(upgradePickaxeBaseDamage(1)).toBe(3);
    expect(upgradePickaxeBaseDamage(171)).toBe(14_878);
    expect(() => upgradePickaxeBaseDamage(-1)).toThrow(RangeError);
  });
});

describe('worldUpgradeCost', () => {
  it('is linear up to level 10 and ×1.3 per level after', () => {
    // Upgrades rev 30772 "Upgrade Cost": Base × N for N ≤ 10, Base × 1.3^(N − 10) × N after.
    expect(worldUpgradeCost(100, 1)).toBe(100);
    expect(worldUpgradeCost(100, 10)).toBe(1000);
    expect(worldUpgradeCost(100, 11)).toBeCloseTo(100 * 1.3 * 11, 9);
    expect(worldUpgradeCost(100, 12)).toBeCloseTo(100 * 1.69 * 12, 9);
    expect(() => worldUpgradeCost(100, 0)).toThrow(RangeError);
  });

  it('rejects a negative or non-finite base cost', () => {
    expect(() => worldUpgradeCost(-100, 5)).toThrow(RangeError);
    expect(() => worldUpgradeCost(NaN, 5)).toThrow(RangeError);
    expect(() => worldUpgradeCost(Infinity, 5)).toThrow(RangeError);
  });
});
