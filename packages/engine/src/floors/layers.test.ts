import { floorLayers, veinLayers } from '@aiom/data';
import { describe, expect, it } from 'vitest';
import {
  chainedMultiplier,
  expectedLayeredMultiplier,
  layeredMultiplier,
} from './layers';

describe('layeredMultiplier', () => {
  it('multiplies the layers a floor rolled', () => {
    // Floors rev 31647: Golden 5x and Rainbow 50x make a Golden Rainbow Floor 250x.
    expect(layeredMultiplier(floorLayers, new Set(['golden', 'rainbow']))).toBe(
      250,
    );
    expect(
      layeredMultiplier(floorLayers, new Set(['rainbow', 'galactic']), {
        galactic: { chance: 0, multiplier: 12 },
      }),
    ).toBe(600);
    expect(layeredMultiplier(floorLayers, new Set())).toBe(1);
  });

  it('rejects a layer whose precursor did not roll', () => {
    expect(() => layeredMultiplier(floorLayers, new Set(['galactic']))).toThrow(
      RangeError,
    );
    expect(() => layeredMultiplier(veinLayers, new Set(['rainbow']))).toThrow(
      RangeError,
    );
  });
});

describe('expectedLayeredMultiplier', () => {
  it('averages independent and chained layers', () => {
    // Always golden and rainbow: 5 × 50. Half the floors golden: 1 + 0.5 × 4 = 3.
    expect(
      expectedLayeredMultiplier(floorLayers, {
        golden: { chance: 100 },
        rainbow: { chance: 100 },
      }),
    ).toBe(250);
    expect(
      expectedLayeredMultiplier(floorLayers, { golden: { chance: 50 } }),
    ).toBe(3);
    // Rainbow 10%, Galactic 50% of those: 1 + 0.1 × (50 × (1 + 0.5 × 9) − 1) = 28.4.
    expect(
      expectedLayeredMultiplier(floorLayers, {
        rainbow: { chance: 10 },
        galactic: { chance: 50 },
      }),
    ).toBeCloseTo(28.4, 12);
    // Veins: Gleaming 100% ×5 on top of no Golden.
    expect(
      expectedLayeredMultiplier(veinLayers, { gleaming: { chance: 100 } }),
    ).toBe(5);
  });

  it('rejects a layer whose prerequisite is missing from the list', () => {
    // Rainbow Vein needs Golden Vein: alone it cannot roll, which must not read as a 1x estimate.
    const rainbow = veinLayers.filter((l) => l.id === 'rainbow');
    expect(() =>
      expectedLayeredMultiplier(rainbow, { rainbow: { chance: 100 } }),
    ).toThrow(RangeError);
  });

  it('rejects a duplicate layer', () => {
    // Counted twice, Golden Vein at 100% would average 25x instead of 5x.
    const golden = veinLayers.filter((l) => l.id === 'golden');
    expect(() =>
      expectedLayeredMultiplier([...golden, ...golden], {
        golden: { chance: 100 },
      }),
    ).toThrow(RangeError);
  });

  it('rejects a requires cycle', () => {
    // No layer of a cycle is a root, so it would average 1x.
    const cycle = veinLayers
      .filter((l) => l.id === 'golden' || l.id === 'rainbow')
      .map((l) => ({
        ...l,
        requires: l.id === 'golden' ? 'rainbow' : 'golden',
      }));
    expect(() =>
      expectedLayeredMultiplier(cycle, {
        golden: { chance: 100 },
        rainbow: { chance: 100 },
      }),
    ).toThrow(RangeError);
    const self = veinLayers
      .filter((l) => l.id === 'golden')
      .map((l) => ({ ...l, requires: 'golden' }));
    expect(() => layeredMultiplier(self, new Set(['golden']))).toThrow(
      RangeError,
    );
  });

  it('rejects a non-finite or non-positive multiplier', () => {
    expect(() =>
      expectedLayeredMultiplier(floorLayers, {
        golden: { chance: 100, multiplier: NaN },
      }),
    ).toThrow(RangeError);
    expect(() =>
      layeredMultiplier(floorLayers, new Set(['golden']), {
        golden: { chance: 0, multiplier: -5 },
      }),
    ).toThrow(RangeError);
  });
});

describe('chainedMultiplier', () => {
  it('rolls each portal type only on the one before it', () => {
    // Drones rev 32997: golden ×5, then rainbow ×5 more (×25), then galactic ×5 more (×125).
    const roll = (chance: number) => ({ chance, multiplier: 5 });
    expect(chainedMultiplier([roll(100), roll(100), roll(100)])).toBe(125);
    expect(chainedMultiplier([roll(0), roll(100), roll(100)])).toBe(1);
    // Half stay normal, a quarter are golden, a quarter rainbow.
    expect(chainedMultiplier([roll(50), roll(50), roll(0)])).toBe(
      0.5 + 0.25 * 5 + 0.25 * 25,
    );
    expect(chainedMultiplier([roll(150)])).toBe(5);
  });
});
