// Extracted from the wiki dump by aiom-wiki/tools/wp-b2/obelisk_prestige.py (outside git).

import type { CostSpec } from '../schema/cost';
import type { WikiSource } from '../schema/source';

export const sources = [
  {
    page: 'Obelisk',
    revid: 32644,
    permalink: 'https://shminer.miraheze.org/w/index.php?oldid=32644',
    fetched: '2026-11-28',
    gameVersion: '2.2.23',
  },
] as const satisfies readonly WikiSource[];

/**
 * "Obelisk Base Armor" CostTable: base 5 (OB1 is half), OB2 28, ×2.8, from OB61 64.2oc and ×9.5.
 * Levels are Obelisk levels; `resource` is the stat, not a price. Calculators use the exact
 * `obeliskBaseArmor` formula in `@aiom/engine`; this is the wiki table, rounded like the article
 * formula (the wiki renders it floored: OB4 219, not 220).
 */
export const obeliskBaseArmorTable = {
  maxLevel: 75,
  resources: [
    {
      resource: 'Armor',
      base: 5,
      costOverrides: [
        { level: 2, cost: 28 },
        { level: 61, cost: 6.42e28 },
      ],
    },
  ],
  scaling: {
    type: 'exponential',
    scaling: 2.8,
    scalingOverrides: [{ level: 61, scaling: 9.5 }],
  },
  rounding: 'round',
} as const satisfies CostSpec;

/**
 * "Obelisk Base Health" CostTable: base 100k, ×2.8, from OB61 2.026dc and ×30. Calculators use
 * `obeliskBaseHealth` in `@aiom/engine`; this is the wiki table, rounded like the article formula.
 */
export const obeliskBaseHealthTable = {
  maxLevel: 75,
  resources: [
    {
      resource: 'Health',
      base: 100000,
      costOverrides: [{ level: 61, cost: 2.026e33 }],
    },
  ],
  scaling: {
    type: 'exponential',
    scaling: 2.8,
    scalingOverrides: [{ level: 61, scaling: 30 }],
  },
  rounding: 'round',
} as const satisfies CostSpec;

/** Fight duration (s) and cooldown between attempts (min) before any bonus. */
export const obeliskFightBase = {
  fightDurationSeconds: 30,
  cooldownMinutes: 20,
} as const satisfies {
  readonly fightDurationSeconds: number;
  readonly cooldownMinutes: number;
};
