import { Schema } from 'effect';
import { Requirement } from '../schema/requirement';
import { EntityId } from '../schema/wiki';

const Count = Schema.Int.check(Schema.isGreaterThanOrEqualTo(0));
const Positive = Schema.Finite.check(Schema.isGreaterThan(0));
const Day = Schema.Struct({
  month: Schema.Int.check(Schema.isBetween({ minimum: 1, maximum: 12 })),
  day: Schema.Int.check(Schema.isBetween({ minimum: 1, maximum: 31 })),
});
const Amount = Schema.Struct({
  resource: Schema.NonEmptyString,
  amount: Positive,
});

/** A yearly event and the days it runs (inclusive). */
export const EventSeason = Schema.Struct({
  id: EntityId,
  name: Schema.NonEmptyString,
  start: Day,
  end: Day,
});
export type EventSeason = typeof EventSeason.Type;

/** The reward for reaching `wave`: an amount of a resource, or the season's skin. */
export const EventWaveReward = Schema.Struct({
  wave: Schema.Int.check(Schema.isGreaterThan(0)),
  reward: Schema.Union([
    Schema.Struct({ kind: Schema.Literal('resource'), ...Amount.fields }),
    Schema.Struct({
      kind: Schema.Literal('skin'),
      name: Schema.NonEmptyString,
    }),
  ]),
});
export type EventWaveReward = typeof EventWaveReward.Type;

/** One effect of an event upgrade level, on the event's own combat stats, in `unit`. */
const EventEffect = Schema.Struct({
  stat: Schema.NonEmptyString,
  gain: Schema.Finite,
  unit: Schema.Literals(['%', 'x', '']),
});

/** An event upgrade; `tier` is `gem` or the currency tier 1–4. */
export const EventUpgrade = Schema.Struct({
  id: EntityId,
  tier: Schema.Union([
    Schema.Literal('gem'),
    Schema.Int.check(Schema.isBetween({ minimum: 1, maximum: 4 })),
  ]),
  name: Schema.NonEmptyString,
  effects: Schema.NonEmptyArray(EventEffect),
  /** Max level before upgrade-cap upgrades and prestige ranks. */
  baseMaxLevel: Schema.Int.check(Schema.isGreaterThan(0)),
  /** Event prestige rank that unlocks it. */
  prestigeRequired: Count,
  /** Gem damage and health: +1 max level per prestige rank. */
  maxLevelPerPrestigeRank: Schema.optionalKey(Positive),
  /** Gem event speed: +1 max level per `ranks` prestige ranks, up to `max`. */
  maxLevelPerPrestigeRanks: Schema.optionalKey(
    Schema.Struct({ ranks: Positive, max: Positive }),
  ),
  /** `false`: the tier's upgrade-cap upgrade does not raise this one. */
  raisedByTierCaps: Schema.optionalKey(Schema.Literal(false)),
  currency: Schema.NonEmptyString,
});
export type EventUpgrade = typeof EventUpgrade.Type;

/** An Emporium offer; `price` is fixed, else the cost rises (`emporiumCosts[id]`). */
export const EmporiumOffer = Schema.Struct({
  id: EntityId,
  item: Amount,
  stock: Schema.Int.check(Schema.isGreaterThan(0)),
  price: Schema.optionalKey(Amount),
  requirement: Schema.optionalKey(Requirement),
});
export type EmporiumOffer = typeof EmporiumOffer.Type;

export const EventMonsterScaling = Schema.Struct({
  stat: Schema.Literals([
    'max_hp',
    'attack_damage',
    'attack_speed',
    'crit_chance',
    'crit_damage',
  ]),
  base: Positive,
  perWave: Positive,
});
export type EventMonsterScaling = typeof EventMonsterScaling.Type;

export const EventConstants = Schema.Struct({
  playerBaseMaxHp: Positive,
  playerBaseAttackDamage: Positive,
  /** Max health and damage bonus per prestige rank before Prestige Bonus upgrades. */
  prestigeStep: Positive,
  firstPrestigeWave: Positive,
  wavesPerPrestigeRank: Positive,
  monstersPerWave: Positive,
  /** Wave rewards multiply by this per World Monument built, except these resources and skins. */
  monumentRewardMultiplier: Positive,
  monumentExcludedResources: Schema.Array(Schema.NonEmptyString),
  /** Floors for monster stats after debuff upgrades. */
  monsterMinDamage: Positive,
  monsterMinCritDamage: Positive,
  monsterMinAttackSpeed: Positive,
});
export type EventConstants = typeof EventConstants.Type;
