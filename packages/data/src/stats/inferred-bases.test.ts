import { Schema } from 'effect';
import { describe, expect, it } from 'vitest';
import { WikiSource } from '../schema/source';
import { StatListing } from '../schema/stat-listing';
import { inferredBases, inferredBasesSources } from './inferred-bases';

declare global {
  interface ImportMeta {
    /** Vite's `import.meta.glob`, which Vitest transforms: a loader per matching module. */
    glob: (pattern: string) => Record<string, () => Promise<unknown>>;
  }
}

const entryPoints = new Map(
  Object.entries(import.meta.glob('../*/index.ts')).map(([path, load]) => [
    path.split('/')[1] ?? path,
    load,
  ]),
);

const isListing = Schema.is(StatListing);

/** The listings in a package module, through its objects and arrays (namespace exports too). */
function listingsIn(
  value: unknown,
  seen = new WeakSet<object>(),
): StatListing[] {
  if (typeof value !== 'object' || value === null || seen.has(value)) {
    return [];
  }
  seen.add(value);
  if (isListing(value)) return [value];
  return Object.values(value).flatMap((child: unknown) =>
    listingsIn(child, seen),
  );
}

const listingsOf = async (scope: string): Promise<StatListing[]> => {
  const load = entryPoints.get(scope);
  if (load === undefined) throw new Error(`no entry point for ${scope}`);
  return listingsIn(await load());
};

describe('inferredBases', () => {
  it('cites its sources', () => {
    Schema.decodeUnknownSync(Schema.Array(WikiSource))(inferredBasesSources);
  });

  it('names, for each entry, one listing of its package that has no base of its own', async () => {
    // A base the wiki adds later must replace the entry, not double it.
    for (const { listing: stat, scope } of inferredBases) {
      const found = (await listingsOf(scope)).filter((l) => l.stat === stat);
      expect([stat, found.length]).toEqual([stat, 1]);
      expect([stat, found[0]?.base]).toEqual([stat, undefined]);
    }
  });

  it('finds the listings of a package that exports them in a namespace', async () => {
    // `export * as droneStats`: Stats/Drones rev 31215 lists Drone Exp Gain Multiplier.
    const stats = (await listingsOf('drones')).map((l) => l.stat);
    expect(stats).toContain('Drone Exp Gain Multiplier');
  });
});
