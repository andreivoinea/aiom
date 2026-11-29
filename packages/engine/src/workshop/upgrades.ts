import type { WorkshopUpgrade } from '@aiom/data';

/**
 * A Workshop upgrade's max level: its base max level plus the player's Workshop Upgrade Cap
 * increase (Template:GetWorkshopCap rev 18530, Module:Workshop rev 32225). One-time purchases
 * stay at 1. Pass `@aiom/data`'s `workshopCapIncrease` for the cap the wiki renders. Throws a
 * RangeError unless `increase` is an integer ≥ 0.
 */
export function workshopMaxLevel(
  upgrade: Pick<WorkshopUpgrade, 'baseMaxLevel'>,
  increase: number,
): number {
  if (!Number.isInteger(increase) || increase < 0) {
    throw new RangeError(
      `increase must be an integer of at least 0, got ${String(increase)}`,
    );
  }
  return upgrade.baseMaxLevel === 1 ? 1 : upgrade.baseMaxLevel + increase;
}
