import { Schema } from 'effect';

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

/**
 * Most levels one spec may price. `@aiom/engine` builds the whole table to check its amounts, so
 * an absurd `maxLevel` fails decoding instead of exhausting memory. The largest span in the
 * wiki's 563 `{{CostTable}}` calls is 255.
 */
const MAX_PRICED_LEVELS = 10_000;

function checkSpec(spec: typeof CostSpecFields.Type): string | undefined {
  const first = (spec.startingLevelOffset ?? 0) + 1;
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
  return undefined;
}

/**
 * The structure of one upgrade's cost series: the data form of a `{{CostTable}}` call or a
 * Module:Costs row. A spec that passes can still generate NaN or negative costs. The
 * `@aiom/engine` `CostSpec` decoder adds the check that every generated cost is finite and at
 * least 0, which needs the series, so validate cost data (and data files in tests) with that one.
 * This check aborts on failure, so the engine never builds a table for a spec that fails here.
 * Full validation (generated costs) is the engine's `CostSpec`; tests that run it on data files
 * live in `packages/engine`, since this package must not import the engine.
 */
export const CostSpecShape = CostSpecFields.check(
  Schema.makeFilter(checkSpec).abort(),
);
/** One upgrade's cost series, shared by `CostSpecShape` and the engine's `CostSpec` decoder. */
export type CostSpec = typeof CostSpecShape.Type;
