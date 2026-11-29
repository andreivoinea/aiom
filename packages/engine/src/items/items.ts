import type { ItemUpgrade, Relic, Sticker } from '@aiom/data';
import { offlineData } from '@aiom/data';
import { effectAt, type StatEffect, type StatSource } from '../core/stat';

const { offlineConstants } = offlineData;

/** A sticker's bonus for `count` stickers: count × perSticker, up to its max (Stickers). */
export function stickerBonus(sticker: Sticker, count: number): number {
  return Math.min(count * sticker.perSticker, sticker.max);
}

/**
 * What an item upgrade adds at `level` (a per-level upgrade) or tier `level` (one with a gain
 * per tier), up to its cap (Items). The Aphrodite Idol's `Rainbow Lollipop Effect` is a factor,
 * not an addition: apply it with `itemEffectTimesUpgrade`.
 */
export function itemUpgradeBonus(upgrade: ItemUpgrade, level: number): number {
  if (level <= 0) return 0;
  const { gain } = upgrade;
  const bonus =
    gain.length === 1
      ? gain[0] * level
      : (gain[Math.min(level, gain.length) - 1] ?? 0);
  return Math.min(bonus, upgrade.cap);
}

/**
 * An item effect times a factor upgrade: the effect's source at level 1 (`effectAt`) times 1 + the
 * upgrade's capped bonus at `level` (`itemUpgradeBonus`). Only the Aphrodite Idol's `Rainbow
 * Lollipop Effect` works this way, with `level` = idols owned (Archaeology "1.002x"): Rainbow
 * Lollipop's +3% chance and 3.00x multi become 3 × 2.72 = 8.16 at 860 idols (Items) and 3 × 4.72
 * = 14.16 at 1,860, not 3 + 3.72. Other upgrades add `itemUpgradeBonus` to the effect. A
 * non-finite `level` throws a RangeError, as in `effectAt`.
 */
export function itemEffectTimesUpgrade(
  effect: StatEffect,
  upgrade: ItemUpgrade,
  level: number,
): StatSource {
  if (!Number.isFinite(level)) {
    throw new RangeError(`level ${String(level)} must be finite`);
  }
  const source = effectAt(effect, 1);
  if (source === undefined) {
    throw new Error(`${effect.stat} has no source at level 1`);
  }
  return {
    ...source,
    value: source.value * (1 + itemUpgradeBonus(upgrade, level)),
  };
}

/** Relics that count toward a relic's effect: those owned, up to its cap (Chests). */
export function relicLevel(relic: Relic, owned: number): number {
  return Math.min(owned, relic.cap ?? Infinity);
}

/** Offline hours that give gains: 12, or 24 with Founder (Offline). */
export function offlineHours(hours: number, founder: boolean): number {
  const cap = founder
    ? offlineConstants.maxHoursFounder
    : offlineConstants.maxHours;
  return Math.min(Math.max(hours, 0), cap);
}

/** Expected Item and Relic Chests from `hours` offline, doubled by Chronokeeper (Offline). */
export function offlineChests(
  hours: number,
  chronokeeper: boolean,
): { readonly itemChests: number; readonly relicChests: number } {
  const factor = chronokeeper
    ? offlineConstants.chronokeeperChestMultiplier
    : 1;
  return {
    itemChests: hours * offlineConstants.itemChestsPerHour * factor,
    relicChests: hours * offlineConstants.relicChestsPerHour * factor,
  };
}

/**
 * Offline uses a crit's expected value: 1 + p(m − 1) for chance `p` (0–1) of multiplier `m`
 * (Offline).
 */
export function offlineCritMultiplier(
  chance: number,
  multiplier: number,
): number {
  return 1 + chance * (multiplier - 1);
}

/**
 * Chance of the single offline roll for a rare drop: the amount collected offline over the
 * drop's odds (1 in `odds`), at most 1 (Offline).
 */
export function offlineDropChance(collected: number, odds: number): number {
  return Math.min(collected / odds, 1);
}
