import { Schema } from 'effect';
import { CostSpecShape } from '../schema/cost';
import { WikiEffect } from '../schema/effect';
import { EntityId } from '../schema/id';
import { Piecewise } from '../schema/piecewise';
import { Requirement } from '../schema/requirement';

const Count = Schema.Int.check(Schema.isGreaterThanOrEqualTo(0));
const Level = Schema.Int.check(Schema.isGreaterThanOrEqualTo(1));
const Positive = Schema.Finite.check(Schema.isGreaterThan(0));
const Percent = Schema.Finite.check(
  Schema.isGreaterThanOrEqualTo(0),
  Schema.isLessThanOrEqualTo(100),
);
const Tier = Schema.Literals([1, 2]);

/** An amount of one resource, e.g. 15m Golden Trout. */
const ResourceAmount = Schema.Struct({
  resource: Schema.NonEmptyString,
  amount: Positive,
});

/**
 * A dock: `baseTicks` fill its meter once; `upgradedTicks` is the article's fully upgraded
 * value (tribute, skill and enhancement). `unlock` is the boat level that opens it.
 */
export const Dock = Schema.Struct({
  id: EntityId,
  sourceId: Schema.NonEmptyString,
  tier: Tier,
  number: Level,
  baseTicks: Level,
  upgradedTicks: Level,
  unlock: Requirement,
});
export type Dock = typeof Dock.Type;

/** A fish; `power` is its power rating, the dock power that gives a 100% catch chance. */
export const Fish = Schema.Struct({
  id: EntityId,
  sourceId: Schema.NonEmptyString,
  jsonIndex: Count,
  dock: EntityId,
  power: Positive,
});
export type Fish = typeof Fish.Type;

/** A dock's legendary fish. `catchable` gates rolling for it; `tributes` are in rank order. */
export const LegendaryFish = Schema.Struct({
  id: EntityId,
  sourceId: Schema.NonEmptyString,
  jsonIndex: Count,
  dock: EntityId,
  catchable: Requirement,
  tributes: Schema.NonEmptyArray(EntityId),
});
export type LegendaryFish = typeof LegendaryFish.Type;

/**
 * A per-level value table: level L gives `values` at index L, rounded to a multiple of
 * `roundTo` (Module:Fishing `round_gain`).
 */
export const LevelValues = Schema.Struct({
  stat: Schema.NonEmptyString,
  values: Piecewise,
  roundTo: Positive,
});
export type LevelValues = typeof LevelValues.Type;

/**
 * A fish-bought upgrade or a gem-bought enhancement. Each level gives every effect once;
 * `levelValues` replaces the stat's base instead (the Fishing Rod). Boat upgrades unlock docks
 * and have no effect.
 */
export const FishingUpgrade = Schema.Struct({
  id: EntityId,
  sourceId: Schema.NonEmptyString,
  name: Schema.NonEmptyString,
  tier: Tier,
  maxLevel: Level,
  effects: Schema.Array(WikiEffect),
  levelValues: Schema.optionalKey(LevelValues),
  unlock: Requirement,
});
export type FishingUpgrade = typeof FishingUpgrade.Type;

/**
 * A notice token upgrade. `baseCap` rises with the stats in `capIncreaseStats`; its cost series
 * prices every level up to the highest cap. `perEffects` count once per `per`. `unlock` is a
 * level of the previous upgrade of its tier (Fishing, Notice Upgrades footnote); the first of
 * each tier keeps the data page's gate.
 */
export const NoticeUpgrade = Schema.Struct({
  id: EntityId,
  sourceId: Schema.NonEmptyString,
  name: Schema.NonEmptyString,
  tier: Tier,
  baseCap: Level,
  effects: Schema.Array(WikiEffect),
  perEffects: Schema.Array(WikiEffect),
  capIncreaseStats: Schema.Array(Schema.NonEmptyString),
  unlock: Requirement,
});
export type NoticeUpgrade = typeof NoticeUpgrade.Type;

/** A one-time tribute to a legendary fish; rank 2 needs rank 1. */
export const Tribute = Schema.Struct({
  id: EntityId,
  sourceId: Schema.NonEmptyString,
  legendaryFish: EntityId,
  rank: Schema.Literals([1, 2]),
  effects: Schema.Array(WikiEffect),
  perEffects: Schema.Array(WikiEffect),
  cost: Schema.NonEmptyArray(ResourceAmount),
  unlock: Requirement,
});
export type Tribute = typeof Tribute.Type;

/**
 * A notice difficulty at 0 notices completed: fish asked (`baseCost`) up to `baseCostCap`,
 * tokens paid and tier 2 items given.
 */
export const NoticeDifficulty = Schema.Struct({
  id: EntityId,
  sourceId: Schema.NonEmptyString,
  name: Schema.NonEmptyString,
  baseCost: Positive,
  baseCostCap: Positive,
  baseTokens: Positive,
  baseItemCount: Count,
});
export type NoticeDifficulty = typeof NoticeDifficulty.Type;

/** Cap levels the cap-increase stats add at most, per notice tier (Template:Get*NoticeCap). */
export const NoticeCapIncrease = Schema.Struct({ tier1: Count, tier2: Count });
export type NoticeCapIncrease = typeof NoticeCapIncrease.Type;

/**
 * From `fromNotices` tier 1 notices completed on, the chance in percent that a notice asks for
 * each fish (by fish id); a missing fish is never asked.
 */
export const NoticeFishWeights = Schema.Struct({
  fromNotices: Count,
  percent: Schema.Record(EntityId, Percent),
});
export type NoticeFishWeights = typeof NoticeFishWeights.Type;

/** A cost series keyed by the upgrade it prices. */
export const FishingCost = Schema.Struct({
  for: EntityId,
  cost: CostSpecShape,
});
export type FishingCost = typeof FishingCost.Type;
