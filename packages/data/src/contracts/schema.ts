import { Schema } from 'effect';
import { CostSpecShape } from '../schema/cost';
import { StatEffect } from '../schema/stat';

/** One Contract upgrade. Effects are per level; levels cost Contract Points. */
export const ContractUpgrade = Schema.Struct({
  /** `w<world>_<name>`, from the Contracts anchor `Upgrades_W<world>_<Name>`. */
  id: Schema.String.check(Schema.isPattern(/^w[1-4]_[a-z0-9_]+$/)),
  world: Schema.Literals([1, 2, 3, 4]),
  name: Schema.NonEmptyString,
  /** Max level before the Contract Upgrade Cap increase. */
  baseMaxLevel: Schema.Int.check(Schema.isGreaterThanOrEqualTo(1)),
  /** Obelisk level the Contracts article lists ("OB Min"), when it lists one. */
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
