import { Schema } from 'effect';
import { StatEffect } from '../schema/stat';

const Count = Schema.Int.check(Schema.isGreaterThanOrEqualTo(1));
const ObeliskLevel = Schema.Int.check(
  Schema.isBetween({ minimum: 1, maximum: 75 }),
);

/**
 * One reward slot of an Obelisk level:
 * - `item`: `amount` of an item, chest, sticker or Skill Point, named by its wiki image.
 * - `stat`: a permanent stat bonus, at level 1.
 * - `buff`: a timed buff, named as the wiki labels it (multiplier included), for `hours`.
 */
export const ObeliskRewardSlot = Schema.Union([
  Schema.Struct({
    kind: Schema.Literal('item'),
    item: Schema.NonEmptyString,
    amount: Count,
  }),
  Schema.Struct({ kind: Schema.Literal('stat'), effect: StatEffect }),
  Schema.Struct({
    kind: Schema.Literal('buff'),
    buff: Schema.NonEmptyString,
    hours: Schema.Finite.check(Schema.isGreaterThan(0)),
  }),
]);
export type ObeliskRewardSlot = typeof ObeliskRewardSlot.Type;

/** What defeating Obelisk `obelisk` gives, besides +1 Obelisk level and +5 level cap. */
export const ObeliskReward = Schema.Struct({
  obelisk: ObeliskLevel,
  gems: Count,
  rewards: Schema.Tuple([ObeliskRewardSlot, ObeliskRewardSlot]),
});
export type ObeliskReward = typeof ObeliskReward.Type;

/** Column of the Obelisk "Unlocks" table an entry comes from. */
export const ObeliskUnlockKind = Schema.Literals([
  'menu',
  'workshop',
  'drone',
  'skill',
  'contract',
  'other',
]);
export type ObeliskUnlockKind = typeof ObeliskUnlockKind.Type;

/** Something that unlocks at Obelisk level `obelisk`, by its wiki name. */
export const ObeliskUnlock = Schema.Struct({
  obelisk: ObeliskLevel,
  kind: ObeliskUnlockKind,
  name: Schema.NonEmptyString,
});
export type ObeliskUnlock = typeof ObeliskUnlock.Type;
