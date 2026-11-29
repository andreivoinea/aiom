import type { CardCategory, InfernalCardSet } from '@aiom/data';

function checkCount(name: string, value: number): void {
  if (!Number.isInteger(value) || value < 0) {
    throw new RangeError(`${name} ${String(value)} must be an integer ≥ 0`);
  }
}

/**
 * A category's infernal multiplier (Cards, Infernal Cards Multiplier):
 * (1 + setCount × setBonus + allCount × allBonus) × otherSources, where `setCount` counts the
 * category's infernal cards, `allCount` every infernal card owned and `otherSources` is the
 * Infernal Card Multiplier from other menus (1 without any).
 */
export function infernalCategoryMultiplier(
  set: InfernalCardSet,
  setCount: number,
  allCount: number,
  otherSources = 1,
): number {
  checkCount('setCount', setCount);
  checkCount('allCount', allCount);
  if (setCount > allCount) {
    throw new RangeError(
      `setCount ${String(setCount)} must not exceed allCount ${String(allCount)}`,
    );
  }
  if (!Number.isFinite(otherSources) || otherSources <= 0) {
    throw new RangeError(
      `otherSources ${String(otherSources)} must be a finite number above 0`,
    );
  }
  return (1 + setCount * set.setBonus + allCount * set.allBonus) * otherSources;
}

/**
 * An infernal card's bonus (Cards, Infernal Cards Multiplier): 1 + (bonus − 1) × multiplier, and
 * bonus × multiplier for legendary fish cards. `bonus` is the card's polychrome bonus, or the base
 * bonus of its own infernal line where it has one (`CardInfernalEffects`):
 * - a multiplier line (`Ore Gain 4x`): pass the multiplier (1.25 for 1.25x), get one back;
 * - an add line of any other category (`Bomb Recharge Speed +3.25%`, `Arch Flat Damage +20`):
 *   pass 1 + value (a percent as value / 100) and subtract 1 from the result;
 * - a legendary fish line, which always adds: pass the raw value and get the raw infernal value,
 *   no 1 + value (Cthulhu `Divine Relics Cap +4` at 3x → +12).
 *
 * An add line thus gets value × multiplier, as Module:Cards scales the raw polychrome gain.
 */
export function infernalCardBonus(
  category: CardCategory,
  bonus: number,
  categoryMultiplier: number,
): number {
  if (!Number.isFinite(bonus) || !Number.isFinite(categoryMultiplier)) {
    throw new RangeError('bonus and categoryMultiplier must be finite');
  }
  return category === 'legendary_fish'
    ? bonus * categoryMultiplier
    : 1 + (bonus - 1) * categoryMultiplier;
}
