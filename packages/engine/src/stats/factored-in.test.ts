import type * as Chests from '@aiom/data/chests';
import { Effect } from 'effect';
import { expect, it, vi } from 'vitest';
import { parseExport } from '../profile/export';
import ownerExport from '../profile/fixtures/owner-v2.2.52.json' with { type: 'json' };
import { evaluateStat } from './stat-value';

// A file of its own: the mock replaces Stats/Chests for every test in the file. No page has a
// factored-in stat that has one itself, so All Stonks Multi gets Ultra Stonks Multiplier, which
// is factored into it (Stats/Chests rev 30618): a cycle.
vi.mock('@aiom/data/chests', async (importOriginal) => {
  const chests = await importOriginal<typeof Chests>();
  return {
    ...chests,
    chestStats: {
      ...chests.chestStats,
      chestStatMenus: chests.chestStats.chestStatMenus.map((listing) =>
        listing.stat === 'All Stonks Multi'
          ? { ...listing, factoredIn: ['Ultra Stonks Multiplier'] }
          : listing,
      ),
    },
  };
});

it('refuses a factored-in stat that has factored-in stats itself', () => {
  const owner = Effect.runSync(parseExport(JSON.stringify(ownerExport))).stats;
  expect(evaluateStat('ultra_stonks_multi', owner)).toEqual({
    key: 'ultra_stonks_multi',
    unresolved: [
      'All Stonks Multi is factored in, but has factored-in stats itself',
    ],
  });
});
