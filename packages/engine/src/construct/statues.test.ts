import { describe, expect, it } from 'vitest';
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
