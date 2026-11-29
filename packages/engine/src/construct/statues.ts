import type { StatueState } from '@aiom/data';

const WEIGHT: Record<StatueState, number> = {
  normal: 1,
  gilded: 2,
  platinized: 3,
};

const STATES: readonly (StatueState | undefined)[] = [
  undefined,
  'normal',
  'gilded',
  'platinized',
];

/**
 * A statue's state from its export value (`statue_<i>_set<s>`): 0 not built, 1 normal,
 * 2 gilded, 3 platinized (Guides/Working With ExportStats/World1Statues rev 26314). Throws a
 * RangeError for any other value.
 */
export function statueState(exportValue: number): StatueState | undefined {
  if (!Number.isInteger(exportValue) || exportValue < 0 || exportValue > 3) {
    throw new RangeError(
      `statue export value must be 0, 1, 2 or 3, got ${String(exportValue)}`,
    );
  }
  return STATES[exportValue];
}

/**
 * The "Statues Owned" count that per-statue bonuses scale with: a gilded statue counts as 2 and
 * a platinized one as 3 (Prestige rev 29989, Construct rev 32710).
 */
export function statuesOwned(states: readonly StatueState[]): number {
  return states.reduce((sum, state) => sum + WEIGHT[state], 0);
}
