import { Schema } from 'effect';
import { roundHalfUp } from './round';

const Level = Schema.Int.check(Schema.isGreaterThanOrEqualTo(1));

/**
 * How costs are rounded. Every spec states one:
 * - `floor` / `round`: the series compounds unrounded; only the output is rounded
 *   (Module:CostTable, whose default is `floor`).
 * - `raw`: no rounding (CostTable with `useArchaeologyNumberFormatting` or `useDateTimeCalculation`).
 * - `round-each-step`: round half up after every step and keep stepping from the rounded value
 *   (Module:Costs).
 */
export const CostRounding = Schema.Literals([
  'floor',
  'round',
  'raw',
  'round-each-step',
]);
export type CostRounding = typeof CostRounding.Type;

const ScalingOverride = Schema.Struct({ level: Level, scaling: Schema.Finite });
/** From `level` on, steps use this scaling until the next override. */
const ScalingOverrides = Schema.optionalKey(Schema.Array(ScalingOverride));

/**
 * - `exponential`: cost(L) = cost(L−1) × scaling
 * - `linear`: cost(L) = cost(L−1) + scaling
 * - `formula`: cost(L) = base × (scaling + scalingPerLevel·n)^(n + exponentOffset), n = L − first
 *   level. Typed form of every CostTable `formula=` on the wiki, e.g. idol crafting
 *   `baseCost*(costScaling-((n)/3250))^(n)` is scalingPerLevel −1/3250, exponentOffset 0.
 */
export const CostScaling = Schema.Union([
  Schema.Struct({
    type: Schema.Literal('exponential'),
    scaling: Schema.Finite,
    scalingOverrides: ScalingOverrides,
  }),
  Schema.Struct({
    type: Schema.Literal('linear'),
    scaling: Schema.Finite,
    scalingOverrides: ScalingOverrides,
  }),
  Schema.Struct({
    type: Schema.Literal('formula'),
    scaling: Schema.Finite,
    scalingPerLevel: Schema.Finite,
    exponentOffset: Schema.Finite,
  }),
]);
export type CostScaling = typeof CostScaling.Type;

const CostResource = Schema.Struct({
  resource: Schema.NonEmptyString,
  base: Schema.Finite,
  /**
   * Replaces the cost at `level`. With `exponential` / `linear` scaling later levels step from
   * the replacement; `formula` levels are computed from `base` and ignore it (Module:CostTable).
   */
  costOverrides: Schema.optionalKey(
    Schema.Array(Schema.Struct({ level: Level, cost: Schema.Finite })),
  ),
  /** Pays another resource at exactly `level`. */
  resourceOverrides: Schema.optionalKey(
    Schema.Array(
      Schema.Struct({ level: Level, resource: Schema.NonEmptyString }),
    ),
  ),
});

const CostSpecFields = Schema.Struct({
  maxLevel: Level,
  /** Levels owned from the start; the first priced level is `startingLevelOffset + 1`. Default 0. */
  startingLevelOffset: Schema.optionalKey(
    Schema.Int.check(Schema.isGreaterThanOrEqualTo(0)),
  ),
  resources: Schema.NonEmptyArray(CostResource),
  scaling: CostScaling,
  rounding: CostRounding,
  /** Caps each output cost; the series keeps stepping from the uncapped value. */
  maxCost: Schema.optionalKey(Schema.Finite),
});

/** One upgrade's cost series: the data form of a `{{CostTable}}` call or a Module:Costs row. */
export const CostSpec = CostSpecFields.check(Schema.makeFilter(checkSpec));
export type CostSpec = typeof CostSpec.Type;

export interface CostAmount {
  readonly resource: string;
  readonly amount: number;
}

export interface CostRow {
  /** The level this row buys, i.e. the cost of going from `level − 1` to `level`. */
  readonly level: number;
  readonly costs: readonly CostAmount[];
}

function firstLevel(spec: typeof CostSpecFields.Type): number {
  return (spec.startingLevelOffset ?? 0) + 1;
}

