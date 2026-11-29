import type { ItemUpgrade, Relic, Sticker } from '@aiom/data';
import { offlineData } from '@aiom/data';

const { offlineConstants } = offlineData;

/** A sticker's bonus for `count` stickers: count × perSticker, up to its max (Stickers). */
export function stickerBonus(sticker: Sticker, count: number): number {
  return Math.min(count * sticker.perSticker, sticker.max);
}

/**
 * What an item upgrade adds at `level` (a per-level upgrade) or tier `level` (one with a gain
 * per tier), up to its cap (Items).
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

/**
 * Stars gained offline: spawned × auto-catch chance (0–1). A wished star keeps all of it; a
 * followed star loses 20 % per locked floor of the star; with neither, each star on the floor
 * gives 1/5 (Offline).
 */
export function offlineStars(
  spawned: number,
  autoCatch: number,
  mode: 'wished' | 'followed' | 'none',
  lockedFloors = 0,
): number {
  const base = spawned * autoCatch;
  switch (mode) {
    case 'wished':
      return base;
    case 'followed':
      return (
        base *
        Math.max(0, 1 - offlineConstants.lockedFloorStarPenalty * lockedFloors)
      );
    case 'none':
      return base * offlineConstants.unfollowedStarShare;
  }
}
