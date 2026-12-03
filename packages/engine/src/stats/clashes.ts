import type { ExportStats } from '../profile/export';
import { evaluateStat } from './stat-value';

/** An exported stat that isn't what its sources in the same export give. */
export interface StatClash {
  readonly key: string;
  /** The value to use: the export is right (D62). */
  readonly exported: number;
  readonly evaluated: number;
}

/** Relative: the game and `evaluateStat` round their last digits differently. */
const TOLERANCE = 1e-9;

/**
 * The stats of an export that `evaluateStat` gives another value for: a gap in our data or formulas, or a
 * source it doesn't know, e.g. a buff that ran at export. Stats it leaves unresolved aren't compared.
 * `stats` are the parsed export's, without the player's edits (D56): an edited level would clash with
 * the stats the game exported. Nothing reports the clashes yet (issue #161).
 */
export function statClashes(stats: ExportStats): readonly StatClash[] {
  return Object.entries(stats).flatMap(([key, exported]) => {
    if (typeof exported !== 'number') return [];
    const result = evaluateStat(key, stats);
    if (!('value' in result)) return [];
    const evaluated = result.value;
    const size = Math.max(Math.abs(exported), Math.abs(evaluated));
    return Number.isFinite(evaluated) &&
      Math.abs(exported - evaluated) <= size * TOLERANCE
      ? []
      : [{ key, exported, evaluated }];
  });
}
