import {
  starCosts,
  starDiscoveryCost,
  stargazingUpgradeCosts,
  superStarUpgradeCosts,
} from '@aiom/data';
import { Schema } from 'effect';
import { describe, expect, it } from 'vitest';
import { CostSpec, costAt } from '../core/cost';
import { offlineStarGain } from './stargazing';

const amount = (spec: CostSpec, level: number): number | undefined =>
  costAt(spec, level)[0]?.amount;

describe('stargazing cost data', () => {
  it('decodes every series with the engine CostSpec', () => {
    const specs = [
      ...[
        ...starCosts,
        ...stargazingUpgradeCosts,
        ...superStarUpgradeCosts,
      ].map((c) => c.cost),
      starDiscoveryCost,
    ];
    for (const spec of specs) {
      expect(() => Schema.decodeUnknownSync(CostSpec)(spec)).not.toThrow();
    }
  });

  it('prices super star upgrades as base × (1.30 + 0.01n)^n', () => {
    // Stargazing rev 32700: Galactic Floor Chance, 2.75m Super Stars, formula costScaling+n*0.01.
    const galactic = superStarUpgradeCosts.find(
      (c) => c.for === 'super_star_upgrade_16',
    )?.cost;
    if (galactic === undefined) throw new Error('Galactic Floor Chance');
    expect(amount(galactic, 1)).toBe(2_750_000);
    expect(amount(galactic, 2)).toBe(Math.round(2_750_000 * 1.31));
    expect(amount(galactic, 20)).toBe(Math.round(2_750_000 * 1.49 ** 19));
  });

  it('starts star levels at 2 and keeps the stated overrides', () => {
    // Stargazing rev 32700: Gemini from 150 at ×1.25, level 29 costs 352b.
    const gemini = starCosts[2]?.cost;
    if (gemini === undefined) throw new Error('no star costs');
    expect(amount(gemini, 2)).toBe(150);
    expect(amount(gemini, 29)).toBe(352e9);
    expect(() => costAt(gemini, 1)).toThrow(RangeError);
  });

  it('prices star discovery as the article states', () => {
    // Stargazing rev 32700: 1 gem, then 250 × N for stars 2–19, then Lynx 1m … Hydra 4m.
    expect(amount(starDiscoveryCost, 1)).toBe(1);
    expect(amount(starDiscoveryCost, 2)).toBe(500);
    expect(amount(starDiscoveryCost, 19)).toBe(4750);
    expect(amount(starDiscoveryCost, 20)).toBe(1e6);
    expect(amount(starDiscoveryCost, 23)).toBe(4e6);
  });
});

describe('offlineStarGain', () => {
  // Offline rev 31039: spawned × auto-catch when following or wishing, × 1/5 otherwise, and −20%
  // per unlocked-floor gap when only following.
  it('applies the follow and wish rules', () => {
    expect(offlineStarGain(100, 50, 'wish')).toBe(50);
    expect(offlineStarGain(100, 50, 'follow')).toBe(50);
    expect(offlineStarGain(100, 50, 'follow', 4)).toBe(40);
    expect(offlineStarGain(100, 50, 'none')).toBe(10);
  });

  it('caps auto-catch at 100%', () => {
    // Owner in-game, 2026-11-29 (D38): auto-catch caps at 100%, more does nothing. The v2.2.61
    // export has star_auto_catch_chance 104.
    expect(offlineStarGain(100, 104, 'wish')).toBe(100);
    expect(offlineStarGain(100, 104, 'follow', 4)).toBe(80);
  });

  it('rejects impossible inputs', () => {
    expect(() => offlineStarGain(-1, 50, 'wish')).toThrow(RangeError);
    expect(() => offlineStarGain(1, 50, 'follow', 6)).toThrow(RangeError);
  });
});
