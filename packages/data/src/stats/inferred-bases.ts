import type { WikiSource } from '../schema/source';
import type { StatListing } from '../schema/stat-listing';
import type { StatScope } from './keys';

/*
 * Listing bases the wiki's Stats pages don't state but two exports that agree prove (D75; D64:
 * check against a pair of exports). The engine uses one only where the listing has no `base`.
 *
 * Sources: "Guides/Working With ExportStats/example.json" rev 26131 (v2.2.20,
 * https://shminer.miraheze.org/w/index.php?oldid=26131, fetched 2026-12-30), and the owner's
 * v2.2.52 export (packages/engine/src/profile/fixtures/owner-v2.2.52.json).
 */
export const inferredBasesSources: readonly WikiSource[] = [
  {
    page: 'Guides/Working With ExportStats/example.json',
    revid: 26131,
    permalink: 'https://shminer.miraheze.org/w/index.php?oldid=26131',
    fetched: '2026-12-30',
    gameVersion: '2.2.20',
  },
];

/**
 * A base for the listing of stat `listing` in package `scope`, with the arithmetic that proves it.
 * The field is not `stat`: the entry names a listing, not a source line (`statLabels`).
 */
export interface InferredBase {
  readonly listing: string;
  readonly scope: StatScope;
  readonly base: NonNullable<StatListing['base']>;
  readonly evidence: string;
}

export const inferredBases: readonly InferredBase[] = [
  {
    // Stats/Pickaxe rev 29802 gives Ultra and Omega Crit Damage "Base: 3x", Super Crit Damage none.
    listing: 'Pickaxe Super Crit Damage',
    scope: 'upgrades',
    base: { value: 2, unit: 'x' },
    evidence:
      'example.json rev 26131 and the owner v2.2.52 export: 5.46 with the challenge reward at 3 ' +
      '(1.3) and the World 1 upgrade at 11 (2.1): 5.46 = 2 × 1.3 × 2.1',
  },
];
