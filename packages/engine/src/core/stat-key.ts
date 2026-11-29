import {
  type StatEffect,
  type StatFormat,
  statKeyFamilies,
  statKeys,
  type StatScope,
  type StatSource,
  type StatTransform,
} from '@aiom/data';
import { effectAt } from './stat';

/** What a stat label names: its registry key, and how the label's value maps onto it. */
export interface ResolvedStat {
  readonly key: string;
  readonly format: StatFormat;
  readonly transform?: StatTransform;
  /** The ` per <thing>` the label carries (`Pickaxe Damage Per Card Owned` → `Card Owned`). */
  readonly per?: string;
  /** A family label's entity as written: `Copper` in `Copper Ore Gain`. */
  readonly entity?: string;
}

/** Labels match case-insensitively with whitespace collapsed (D30). */
const collapse = (label: string) => label.trim().replace(/\s+/g, ' ');
const normalize = (label: string) => collapse(label).toLowerCase();

/** `<scope>|<label>`, with an empty scope for global labels. */
const byLabel = new Map<string, ResolvedStat>();
function claim(
  label: string,
  scope: StatScope | undefined,
  stat: ResolvedStat,
): void {
  const id = `${scope ?? ''}|${normalize(label)}`;
  const taken = byLabel.get(id);
  if (taken !== undefined) {
    throw new Error(
      `stat label "${label}"${scope === undefined ? '' : ` in ${scope}`} names both ${taken.key} and ${stat.key}`,
    );
  }
  byLabel.set(id, stat);
}
for (const { key, label, format, aliases } of statKeys) {
  claim(label, undefined, { key, format });
  for (const { label: alias, scope, transform, per } of aliases) {
    claim(alias, scope, {
      key,
      format,
      ...(transform === undefined ? {} : { transform }),
      ...(per === undefined ? {} : { per }),
    });
  }
}

/**
 * The stat key `label` names (D30, D34): a scoped alias of `scope` (the data package the label
 * comes from, e.g. `archaeology` for its `Damage`), else a global label, else a family label of
 * `scope` (`Copper Ore Gain` in `cards` → `ore_gain`, entity `Copper`). Undefined when nothing
 * matches. No fuzzy matching: every label the data uses is in the registry.
 */
export function resolveStat(
  label: string,
  scope?: StatScope,
): ResolvedStat | undefined {
  const name = normalize(label);
  const found =
    (scope === undefined ? undefined : byLabel.get(`${scope}|${name}`)) ??
    byLabel.get(`|${name}`);
  if (found !== undefined) return found;
  for (const { key, suffix, format, scope: own } of statKeyFamilies) {
    const tail = ` ${normalize(suffix)}`;
    if (own === scope && name.endsWith(tail) && name.length > tail.length) {
      const written = collapse(label);
      return {
        key,
        format,
        entity: written.slice(0, written.length - tail.length),
      };
    }
  }
  return undefined;
}

/**
 * `source` with the label's transform applied: `inverse` turns an ungrouped factor into its
 * reciprocal, `minutes` and `negate` scale an added or set value by 60 and −1 (a factor has no
 * unit, so `minutes` leaves it as is). Any other pairing has no meaning and throws a RangeError.
 */
function transformed(
  source: StatSource,
  transform: StatTransform | undefined,
): StatSource {
  if (transform === undefined) return source;
  if (source.operation === 'multiply') {
    if (transform === 'inverse' && source.group === undefined) {
      return { ...source, value: 1 / source.value };
    }
    if (transform === 'minutes') return source;
  } else if (transform !== 'inverse') {
    return {
      ...source,
      value: source.value * (transform === 'minutes' ? 60 : -1),
    };
  }
  throw new RangeError(
    `${transform} does not apply to a ${source.operation}${source.operation === 'multiply' && source.group !== undefined ? ` (group ${source.group})` : ''} source of ${source.stat}`,
  );
}

/**
 * The source `effect` (a line of data package `scope`) contributes at `level` (`effectAt`),
 * filed under its stat key instead of its label, with the label's transform applied, so sources
 * from different packages and spellings add up in `statTotal(key, …)`. Undefined where `effectAt`
 * gives none, and for a line flagged `itemUpgrade`: its bonus is counted from `itemUpgrades`
 * (D34 (2)). Throws a RangeError for a label the registry doesn't resolve, and for a family label:
 * its stat is one per entity, so its key alone would add up different entities.
 */
export function keyedSource(
  effect: StatEffect,
  level: number,
  scope: StatScope,
): StatSource | undefined {
  if (effect.itemUpgrade === true) return undefined;
  const stat = resolveStat(effect.stat, scope);
  if (stat === undefined) {
    throw new RangeError(`no stat key for "${effect.stat}" in ${scope}`);
  }
  if (stat.entity !== undefined) {
    throw new RangeError(
      `"${effect.stat}" is a per-entity stat (${stat.key}): aggregate it with its entity`,
    );
  }
  const source = effectAt(effect, level);
  return source === undefined
    ? undefined
    : transformed({ ...source, stat: stat.key }, stat.transform);
}
