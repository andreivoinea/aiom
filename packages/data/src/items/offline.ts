import type { WikiSource } from '../schema/source';
import type { OfflineConstants, OfflineMultiplier } from './schema';

// Extracted from the Offline article.

export const source = {
  page: 'Offline',
  revid: 31039,
  permalink: 'https://shminer.miraheze.org/w/index.php?oldid=31039',
  fetched: '2026-11-28',
  gameVersion: '2.2.23',
} as const satisfies WikiSource;

/** Global multipliers on offline gains. */
export const offlineMultipliers = [
  { system: 'Ore Income', multiplier: 0.92 },
  { system: 'Bar Output', multiplier: 0.92 },
  { system: 'All Star Multiplier', multiplier: 0.85 },
  { system: 'Vein Income', multiplier: 0.85 },
] satisfies readonly OfflineMultiplier[];

export const offlineConstants = {
  maxHours: 12,
  maxHoursFounder: 24,
  itemChestsPerHour: 0.3,
  relicChestsPerHour: 0.1,
  chronokeeperChestMultiplier: 2,
  unfollowedStarShare: 0.2,
  lockedFloorStarPenalty: 0.2,
} satisfies OfflineConstants;
