/** A stat label in a data package's exported values (D30). */
export interface StatLabel {
  readonly label: string;
  /** The line is flagged `itemUpgrade`: its bonus is counted from `itemUpgrades` (D34 (2)). */
  readonly itemUpgrade: boolean;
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

function walk(value: unknown, found: StatLabel[], seen: WeakSet<object>): void {
  if (typeof value !== 'object' || value === null || seen.has(value)) return;
  seen.add(value);
  const itemUpgrade = 'itemUpgrade' in value && value.itemUpgrade === true;
  for (const [field, child] of Object.entries(value)) {
    if (field === 'eventMonsterScaling') continue;
    if (typeof child === 'string' && labelFields.has(field)) {
      found.push({ label: child, itemUpgrade });
    } else if (field === 'capIncreaseStats' && Array.isArray(child)) {
      for (const label of child) {
        if (typeof label === 'string') found.push({ label, itemUpgrade });
      }
    } else {
      walk(child, found, seen);
    }
  }
}

/**
 * Every stat label in `value`, through its objects and arrays (a package module, an export, a
 * row). Event guides' `eventMonsterScaling` names monster stats (`max_hp`), not labels.
 */
export function statLabels(value: unknown): StatLabel[] {
  const found: StatLabel[] = [];
  walk(value, found, new WeakSet());
  return found;
}
