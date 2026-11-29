import { Schema } from 'effect';
import { CostSpecShape } from '../schema/cost';
import { EntityId } from '../schema/id';
import { StatEffect } from '../schema/stat';

/** One Contract upgrade. Effects are per level; levels cost Contract Points. */
export const ContractUpgrade = Schema.Struct({
  /** `w<world>_<name>`, from the Contracts anchor `Upgrades_W<world>_<Name>`. */
  id: EntityId.check(Schema.isPattern(/^w[1-4]_/)),
  /**
   * Index in the export's `contracts_array`: the Contracts page order. No page states it; the
   * example export fits it (no level above its cap, 19 of 34 at it).
   */
  jsonIndex: Schema.Int.check(Schema.isGreaterThanOrEqualTo(0)),
  world: Schema.Literals([1, 2, 3, 4]),
  name: Schema.NonEmptyString,
  /** Max level before the Contract Upgrade Cap increase. */
  baseMaxLevel: Schema.Int.check(Schema.isGreaterThanOrEqualTo(1)),
  /**
   * Obelisk level from which it can be bought, when the Contracts article lists one ("OB Min"). W4
   * Rainbow Vein Multiplier is 64, not the article's 62: Obelisk "Unlocks" puts it at the World 4
   * Monument (OB64).
   */
  minObelisk: Schema.optionalKey(
    Schema.Int.check(Schema.isGreaterThanOrEqualTo(1)),
  ),
  effects: Schema.NonEmptyArray(StatEffect),
  /** The effects scale with this count too (Module:StatSource `per`). */
  per: Schema.optionalKey(Schema.Literal('Contract Complete')),
  /** Contracts cost table; its `maxLevel` is the wiki's rendered cap, see `contractCapIncrease`. */
  cost: CostSpecShape,
});
export type ContractUpgrade = typeof ContractUpgrade.Type;
