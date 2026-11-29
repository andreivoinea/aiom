// Generated from the local wiki dump by tools/wp-b1 (outside the repo); edit the generator, not this file.
import { wikiSource } from '../schema/source';
import type { OreValueSpec } from './schema';

/**
 * Chain inputs: User:Painezor/Ores/Data overrides. Checked against Ores (health, XP), Sell and
 * Craft (see the engine tests and the PR).
 */
export const oreValueSpecSources = [
  wikiSource('User:Painezor/Ores/Data', 30235, null),
  wikiSource('Ores', 32641, '2.2.23'),
  wikiSource('Sell', 27371, '2.2.23'),
  wikiSource('Craft', 29052, '2.2.23'),
] as const;

export const oreValueSpec = {
  health: {
    start: 10,
    factors: [
      { ore: 'lapis', factor: 2 },
      { ore: 'macawrock', factor: 2 },
      { ore: 'omeletite', factor: 2 },
      { ore: 'dynamite', factor: 3 },
      { ore: 'chronite', factor: 25000 },
      { ore: 'carriagum', factor: 10 },
    ],
  },
  xp: { start: 2, growthIncreases: [{ ore: 'lapis', increase: 0.2 }] },
  sellPrice: {
    start: 0.05,
    multiplier: [
      { kind: 'constant', end: 25, value: 1 },
      { kind: 'linear', end: 85, base: 1.3, step: 0.2 },
    ],
  },
  barCost: {
    maxLevel: 86,
    resources: [{ resource: 'Ore', base: 5 }],
    scaling: {
      type: 'linear',
      scaling: 1,
      scalingOverrides: [
        { level: 11, scaling: 2 },
        { level: 15, scaling: 3 },
        { level: 19, scaling: 4 },
        { level: 23, scaling: 10 },
        { level: 39, scaling: 28 },
        { level: 47, scaling: 68 },
        { level: 59, scaling: 208 },
        { level: 67, scaling: 1200 },
      ],
    },
    rounding: 'round-each-step',
  },
} as const satisfies OreValueSpec;