/**
 * Most levels one spec may price. Decoding builds the whole table to check its amounts, so an
 * absurd `maxLevel` fails decoding instead of exhausting memory. The largest span in the wiki's
 * 563 `{{CostTable}}` calls is 255.
 */
const MAX_PRICED_LEVELS = 10_000;

function checkSpec(spec: typeof CostSpecFields.Type): string | undefined {
  const first = firstLevel(spec);
  if (first > spec.maxLevel) {
    return 'maxLevel must be above startingLevelOffset';
  }
  const priced = spec.maxLevel - first + 1;
  if (priced > MAX_PRICED_LEVELS) {
    return `levels ${String(first)}..${String(spec.maxLevel)} are ${String(priced)} priced levels; at most ${String(MAX_PRICED_LEVELS)} are allowed`;
  }
  if (spec.rounding === 'round-each-step' && spec.scaling.type === 'formula') {
    return 'round-each-step needs exponential or linear scaling';
  }
  const scalingOverrides =
    spec.scaling.type === 'formula'
      ? []
      : (spec.scaling.scalingOverrides ?? []);
  const levels = [
    ...scalingOverrides,
    ...spec.resources.flatMap((r) => [
      ...(r.costOverrides ?? []),
      ...(r.resourceOverrides ?? []),
    ]),
  ].map((o) => o.level);
  const outside = levels.find(
    (level) => level < first || level > spec.maxLevel,
  );
  if (outside !== undefined) {
    return `override level ${String(outside)} is outside ${String(first)}..${String(spec.maxLevel)}`;
  }
  return checkAmounts(spec);
}

/** Every generated cost must be a finite amount ≥ 0; a decreasing series is fine. */
function checkAmounts(spec: typeof CostSpecFields.Type): string | undefined {
  for (const { level, costs } of costTable(spec)) {
    const bad = costs.find((c) => !Number.isFinite(c.amount) || c.amount < 0);
    if (bad !== undefined) {
      return `level ${String(level)} costs ${String(bad.amount)} ${bad.resource}; costs must be finite and at least 0`;
    }
  }
  return undefined;
}

function step(
  scaling: CostScaling,
  factor: number,
  base: number,
  previous: number,
  n: number,
): number {
  if (scaling.type === 'formula') {
    return (
      base *
      (scaling.scaling + scaling.scalingPerLevel * n) **
        (n + scaling.exponentOffset)
    );
  }
  if (n === 0) return base;
  return scaling.type === 'exponential' ? previous * factor : previous + factor;
}

function output(rounding: CostRounding, value: number): number {
  switch (rounding) {
    case 'floor':
      return Math.floor(value);
    case 'round':
      return roundHalfUp(value);
    case 'raw':
    case 'round-each-step':
      return value;
  }
}

/** Every priced level, from the first to `maxLevel`. */
export function costTable(spec: CostSpec): CostRow[] {
  const { scaling, rounding } = spec;
  const first = firstLevel(spec);
  const maxCost = spec.maxCost ?? Infinity;
  const scalingAt = new Map(
    (scaling.type === 'formula' ? [] : (scaling.scalingOverrides ?? [])).map(
      (o) => [o.level, o.scaling] as const,
    ),
  );
  const columns = spec.resources.map((r) => ({
    resource: r.resource,
    base: r.base,
    costAt: new Map(
      (r.costOverrides ?? []).map((o) => [o.level, o.cost] as const),
    ),
    resourceAt: new Map(
      (r.resourceOverrides ?? []).map((o) => [o.level, o.resource] as const),
    ),
    previous: 0,
  }));
  const rows: CostRow[] = [];
  let factor = scaling.scaling;
  for (let level = first; level <= spec.maxLevel; level++) {
    factor = scalingAt.get(level) ?? factor;
    const costs: CostAmount[] = [];
    for (const column of columns) {
      const raw =
        column.costAt.get(level) ??
        step(scaling, factor, column.base, column.previous, level - first);
      column.previous = rounding === 'round-each-step' ? roundHalfUp(raw) : raw;
      costs.push({
        resource: column.resourceAt.get(level) ?? column.resource,
        amount: Math.min(output(rounding, column.previous), maxCost),
      });
    }
    rows.push({ level, costs });
  }
  return rows;
}

