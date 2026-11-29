import type { Bomb } from '@aiom/data';
import { roundHalfUp } from '../core/round';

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
  if (!Number.isFinite(count) || count < 0) {
    throw new RangeError(`count must be finite and >= 0, got ${String(count)}`);
  }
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
 * 100). `roll` is the gift's roll, which the page does not specify further.
 */
export function giftCherryCharges(
  obeliskLevel: number,
  roll: number,
  bombCap: number,
): number {
  return ((obeliskLevel - 36) / 6) * roll + roundHalfUp(bombCap / 100);
}

/**
 * Cherry charges from a Founder Supply Drop (Founder): Worlds Unlocked × Obelisk Level × 5, at
 * least 50.
 */
export function founderSupplyCherryCharges(
  worldsUnlocked: number,
  obeliskLevel: number,
): number {
  return Math.max(worldsUnlocked * obeliskLevel * 5, 50);
}
