import { Schema } from 'effect';
import { WikiEffect } from '../schema/effect';
import { EntityId } from '../schema/id';
import { Requirement } from '../schema/requirement';

/** One World Upgrade (Upgrades "World Upgrades"). */
export const WorldUpgrade = Schema.Struct({
  /** From the page anchor: `Upgrades_W1_PickaxeDamage_1` → `w1_pickaxe_damage_1`. */
  id: EntityId,
  /** The page anchor other pages link to (`Upgrades#<anchor>`). */
  anchor: Schema.NonEmptyString,
  /** The world tab, or absent for the all-world Upgrade Pickaxe. */
  world: Schema.optionalKey(
    Schema.Int.check(Schema.isBetween({ minimum: 1, maximum: 4 })),
  ),
  /** Bonus per level. Upgrade Pickaxe has none: its base damage is a formula. */
  effects: Schema.optionalKey(Schema.NonEmptyArray(WikiEffect)),
  /** Including the cap increases from the level 75 and level 160 upgrades. */
  maxLevel: Schema.Int.check(Schema.isGreaterThanOrEqualTo(1)),
  /** Player level needed (`Level >= N`). */
  requirement: Requirement,
  /** What each level costs, e.g. `Obsidian Bar` + `Gold Coin`; absent where the page says varies. */
  costResources: Schema.optionalKey(
    Schema.NonEmptyArray(Schema.NonEmptyString),
  ),
});
export type WorldUpgrade = typeof WorldUpgrade.Type;
