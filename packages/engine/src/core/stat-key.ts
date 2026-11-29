import {
  type CardCategory,
  cards,
  type StatEffect,
  type StatFormat,
  type StatKeyFamily,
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
  /**
   * A family label's entity: as the label writes it (`Copper` in `Copper Ore Gain`), or, for an
   * `unnamed` label, the entity passed in (`basic_bomb` for a Basic Bomb card's `Bomb Recharge
   * Bonus Chance`).
   */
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

/** The card categories each entity has a card in: `t1_dirt` → `arch`, `basic_bomb` → `bomb`. */
const cardKinds = new Map<string, Set<CardCategory>>();
for (const { entity, category } of cards) {
  if (entity === undefined) continue;
  const kinds = cardKinds.get(entity) ?? new Set();
  kinds.add(category);
  cardKinds.set(entity, kinds);
}

/** The family of `scope` that `label` belongs to, with the entity the label names, if any. */
function familyOf(
  label: string,
  scope: StatScope | undefined,
): { readonly family: StatKeyFamily; readonly named?: string } | undefined {
  const name = normalize(label);
  for (const family of statKeyFamilies) {
    if (family.scope !== scope) continue;
    const suffix = normalize(family.suffix);
    if (family.unnamed !== undefined) {
      if (name === suffix) return { family };
    } else if (name.endsWith(` ${suffix}`)) {
      const written = collapse(label);
      return { family, named: written.slice(0, -(suffix.length + 1)) };
    }
  }
  return undefined;
}

/**
 * The stat key `label` names (D30, D34): a scoped alias of `scope` (the data package the label
 * comes from, e.g. `archaeology` for its `Damage`), else a global label, else a family label of
 * `scope` (`Copper Ore Gain` in `cards` → `ore_gain`, entity `Copper`). An `unnamed` family label
 * names no entity and resolves only with the `entity` it is for, its card's (`Bomb Recharge
 * Bonus Chance` on the Basic Bomb card: `basic_bomb`), and only if that entity has a card of the
 * family's category (`Health` is a block's on `t1_dirt`, nothing on the ore `tin`); `entity` is
 * ignored for other labels.
 * Undefined when nothing matches. No fuzzy matching: every label the data uses is in the registry.
 */
export function resolveStat(
  label: string,
  scope?: StatScope,
  entity?: string,
): ResolvedStat | undefined {
  const name = normalize(label);
  const found =
    (scope === undefined ? undefined : byLabel.get(`${scope}|${name}`)) ??
    byLabel.get(`|${name}`);
  if (found !== undefined) return found;
  const match = familyOf(label, scope);
  if (match === undefined) return undefined;
  const { family, named } = match;
  const own =
    named ??
    (entity !== undefined &&
    family.unnamed !== undefined &&
    cardKinds.get(entity)?.has(family.unnamed) === true
      ? entity
      : undefined);
  return own === undefined
    ? undefined
    : { key: family.key, format: family.format, entity: own };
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
 * (D34 (2)). Throws a RangeError for a label the registry doesn't resolve, and for a family label,
 * named or `unnamed`: its stat is one per entity, so its key alone would add up different entities.
 */
export function keyedSource(
  effect: StatEffect,
  level: number,
  scope: StatScope,
): StatSource | undefined {
  if (effect.itemUpgrade === true) return undefined;
  const perEntity = (key: string) =>
    new RangeError(
      `"${effect.stat}" is a per-entity stat (${key}): aggregate it with its entity`,
    );
  const stat = resolveStat(effect.stat, scope);
  if (stat === undefined) {
    // An unnamed family label resolves only with its entity.
    const family = familyOf(effect.stat, scope)?.family;
    if (family !== undefined) throw perEntity(family.key);
    throw new RangeError(`no stat key for "${effect.stat}" in ${scope}`);
  }
  if (stat.entity !== undefined) throw perEntity(stat.key);
  const source = effectAt(effect, level);
  return source === undefined
    ? undefined
    : transformed({ ...source, stat: stat.key }, stat.transform);
}
