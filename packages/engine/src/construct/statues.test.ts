import { type Statue, statues } from '@aiom/data';
import { describe, expect, it } from 'vitest';
import { effectAt, statTotal } from '../core/stat';
import { statueState, statuesOwned } from './statues';

describe('statues owned (Prestige rev 29989)', () => {
  it('counts gilded statues as 2 and platinized ones as 3', () => {
    expect(statuesOwned(['normal', 'gilded', 'platinized'])).toBe(6);
    expect(statuesOwned(Array<'gilded'>(9).fill('gilded'))).toBe(18);
    expect(statuesOwned([])).toBe(0);
  });
});

describe('statue state from the export', () => {
  it('reads 0–3 (Guides/Working With ExportStats/World1Statues rev 26314)', () => {
    expect([0, 1, 2, 3].map(statueState)).toEqual([
      undefined,
      'normal',
      'gilded',
      'platinized',
    ]);
  });

  it('rejects other values', () => {
    expect(() => statueState(4)).toThrow(RangeError);
    expect(() => statueState(1.5)).toThrow(RangeError);
  });
});

describe('World 4 damage statues', () => {
  // Normal-state "per W4 Statue" lines of Comfort and Rodentia with one World 4 statue built.
  const all: readonly Statue[] = statues;
  const sources = all
    .filter(
      (s) => s.name === 'Statue of Comfort' || s.name === 'Statue of Rodentia',
    )
    .flatMap((s) => s.bonuses.normal)
    .flatMap((b) => ('effect' in b && b.per === 'W4 Statue' ? [b.effect] : []))
    .flatMap((e) => effectAt(e, 1) ?? []);

  it('gives Comfort its own factor (User:Painezor/sandbox rev 24515)', () => {
    // Pickaxe Damage: 100 × (1 + 0.5) × (1 + 0.6); Bomb Damage: 100 × (1 + 0.5).
    expect(statTotal('Pickaxe Damage', 100, sources)).toBeCloseTo(240, 9);
    expect(statTotal('Bomb Damage', 100, sources)).toBeCloseTo(150, 9);
  });
});
