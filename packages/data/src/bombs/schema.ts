import { Schema } from 'effect';
import { WikiEffect } from '../schema/effect';
import { EntityId } from '../schema/id';

const Positive = Schema.Finite.check(Schema.isGreaterThan(0));

/** A number a bomb's description states, e.g. D20 `refill_chance` 5%. */
export const BombMechanic = Schema.Struct({
  id: EntityId,
  value: Schema.Finite,
  unit: Schema.Literals(['', '%', 's', 'x']),
});
export type BombMechanic = typeof BombMechanic.Type;

export const Bomb = Schema.Struct({
  id: EntityId,
  /** Bucket:Bombs `source_id`, the in-game name. */
  sourceId: Schema.NonEmptyString,
  jsonIndex: Schema.Int.check(Schema.isGreaterThanOrEqualTo(0)),
  /** Seconds per charge before Bomb Recharge Speed. */
  baseCooldownSeconds: Positive,
  baseDamageMultiplier: Positive,
  /** `default`, or the `Page` / `Page#anchor` that unlocks the bomb. */
  unlock: Schema.NonEmptyString,
  /** Lines that set a stat's base, e.g. `Gem Bomb Gem Chance 3%`. */
  baseEffects: Schema.optionalKey(Schema.NonEmptyArray(WikiEffect)),
  /** Lines that count once per `per`, e.g. `+0.04x` per `Gems Owned`. */
  perEffects: Schema.optionalKey(Schema.NonEmptyArray(WikiEffect)),
  mechanics: Schema.optionalKey(Schema.NonEmptyArray(BombMechanic)),
  /** The golden version: what unlocks it and the lines it adds. */
  golden: Schema.optionalKey(
    Schema.Struct({
      unlockedBy: Schema.NonEmptyString,
      refs: Schema.NonEmptyArray(Schema.NonEmptyString),
      effects: Schema.NonEmptyArray(WikiEffect),
    }),
  ),
});
export type Bomb = typeof Bomb.Type;

/**
 * Battery and D20 Bomb recharges go to bombs by weight: `otherBomb` for each other unlocked bomb,
 * `self` for the recharging bomb, and `foundersBomb` for the Founders Bomb while the 2x Game Speed
 * buff has more than `foundersBuffDays` days left. Charges for a missing MEGABOMB or Transmuter
 * Bomb go to the first `redirectToFirst` bombs.
 */
export const BombRechargeWeights = Schema.Struct({
  otherBomb: Schema.Finite.check(Schema.isGreaterThanOrEqualTo(0)),
  self: Schema.Finite.check(Schema.isGreaterThanOrEqualTo(0)),
  foundersBomb: Schema.Finite.check(Schema.isGreaterThanOrEqualTo(0)),
  foundersBuffDays: Positive,
  redirectToFirst: Schema.Int.check(Schema.isGreaterThan(0)),
});
export type BombRechargeWeights = typeof BombRechargeWeights.Type;

export const BombFiringMode = Schema.Struct({
  id: EntityId,
  name: Schema.NonEmptyString,
  /** Seconds between bombs, where the mode fires on a timer. */
  intervalSeconds: Schema.optionalKey(Positive),
});
export type BombFiringMode = typeof BombFiringMode.Type;
