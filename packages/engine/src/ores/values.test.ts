import { ores, oreValueSpec } from '@aiom/data';
import { Schema } from 'effect';
import { describe, expect, it } from 'vitest';
import { CostSpec } from '../core/cost';
import { oreValues } from './values';

const values = oreValues(ores, oreValueSpec);
const of = (sourceId: string) => {
  const index = ores.findIndex((o) => o.sourceId === sourceId);
  const row = values[index];
  if (row === undefined) throw new Error(`no ore ${sourceId}`);
  return row;
};
/** The wiki's `{{ShortNum|x|suffix}}`: the value in `unit`s, to `digits` decimals. */
const shown = (value: number, unit: number, digits = 2) =>
  Math.round((value / unit) * 10 ** digits) / 10 ** digits;

describe('oreValues', () => {
  it('decodes the bar cost series with the engine cost spec', () => {
    expect(() =>
      Schema.decodeUnknownSync(CostSpec)(oreValueSpec.barCost),
    ).not.toThrow();
  });

  it('reproduces health from Ores', () => {
    // Ores rev 32641: Tin 10, Amethyst 2,335, Topaz 5,835, Obsidian 14.59k, VR-Tin 91.15k.
    expect(of('Tin').health).toBe(10);
    expect(of('Amethyst').health).toBe(2335);
    expect(of('Topaz').health).toBe(5835);
    expect(shown(of('Obsidian').health, 1e3)).toBe(14.59);
    expect(of('VR-Tin').health).toBe(91_150);
  });

  it("applies an ore's Health modifier to that ore only", () => {
    // Ores rev 32641: Glacialite 2.65t, Twinklestone (Health +200%) 19.90t, Sandcasium 16.58t.
    expect(shown(of('Glacialite').health, 1e12)).toBe(2.65);
    expect(shown(of('Twinklestone').health, 1e12)).toBe(19.9);
    expect(shown(of('Sandcasium').health, 1e12)).toBe(16.58);
  });

  it('applies health factors at Lapis and Chronite', () => {
    // Ores rev 32641: Cranium 84.89b, Lapis (×2) 424.45b, Chronite (×25000) 1.05dc.
    expect(shown(of('Cranium').health, 1e9)).toBe(84.89);
    expect(shown(of('Lapis').health, 1e9)).toBe(424.45);
    expect(shown(of('Chronite').health, 1e33)).toBe(1.05);
  });

  it('reproduces XP without rounding each step', () => {
    // Ores rev 32641: Tin 2, Copper 5, Mithril 12.17, Adamant 28.79, Cranium 450.09k.
    expect(of('Tin').xp).toBe(2);
    expect(of('Copper').xp).toBe(5);
    expect(shown(of('Mithril').xp, 1)).toBe(12.17);
    expect(shown(of('Adamant').xp, 1)).toBe(28.79);
    expect(shown(of('Cranium').xp, 1e3)).toBe(450.09);
  });

  it('raises XP growth after Lapis', () => {
    // Ores rev 32641: Lapis 450.09k (growth 1), Quartz 540.10k and Glacialite 648.12k (1.2).
    expect(shown(of('Lapis').xp, 1e3)).toBe(450.09);
    expect(shown(of('Quartz').xp, 1e3)).toBe(540.1);
    expect(shown(of('Glacialite').xp, 1e3)).toBe(648.12);
  });

  it('reproduces sell prices from Sell', () => {
    // Sell rev 27371: Tin 0.05, Cranium 3.80, Lapis 5.30, Glacialite 7.94, Neopolium 501.73.
    expect(of('Tin').sellPrice).toBe(0.05);
    expect(shown(of('Cranium').sellPrice, 1)).toBe(3.8);
    expect(shown(of('Lapis').sellPrice, 1)).toBe(5.3);
    expect(shown(of('Glacialite').sellPrice, 1)).toBe(7.94);
    expect(shown(of('Neopolium').sellPrice, 1)).toBe(501.73);
  });

  it("fits the owner's Arcusite and Phalanxite prices with the formula, not the Sell table", () => {
    // Owner in-game, 2026-11-29, same moment and multipliers: Arcusite 88,793,763, Phalanxite
    // 95,064,868. The multiplier cancels in their ratio. Sell rev 27371 shows 90.00 and 96.54, a
    // ratio 0.19% higher (D25: the formula stays).
    expect(of('Phalanxite').sellPrice / of('Arcusite').sellPrice).toBeCloseTo(
      95_064_868 / 88_793_763,
      7,
    );
  });

  it('reproduces bar costs from Craft', () => {
    // Craft rev 29052: Tin 5, Demonite 14, VR-Tin 16, Enemite 60, Cranium 90, Chronite 4.1k,
    // Neopolium 26.9k.
    expect(of('Tin').barCost).toBe(5);
    expect(of('Demonite').barCost).toBe(14);
    expect(of('VR-Tin').barCost).toBe(16);
    expect(of('Enemite').barCost).toBe(60);
    expect(of('Cranium').barCost).toBe(90);
    expect(shown(of('Chronite').barCost, 1e3, 1)).toBe(4.1);
    expect(shown(of('Neopolium').barCost, 1e3, 1)).toBe(26.9);
  });

  it('rejects ores out of export order', () => {
    expect(() => oreValues(ores.slice(1), oreValueSpec)).toThrow(RangeError);
  });

  it('rejects a spec entry for an unknown ore or a second one for the same ore', () => {
    const lapis = { ore: 'lapis', factor: 2 };
    const withFactors = (factors: (typeof lapis)[]) => ({
      ...oreValueSpec,
      health: { ...oreValueSpec.health, factors },
    });
    expect(() =>
      oreValues(ores, withFactors([{ ...lapis, ore: 'lapis_typo' }])),
    ).toThrow(RangeError);
    expect(() => oreValues(ores, withFactors([lapis, lapis]))).toThrow(
      RangeError,
    );
    expect(() =>
      oreValues(ores, {
        ...oreValueSpec,
        xp: {
          ...oreValueSpec.xp,
          growthIncreases: [{ ore: 'lapis_typo', increase: 0.2 }],
        },
      }),
    ).toThrow(RangeError);
  });
});
