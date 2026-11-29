import { describe, expect, it } from 'vitest';
import { itemData } from '../items';
import { statScopes } from './keys';
import { statLabels } from './labels';

declare global {
  interface ImportMeta {
    /** Vite's `import.meta.glob`, which Vitest transforms: a loader per matching module. */
    glob: (pattern: string) => Record<string, () => Promise<unknown>>;
  }
}

/** Every data package's entry point by its dir (`../cards/index.ts` → `cards`). */
const entryPoints = new Map(
  Object.entries(import.meta.glob('../*/index.ts')).map(([path, load]) => [
    path.split('/')[1] ?? path,
    load,
  ]),
);

/** `<scope>|<label>` of every labelled line in the scope packages that passes `keep`. */
async function scopedLabels(
  keep: (line: ReturnType<typeof statLabels>[number]) => boolean,
): Promise<string[]> {
  const found: string[] = [];
  for (const scope of statScopes) {
    const load = entryPoints.get(scope);
    if (load === undefined) throw new Error(`no entry point for ${scope}`);
    const lines = statLabels(await load()).filter(keep);
    found.push(...lines.map((line) => `${scope}|${line.label}`));
  }
  return found.sort();
}

/** Dirs with an entry point but shared code, not game data; the registry generator skips them. */
const helpers = new Set(['notation', 'schema', 'stats']);

describe('stat labels', () => {
  it('has a scope for every data package: each dir with an entry point', () => {
    const dirs = [...entryPoints.keys()].filter((dir) => !helpers.has(dir));
    expect(dirs.sort()).toEqual([...statScopes].sort());
  });

  it('flags the lines whose bonus itemUpgrades owns (D34 (2))', async () => {
    // 17 itemUpgrades entries; Cassandra's Rock Cake raises two stats.
    expect(await scopedLabels((line) => line.itemUpgrade)).toEqual([
      'archaeology|Bomb Super Crit Chance',
      'archaeology|Bomb Ultra Crit Chance',
      'archaeology|Coal Production',
      'archaeology|Experience Gain',
      'archaeology|Fishing Drone Base Power',
      'archaeology|Game Speed',
      'archaeology|Golden Floor Multiplier',
      'archaeology|Golden Vein Multiplier',
      'archaeology|Lootbug Spawn Rate',
      'archaeology|Rainbow Lollipop Effect',
      'archaeology|Super Star Chance',
      'archaeology|Vein Income Multiplier',
      'cards|Sushi Ticks',
      'fishing|Lasagna Golden Ore Multiplier',
      'items|Sushi Fishing Ticks',
      'workshop|Hamburger Bonus',
      'workshop|Starfruit: All Star Multi',
      'workshop|Sushi Fishing Ticks',
    ]);
    expect(itemData.itemUpgrades).toHaveLength(17);
  });
});
