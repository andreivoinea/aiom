import { Schema } from 'effect';
import { EntityId } from '../schema/id';
import { StatEffect } from '../schema/stat';

/** An amount of one resource (gems, a bar, a vein, a star). */
export const ResourceAmount = Schema.Struct({
  resource: Schema.NonEmptyString,
  amount: Schema.Finite.check(Schema.isGreaterThan(0)),
});
export type ResourceAmount = typeof ResourceAmount.Type;

const Costs = Schema.NonEmptyArray(ResourceAmount);

/** Statue states after building; the export stores them as 1, 2 and 3 (0 = not built). */
export const StatueState = Schema.Literals(['normal', 'gilded', 'platinized']);
export type StatueState = typeof StatueState.Type;

/**
 * One line of a statue's bonuses: a stat effect at level 1, scaled by `per` when set (World 4
 * statues: per World 4 statue, per gilded World 4 statue, per skin owned), or an unlock.
 */
export const StatueBonus = Schema.Union([
  Schema.Struct({
    effect: StatEffect,
    per: Schema.optionalKey(
      Schema.Literals(['W4 Statue', 'W4 Gilded Statue', 'Skin Owned']),
    ),
  }),
  Schema.Struct({ unlocks: Schema.NonEmptyString }),
]);
export type StatueBonus = typeof StatueBonus.Type;

const Bonuses = Schema.NonEmptyArray(StatueBonus);

/** One Construct statue. Each state's bonuses replace the previous state's. */
export const Statue = Schema.Struct({
  /** `statue_of_<name>`. */
  id: EntityId.check(Schema.isPattern(/^statue_of_/)),
  /** 1–27, the number in the statue's wiki image names. */
  number: Schema.Int.check(Schema.isBetween({ minimum: 1, maximum: 27 })),
  world: Schema.Literals([1, 3, 4]),
  /** Export key of its state, `statue_<0-8>_set<1-3>` (set 1 = World 1, 2 = World 3, 3 = World 4). */
  exportKey: Schema.String.check(Schema.isPattern(/^statue_[0-8]_set[1-3]$/)),
  name: Schema.NonEmptyString,
  /** The community member who designed it. */
  designer: Schema.NonEmptyString,
  bonuses: Schema.Struct({
    normal: Bonuses,
    gilded: Bonuses,
    platinized: Schema.optionalKey(Bonuses),
  }),
});
export type Statue = typeof Statue.Type;

/** Cost of the `number`-th statue of a world reaching `state` (which statue is random). */
export const StatueCost = Schema.Struct({
  world: Schema.Literals([1, 3, 4]),
  state: StatueState,
  number: Schema.Int.check(Schema.isBetween({ minimum: 1, maximum: 9 })),
  costs: Costs,
});
export type StatueCost = typeof StatueCost.Type;

/** One Construct research row for a vein; `index` is its row in the Research table. */
export const VeinResearch = Schema.Struct({
  index: Schema.Int.check(Schema.isGreaterThanOrEqualTo(0)),
  /** Bucket:Costs `source_id`, e.g. `StoneVeinResearch` (unlock) or `StoneVein2x` (spawn rate). */
  sourceId: Schema.NonEmptyString,
  /** The floors package's vein id, e.g. `stone_vein`. */
  vein: EntityId,
  costs: Costs,
});
export type VeinResearch = typeof VeinResearch.Type;

/** The monument that unlocks `world`. */
export const Monument = Schema.Struct({
  world: Schema.Literals([2, 3, 4]),
  costs: Costs,
});
export type Monument = typeof Monument.Type;
