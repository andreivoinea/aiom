import { Schema } from 'effect';
import { Requirement } from '../schema/requirement';
import { StatEffect } from '../schema/stat';
import { EntityId } from '../schema/id';

const Positive = Schema.Finite.check(Schema.isGreaterThan(0));

/**
 * One item effect at level 1. Where the wiki gives a range, `effect.gain` is its low end and
 * `maxGain` its high end (raised by `itemUpgrades`); a stale range is left out (Rainbow Lollipop's,
 * see `items`). A `permanentCap` marks a permanent effect that stacks per item used up to that
 * total gain.
 */
export const ItemEffect = Schema.Struct({
  effect: StatEffect,
  maxGain: Schema.optionalKey(Schema.Finite),
  permanentCap: Schema.optionalKey(Positive),
});
export type ItemEffect = typeof ItemEffect.Type;

/**
 * An instant gain when the item is used; `maxAmount` is the high end of a range. `perBomb`: each
 * bomb refills up to `amount` charges, never past its capacity (Charge Magnet), not one pool.
 */
const ItemGrant = Schema.Struct({
  resource: Schema.NonEmptyString,
  amount: Positive,
  maxAmount: Schema.optionalKey(Positive),
  perBomb: Schema.optionalKey(Schema.Literal(true)),
  /**
   * The game version that introduced this grant, newer than the page's `gameVersion` tag
   * (Time-Turner's 5 Gifts since 2.2.29). Older values are not stored (D36).
   */
  since: Schema.optionalKey(
    Schema.String.check(Schema.isPattern(/^\d+\.\d+\.\d+$/)),
  ),
});

export const Item = Schema.Struct({
  id: EntityId,
  name: Schema.NonEmptyString,
  tier: Schema.Int.check(Schema.isBetween({ minimum: 1, maximum: 4 })),
  effects: Schema.Array(ItemEffect),
  grants: Schema.Array(ItemGrant),
  /** An action the item performs that is not a stat or a resource. */
  special: Schema.optionalKey(EntityId),
  /**
   * When using the item has an effect. Used while unmet, it is used up with no effect or grant
   * (Frogurt before OB 70); holding it has no requirement. Absent: always.
   */
  useRequirement: Schema.optionalKey(Requirement),
  /** Base buff seconds before Item Duration and game speed; `null` for instant items. */
  duration: Schema.NullOr(Positive),
  /** Percent chance to get this item from an Item Chest (rounded up by the wiki). */
  chestChance: Schema.optionalKey(Positive),
});
export type Item = typeof Item.Type;

/** A golden variant; it replaces `item` in the bag once unlocked. */
export const GoldenItem = Schema.Struct({
  id: EntityId,
  name: Schema.NonEmptyString,
  /** `items` id it replaces. */
  item: EntityId,
  unlockMenu: Schema.NonEmptyString,
  unlockSource: Schema.NonEmptyString,
  effects: Schema.Array(ItemEffect),
});
export type GoldenItem = typeof GoldenItem.Type;

/**
 * An upgrade that adds to an item's effect: `gain` per level (one value) or per tier (several,
 * e.g. a card's tiers), in `unit` (`%`, `x` or plain), up to `cap` in total. The Aphrodite Idol's
 * `Rainbow Lollipop Effect` multiplies instead: the lollipop's shown effects (+3%, 3.00x) times
 * 1 + the bonus (engine `itemEffectTimesUpgrade`).
 */
export const ItemUpgrade = Schema.Struct({
  /** `items` id. */
  item: EntityId,
  source: Schema.NonEmptyString,
  /** What the upgrade raises, as the wiki words it (`EXP Gain`, `Damage Multi`, `Sushi Ticks`). */
  target: Schema.NonEmptyString,
  gain: Schema.NonEmptyArray(Positive),
  unit: Schema.Literals(['%', 'x', '']),
  cap: Positive,
});
export type ItemUpgrade = typeof ItemUpgrade.Type;

/** A sticker: each one adds `perSticker` to `stat` (in `unit`), up to `max`. */
export const Sticker = Schema.Struct({
  id: EntityId,
  name: Schema.NonEmptyString,
  stat: Schema.NonEmptyString,
  unit: Schema.Literals(['%', '']),
  perSticker: Positive,
  max: Positive,
  /** Absent: unlocked from the start. */
  unlock: Schema.optionalKey(Requirement),
});
export type Sticker = typeof Sticker.Type;

export const OfflineMultiplier = Schema.Struct({
  system: Schema.NonEmptyString,
  multiplier: Positive,
});
export type OfflineMultiplier = typeof OfflineMultiplier.Type;

export const OfflineConstants = Schema.Struct({
  /** Most hours of offline gains, without and with Founder. */
  maxHours: Positive,
  maxHoursFounder: Positive,
  itemChestsPerHour: Positive,
  relicChestsPerHour: Positive,
  /** Chest rate multiplier from the Chronokeeper skill. */
  chronokeeperChestMultiplier: Positive,
});
export type OfflineConstants = typeof OfflineConstants.Type;
