import { Schema } from 'effect';
import { Requirement } from '../schema/requirement';
import { StatEffect } from '../schema/stat';
import { EntityId } from '../schema/id';

const Positive = Schema.Finite.check(Schema.isGreaterThan(0));

export const RelicTier = Schema.Literals([
  'common',
  'rare',
  'epic',
  'legendary',
  'mythic',
  'divine',
]);
export type RelicTier = typeof RelicTier.Type;

/** A relic; its effect's level is the number owned, counted up to `cap`. */
export const Relic = Schema.Struct({
  id: EntityId,
  /**
   * Its index in the export's `relics_array` (`relicIndexSource`). Absent: the source doesn't
   * list it.
   */
  jsonIndex: Schema.optionalKey(
    Schema.Int.check(Schema.isGreaterThanOrEqualTo(0)),
  ),
  tier: RelicTier,
  name: Schema.NonEmptyString,
  effect: StatEffect,
  /** Default cap; `null`: uncapped. */
  cap: Schema.NullOr(Schema.Int.check(Schema.isGreaterThan(0))),
  /** When the relic can be rolled. Absent: always. */
  requirement: Schema.optionalKey(Requirement),
});
export type Relic = typeof Relic.Type;

/** Percent chance of a tier per relic rolled. */
export const RelicTierChance = Schema.Struct({
  tier: RelicTier,
  chance: Positive,
});
export type RelicTierChance = typeof RelicTierChance.Type;

export const RelicConstants = Schema.Struct({
  /** Default cap of the capped Divine relics, and the cap with every increase. */
  divineCapBase: Positive,
  divineCapMax: Positive,
  rerollGemCost: Positive,
  /** Mythic chance once that Miner Skin Reward is owned. */
  mythicChanceWithSkinRewards: Schema.Array(
    Schema.Struct({ skinReward: Schema.Int, chance: Positive }),
  ),
});
export type RelicConstants = typeof RelicConstants.Type;
