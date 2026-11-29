import { Schema } from 'effect';
import { CostSpecShape } from '../schema/cost';
import { WikiEffect } from '../schema/effect';
import { Requirement } from '../schema/requirement';

const Id = Schema.String.check(Schema.isPattern(/^[a-z0-9]+(?:_[a-z0-9]+)*$/));
const Count = Schema.Int.check(Schema.isGreaterThanOrEqualTo(0));
const Level = Schema.Int.check(Schema.isGreaterThanOrEqualTo(1));
const Positive = Schema.Finite.check(Schema.isGreaterThan(0));

/**
 * A star. `floors` is the floor it is sighted on in each of the five floor sets (A–E). Each
 * level gives every effect once; `baseCap` rises with Super Star upgrades and other sources,
 * and its cost series prices every level up to the highest cap.
 */
export const Star = Schema.Struct({
  id: Id,
  sourceId: Schema.NonEmptyString,
  jsonIndex: Count,
  floors: Schema.Tuple([Level, Level, Level, Level, Level]),
  baseCap: Level,
  effects: Schema.NonEmptyArray(WikiEffect),
});
export type Star = typeof Star.Type;

/**
 * A Stargazing or Super Star upgrade. Each level gives every effect once. `baseCap` rises with
 * Capper Upper for the four upgrades before it; the cost series prices every level up to the
 * highest cap. `unlock` needs a Telescope level (`StargazingUpgrade0`) and, for Super Star
 * upgrades, levels in the upgrade before it (Module:Stargazing).
 */
export const StargazingUpgrade = Schema.Struct({
  id: Id,
  sourceId: Schema.NonEmptyString,
  name: Schema.NonEmptyString,
  baseCap: Level,
  effects: Schema.Array(WikiEffect),
  unlock: Requirement,
});
export type StargazingUpgrade = typeof StargazingUpgrade.Type;

/** A cost that is rolled between `min` and `max`. */
export const CostRange = Schema.Struct({ min: Positive, max: Positive }).check(
  Schema.makeFilter((r) => (r.min <= r.max ? undefined : 'min must be ≤ max')),
);
export type CostRange = typeof CostRange.Type;

/**
 * The `level`-th Black Hole bonus: paid with a random vein and two random stars, each amount
 * rolled in its range.
 */
export const BlackHoleBonus = Schema.Struct({
  id: Id,
  sourceId: Schema.NonEmptyString,
  level: Level,
  effects: Schema.NonEmptyArray(WikiEffect),
  veinCost: CostRange,
  starCost: CostRange,
});
export type BlackHoleBonus = typeof BlackHoleBonus.Type;

/** A cost series keyed by the star or upgrade it prices. */
export const StargazingCost = Schema.Struct({ for: Id, cost: CostSpecShape });
export type StargazingCost = typeof StargazingCost.Type;
