import { Schema } from 'effect';
import { Requirement } from '../schema/requirement';
import { StatEffect } from '../schema/stat';
import { EntityId } from '../schema/id';

const Count = Schema.Int.check(Schema.isGreaterThanOrEqualTo(0));
const Positive = Schema.Finite.check(Schema.isGreaterThan(0));

/**
 * A resource reward. `amount` is absent where another system's formula gives it: Archaeology
 * Banked Seconds is archaeology's lootbug seconds, which changes at Ascension 1 (D31).
 */
const ResourceReward = Schema.Struct({
  kind: Schema.Literal('resource'),
  resource: Schema.NonEmptyString,
  amount: Schema.optionalKey(Positive),
});

/** A timed buff; its effects apply at level 1 for `duration` game seconds. */
const BuffReward = Schema.Struct({
  kind: Schema.Literal('buff'),
  duration: Positive,
  effects: Schema.Array(StatEffect),
});

export const LootbugReward = Schema.Union([ResourceReward, BuffReward]);
export type LootbugReward = typeof LootbugReward.Type;

/** From the first change whose requirement is met, the buff has that weight. */
const WeightChange = Schema.Struct({ weight: Count, requirement: Requirement });

/** One Lootbug buff, rolled by weight among the buffs of its kind. */
export const LootbugBuff = Schema.Struct({
  id: EntityId,
  kind: Schema.Literals(['free', 'gem']),
  name: Schema.NonEmptyString,
  reward: LootbugReward,
  /** Gems, before Lootbug Gem Cost Reduction; gem buffs only. */
  gemCost: Schema.optionalKey(Positive),
  weight: Count,
  weightChanges: Schema.optionalKey(Schema.Array(WeightChange)),
  /** A later weight the page gives (`20-0`) without saying when it applies. */
  laterWeight: Schema.optionalKey(Count),
  /** When the buff is in the pool. Absent: always. */
  requirement: Schema.optionalKey(Requirement),
});
export type LootbugBuff = typeof LootbugBuff.Type;

export const LootbugConstants = Schema.Struct({
  /**
   * Game seconds between spawns at a Lootbug Spawn Rate of 1. Stats/Lootbugs gives the same
   * 20 minutes as the Lootbug Spawn Rate Multiplier's Base.
   */
  spawnIntervalSeconds: Positive,
});
export type LootbugConstants = typeof LootbugConstants.Type;

/** Most of a reward one frog of each size gives, whatever the multipliers. */
const LootfrogCap = Schema.Struct({ base: Count, big: Count, massive: Count });

/** One Lootfrog base reward, rolled by weight; the amount is uniform in `min..max`. */
export const LootfrogReward = Schema.Struct({
  id: EntityId,
  resource: Schema.NonEmptyString,
  min: Count,
  max: Count,
  weight: Count,
  /** `null`: no cap. */
  cap: Schema.NullOr(LootfrogCap),
}).check(
  Schema.makeFilter((r) =>
    r.min <= r.max ? undefined : 'min must not exceed max',
  ),
);
export type LootfrogReward = typeof LootfrogReward.Type;

export const LootfrogConstants = Schema.Struct({
  /** Base Golden / Big / Massive Lootfrog Multipliers. */
  goldenMultiplierBase: Positive,
  bigMultiplierBase: Positive,
  massiveMultiplierBase: Positive,
  /** Chance a frog is on fire (the Flaming Hat frog, which always gives card shards). */
  flamingHatChance: Positive,
  /** Chance an ordinary frog gives a misc-card shard. */
  otherFrogCardShardChance: Positive,
});
export type LootfrogConstants = typeof LootfrogConstants.Type;
