import {
  obeliskBaseArmorTable as armorTable,
  obeliskBaseHealthTable as healthTable,
} from '@aiom/data';
import { Schema } from 'effect';
import { describe, expect, it } from 'vitest';
import { CostSpec, costAt } from '../core/cost';
import { formatNumber } from '../core/notation';
import { obeliskBaseArmor, obeliskBaseHealth } from './base-stats';

const armorSpec = Schema.decodeUnknownSync(CostSpec)(armorTable);
const healthSpec = Schema.decodeUnknownSync(CostSpec)(healthTable);
const row = (spec: CostSpec, level: number) => costAt(spec, level)[0]?.amount;

describe('Obelisk base armor and health (Obelisk rev 32644)', () => {
  it('reproduces the stated values', () => {
    expect(obeliskBaseArmor(1)).toBe(5);
    expect(obeliskBaseArmor(2)).toBe(28);
    expect(formatNumber(obeliskBaseArmor(61))).toBe('64.2oc');
    expect(formatNumber(obeliskBaseHealth(61), 'suffix', 4)).toBe('2.026dc');
    // Both factors apply at OB61: ×26.6 armor, ×84 health.
    expect(obeliskBaseArmor(61) / obeliskBaseArmor(60)).toBeCloseTo(26.6, 9);
    expect(obeliskBaseHealth(61) / obeliskBaseHealth(60)).toBeCloseTo(84, 9);
  });

  it('rounds, as the article formula does', () => {
    // 28 × 2.8² = 219.52: the article formula rounds (the wiki's CostTable floors to 219; the
    // data table rounds, overseer call in review round 1).
    expect(obeliskBaseArmor(4)).toBe(220);
    expect(row(armorSpec, 4)).toBe(220);
  });

  it('decodes the CostTables and renders their rows', () => {
    expect(row(armorSpec, 1)).toBe(5);
    expect(row(armorSpec, 2)).toBe(28);
    expect(row(armorSpec, 61)).toBe(6.42e28);
    expect(row(healthSpec, 4)).toBe(2_195_200);
    expect(row(healthSpec, 61)).toBe(2.026e33);
  });

  it('stays within the precision of its CostTable overrides', () => {
    // The tables restart from OB61 at 64.2oc / 2.026dc; the formulas are exact.
    const gap = (spec: CostSpec, formula: number, level: number) =>
      Math.abs((row(spec, level) ?? 0) - formula) / formula;
    for (let level = 2; level <= 75; level++) {
      expect(gap(armorSpec, obeliskBaseArmor(level), level)).toBeLessThan(5e-3);
      expect(gap(healthSpec, obeliskBaseHealth(level), level)).toBeLessThan(
        5e-4,
      );
    }
  });

  it('rejects a level that is not a positive integer', () => {
    expect(() => obeliskBaseArmor(0)).toThrow(RangeError);
    expect(() => obeliskBaseHealth(1.5)).toThrow(RangeError);
  });
});
