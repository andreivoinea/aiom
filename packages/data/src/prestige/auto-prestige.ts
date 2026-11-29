// Extracted from the wiki dump by aiom-wiki/tools/wp-b2/obelisk_prestige.py (outside git).

import type { WikiSource } from '../schema/source';

export const sources: readonly WikiSource[] = [
  {
    page: 'Prestige',
    revid: 29989,
    permalink: 'https://shminer.miraheze.org/w/index.php?oldid=29989',
    fetched: '2026-11-28',
    gameVersion: '2.2.25',
  },
];

/** Auto-Prestige interval options in seconds (Prestige "Auto-Prestige"). */
export const autoPrestigeIntervals: readonly number[] = [
  10, 15, 20, 25, 30, 35, 40, 45, 50, 55, 60, 90, 120, 180, 240, 300, 360, 420,
  600,
];
