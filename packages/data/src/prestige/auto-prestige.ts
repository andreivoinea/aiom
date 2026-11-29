// Extracted from the wiki dump by aiom-wiki/tools/wp-b2/obelisk_prestige.py (outside git).

import type { WikiSource } from '../schema/source';

export const sources = [
  {
    page: 'Prestige',
    revid: 29989,
    permalink: 'https://shminer.miraheze.org/w/index.php?oldid=29989',
    fetched: '2026-11-28',
    gameVersion: '2.2.25',
  },
] as const satisfies readonly WikiSource[];

/** Auto-Prestige interval options in seconds (Prestige "Auto-Prestige"). */
export const autoPrestigeIntervals = [
  10, 15, 20, 25, 30, 35, 40, 45, 50, 55, 60, 90, 120, 180, 240, 300, 360, 420,
  600,
] as const satisfies readonly number[];
