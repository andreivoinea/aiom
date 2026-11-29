import { type ContractUpgrade, contractCostReductionMax } from '@aiom/data';

/**
 * A Contract upgrade's max level: its base max level plus the player's Contract Upgrade Cap
 * Increase (Contracts rev 30728). Pass `@aiom/data`'s `contractCapIncrease` for the cap the
 * wiki renders. Throws a RangeError unless `increase` is an integer ≥ 0.
 */
export function contractMaxLevel(
  upgrade: Pick<ContractUpgrade, 'baseMaxLevel'>,
  increase: number,
): number {
  if (!Number.isInteger(increase) || increase < 0) {
    throw new RangeError(
      `increase must be an integer of at least 0, got ${String(increase)}`,
    );
  }
  return upgrade.baseMaxLevel + increase;
}

/**
 * Factor on a contract's bar requirement for a Contract Cost Reduction of `reduction` percent.
 * The reduction adds to the denominator (Stats/Contracts rev 30955): 100 / (100 + reduction),
 * so 50 % gives ×2/3 and never reaches 0. A reduction above `contractCostReductionMax`
 * (50,000 %, Contracts rev 30728) counts as that maximum. Throws a RangeError unless
 * `reduction` is finite and at least 0.
 */
export function contractBarRequirementFactor(reduction: number): number {
  if (!Number.isFinite(reduction) || reduction < 0) {
    throw new RangeError(
      `reduction must be finite and at least 0, got ${String(reduction)}`,
    );
  }
  return 100 / (100 + Math.min(reduction, contractCostReductionMax));
}
