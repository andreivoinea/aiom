/** A stat label in a data package's exported values (D30). */
export interface StatLabel {
  readonly label: string;
  /** The line is flagged `itemUpgrade`: its bonus is counted from `itemUpgrades` (D34 (2)). */
  readonly itemUpgrade: boolean;
  /**
   * The `entity` of the nearest object around the label that has one: a card line's card
   * (`basic_bomb`). An `unnamed` family label resolves with it (`StatKeyFamily`).
   */
  readonly entity?: string;
}

/**
 * Fields that hold one stat label: `stat` (effects, listings, stickers, drone gates), `target`
 * (item upgrades), `effect` (founder tiers, a string), `chanceStat`/`multiplierStat` (floor
 * layers), `system` (offline multipliers) and `buff` (timed-buff rewards, named with their factor
 * as the wiki writes them: `2x Game Speed`). `capIncreaseStats` holds a list of them.
 */
const labelFields = new Set([
  'stat',
  'target',
  'effect',
  'chanceStat',
  'multiplierStat',
  'system',
  'buff',
]);

/**
 * Walks `value` under the entity `around`. An object is walked once per entity it is reached under
 * (`seen`): the same values exported twice count once, but an effect object two cards share is a
 * line of each card.
 */
function walk(
  value: unknown,
  around: string | undefined,
  found: StatLabel[],
  seen: WeakMap<object, Set<string | undefined>>,
): void {
  if (typeof value !== 'object' || value === null) return;
  const itemUpgrade = 'itemUpgrade' in value && value.itemUpgrade === true;
  const entity =
    'entity' in value && typeof value.entity === 'string'
      ? value.entity
      : around;
  const under = seen.get(value) ?? new Set<string | undefined>();
  if (under.has(entity)) return;
  seen.set(value, under.add(entity));
  const line = (label: string): StatLabel =>
    entity === undefined
      ? { label, itemUpgrade }
      : { label, itemUpgrade, entity };
  for (const [field, child] of Object.entries(value)) {
    if (field === 'eventMonsterScaling') continue;
    if (typeof child === 'string' && labelFields.has(field)) {
      found.push(line(child));
    } else if (field === 'capIncreaseStats' && Array.isArray(child)) {
      for (const label of child) {
        if (typeof label === 'string') found.push(line(label));
      }
    } else {
      walk(child, entity, found, seen);
    }
  }
}

/**
 * Every stat label in `value`, through its objects and arrays (a package module, an export, a
 * row). Event guides' `eventMonsterScaling` names monster stats (`max_hp`), not labels.
 */
export function statLabels(value: unknown): StatLabel[] {
  const found: StatLabel[] = [];
  walk(value, undefined, found, new WeakMap());
  return found;
}
