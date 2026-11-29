import { Schema } from 'effect';
import { EntityId } from '../schema/id';
import { StatEffect } from '../schema/stat';

const Positive = Schema.Int.check(Schema.isGreaterThanOrEqualTo(1));

export const ChallengeTier = Schema.Literals(['regular', 'extreme', 'divine']);
export type ChallengeTier = typeof ChallengeTier.Type;

/** One challenge. Finishing every challenge of a tier unlocks the next tier. */
export const Challenge = Schema.Struct({
  /** `<tier>_<number>`, from the Challenges anchor `<Tier>Tier_<number>`. */
  id: EntityId.check(Schema.isPattern(/^(regular|extreme|divine)_\d+$/)),
  tier: ChallengeTier,
  /** Number within its tier. */
  number: Positive,
  /** Number across all tiers (1–100), as the in-game Stats page counts. */
  statsNumber: Positive,
  /** The task as the game names it, without the wiki's hints. */
  task: Schema.NonEmptyString,
});
export type Challenge = typeof Challenge.Type;

/** One challenge reward (upgrade bought with the tier's coins). Effects are per level. */
export const ChallengeReward = Schema.Struct({
  /** `<tier>_<name>`, from the Challenges anchor `<Tier>Reward_<Name>`. */
  id: EntityId.check(Schema.isPattern(/^(regular|extreme|divine)_/)),
  /** Bucket `challenge_rewards` source id (User:Painezor/challengeTest), `<Tier>:<name>`. */
  sourceId: Schema.NonEmptyString,
  /** Index in the export's `challenge_upgrades_array`. */
  jsonIndex: Schema.Int.check(Schema.isGreaterThanOrEqualTo(0)),
  tier: ChallengeTier,
  name: Schema.NonEmptyString,
  maxLevel: Positive,
  /** Coins of the tier per level. */
  coinCost: Positive,
  /** Challenges of the tier to complete before the first level can be bought. */
  minChallenges: Positive,
  effects: Schema.Array(StatEffect),
  /** The effects scale with this count too (Module:StatSource `per`). */
  per: Schema.optionalKey(
    Schema.Literals([
      'Challenge Complete',
      'Skill-Tree Node Unlocked',
      'Obelisk Level',
    ]),
  ),
  /** The item or spell the reward unlocks. */
  unlocks: Schema.optionalKey(Schema.NonEmptyString),
});
export type ChallengeReward = typeof ChallengeReward.Type;