function levelError(spec: CostSpec, level: number, min: number): RangeError {
  return new RangeError(
    `level ${String(level)} is outside ${String(min)}..${String(spec.maxLevel)}`,
  );
}

function assertLevel(spec: CostSpec, level: number, min: number): void {
  if (!Number.isInteger(level) || level < min || level > spec.maxLevel) {
    throw levelError(spec, level, min);
  }
}

/** Cost of buying `level` (from `level − 1`). Throws a RangeError outside the priced levels. */
export function costAt(spec: CostSpec, level: number): readonly CostAmount[] {
  const row = costTable(spec).find((r) => r.level === level);
  if (row === undefined) throw levelError(spec, level, firstLevel(spec));
  return row.costs;
}

// Totals and budgets live in Maps so a resource named `constructor` or `__proto__` is an
// ordinary key, never an inherited Object property.
function addCosts(
  totals: Map<string, number>,
  costs: readonly CostAmount[],
): void {
  for (const { resource, amount } of costs) {
    totals.set(resource, (totals.get(resource) ?? 0) + amount);
  }
}

/** Total per resource to go from owning `fromLevel` to owning `toLevel`. */
export function cumulativeCost(
  spec: CostSpec,
  fromLevel: number,
  toLevel: number,
): Readonly<Record<string, number>> {
  assertLevel(spec, fromLevel, firstLevel(spec) - 1);
  assertLevel(spec, toLevel, fromLevel);
  const totals = new Map<string, number>();
  for (const row of costTable(spec)) {
    if (row.level > fromLevel && row.level <= toLevel)
      addCosts(totals, row.costs);
  }
  return Object.fromEntries(totals);
}

/**
 * Relative slack when comparing a cost total with a budget. Compounding a raw series leaves float
 * noise (Events "2x Gifts" level 2 is 6 × 1.35 = 8.100000000000001 h), and so does summing
 * fractional charges (three `maxCost` 0.1 charges are 0.30000000000000004). 1e-12 is far above
 * that noise (about 1e-16 per step, so below 1e-13 after 255 levels) and below anything a 3-digit
 * display can show. A rounded spec's whole-number total is compared exactly.
 */
const BUDGET_TOLERANCE = 1e-12;

function exceeds(
  rounding: CostRounding,
  spent: number,
  budget: number,
): boolean {
  // Finite charges can still sum past the float range; an overflowed total is never affordable.
  if (!Number.isFinite(spent)) return true;
  if (rounding !== 'raw' && Number.isInteger(spent)) return spent > budget;
  return (
    spent - budget >
    BUDGET_TOLERANCE * Math.max(Math.abs(spent), Math.abs(budget))
  );
}

/**
 * Highest level reachable from `fromLevel` without any resource total exceeding the budget
 * (exactly for a rounded spec's whole-number total, otherwise within `BUDGET_TOLERANCE`). A
 * resource missing from the budget counts as 0. Returns `fromLevel` if nothing is affordable.
 * Throws a RangeError for a non-finite budget entry.
 */
export function maxAffordableLevel(
  spec: CostSpec,
  fromLevel: number,
  budget: Readonly<Record<string, number>>,
): number {
  assertLevel(spec, fromLevel, firstLevel(spec) - 1);
  // Own properties only: Object.entries never reads the prototype chain.
  const available = new Map(Object.entries(budget));
  for (const [resource, amount] of available) {
    if (!Number.isFinite(amount)) {
      throw new RangeError(
        `budget for ${resource} must be finite, got ${String(amount)}`,
      );
    }
  }
  const spent = new Map<string, number>();
  let reached = fromLevel;
  for (const row of costTable(spec)) {
    if (row.level <= fromLevel) continue;
    addCosts(spent, row.costs);
    if (
      row.costs.some((c) =>
        exceeds(
          spec.rounding,
          spent.get(c.resource) ?? 0,
          available.get(c.resource) ?? 0,
        ),
      )
    ) {
      break;
    }
    reached = row.level;
  }
  return reached;
}
