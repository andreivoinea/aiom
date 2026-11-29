import { Schema } from 'effect';
import { CostSpecShape } from '../schema/cost';
import { EntityId } from '../schema/id';
import { StatEffect } from '../schema/stat';

/**
 * One Workshop upgrade. Effects are per level; levels cost three bars each. One-time
 * purchases (`baseMaxLevel` 1) never gain levels from the Workshop Upgrade Cap increase.
 */
export const WorkshopUpgrade = Schema.Struct({
  /** `w<world>_<name>`, from the Workshop anchor `Upgrades_W<world>_<Name>`. */
  id: Schema.String.check(Schema.isPattern(/^w[1-4]_[a-z0-9_]+$/)),
  /** Index in the export's `workshop_array`; differs from the game order in places. */
  jsonIndex: Schema.Int.check(Schema.isGreaterThanOrEqualTo(0)),
  world: Schema.Literals([1, 2, 3, 4]),
  name: Schema.NonEmptyString,
  /**
   * Obelisk level from which it can be bought: User:Painezor/Workshop's, which counts the World
   * Monument gate (OB42 for W3 Bomb Damage and Morph Chance, OB64 for W4 Pickaxe & Bomb Damage
   * and Starfruit; the Workshop article lists 40 / 40 / 62 / 63).
   */
  minObelisk: Schema.Int.check(Schema.isGreaterThanOrEqualTo(1)),
  /** Max level before the Workshop Upgrade Cap increase. */
  baseMaxLevel: Schema.Int.check(Schema.isGreaterThanOrEqualTo(1)),
  effects: Schema.Array(StatEffect),
  /** The bomb or spell a one-time purchase unlocks. */
  unlocks: Schema.optionalKey(Schema.NonEmptyString),
  /** The upgrade that must be bought first: the previous bomb unlock (Workshop footnote). */
  requires: Schema.optionalKey(EntityId),
  /** Workshop/Costs table; its `maxLevel` is the wiki's rendered cap, see `workshopCapIncrease`. */
  cost: CostSpecShape,
});
export type WorkshopUpgrade = typeof WorkshopUpgrade.Type;
