import type { Bomb } from '@aiom/data';
import { roundHalfUp } from '../core/round';

function checkNonNegative(name: string, value: number): void {
  if (!Number.isFinite(value) || value < 0) {
    throw new RangeError(
      `${name} must be finite and >= 0, got ${String(value)}`,
    );
  }
}

/**
 * A bomb's damage multiplier: its base plus each `+Nx … Damage Multiplier per <thing>` line times
 * `count` of that thing (Gem Bomb +0.04x per gem owned, Infinity Bomb +0.010x per Infinity Bomb
 * fired), capped at `cap` (Bombs: every bomb multiplier is capped at 99999x).
 */
export function bombDamageMultiplier(
  bomb: Bomb,
  count: number,
  cap: number,
): number {
  checkNonNegative('count', count);
  checkNonNegative('cap', cap);
  const perCount = (bomb.perEffects ?? [])
    .filter(
      (e) =>
        e.operator === '+' &&
        e.unit === 'x' &&
        e.stat.endsWith('Damage Multiplier'),
    )
    .reduce((sum, e) => sum + e.value, 0);
  return Math.min(bomb.baseDamageMultiplier + perCount * count, cap);
}

/**
 * Cherry charges from a gift (Store "Gifts"): (Obelisk Level − 36) / 6 × roll + round(Bomb Cap /
 * 100). `roll` is the gift's roll, which the page does not specify further. Throws a RangeError
 * unless the Obelisk level is an integer >= 36 (below it the formula goes negative and the page
 * states no minimum, so we refuse rather than invent one) and the roll and Bomb Cap are finite
 * and >= 0.
 */
export function giftCherryCharges(
  obeliskLevel: number,
  roll: number,
  bombCap: number,
): number {
  if (!Number.isInteger(obeliskLevel) || obeliskLevel < 36) {
    throw new RangeError(
      `obeliskLevel must be an integer >= 36, got ${String(obeliskLevel)}`,
    );
  }
  checkNonNegative('roll', roll);
  checkNonNegative('bombCap', bombCap);
  return ((obeliskLevel - 36) / 6) * roll + roundHalfUp(bombCap / 100);
}
