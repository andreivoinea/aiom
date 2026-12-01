import {
  applyImport,
  arrayViews,
  emptyProfile,
  loadProfile,
  parseExport,
} from '@aiom/engine';
import { Effect } from 'effect';
import { describe, expect, it } from 'vitest';
import { petArt } from './petArt';

describe('petArt', () => {
  it('has art for every pet', () => {
    const now = new Date('2026-12-01T00:00:00Z');
    const parsed = Effect.runSync(
      parseExport(
        JSON.stringify({
          version: 'v2.2.52',
          time: 46000,
          stats: { pet_array: Array.from({ length: 16 }, () => 1) },
        }),
      ),
    );
    const [view] = arrayViews(
      loadProfile(applyImport(emptyProfile(now), parsed, now)),
    );
    const ids = view?.groups.flatMap((group) => group.entries.map((e) => e.id));
    expect(ids).toHaveLength(16);
    expect(ids?.filter((id) => petArt[id] === undefined)).toEqual([]);
  });
});
