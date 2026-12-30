import { manualStatDefinitions, statues } from '@aiom/data';
import { Effect, Schema } from 'effect';
import { describe, expect, it } from 'vitest';
import { ExportStats, parseExport } from '../profile/export';
import ownerExport from '../profile/fixtures/owner-v2.2.52.json' with { type: 'json' };
import { artifactLines } from './artifact-lines';
import { explainStat, explainStats, staleInputs } from './explain';

const owner = Effect.runSync(parseExport(JSON.stringify(ownerExport))).stats;
const withStats = (changes: Record<string, unknown>): ExportStats =>
  Schema.decodeUnknownSync(ExportStats)({ ...owner, ...changes });

describe('artifactLines', () => {
  it('reads every artifact from a Prestige manual stat', () => {
    const prestige = new Set(
      manualStatDefinitions
        .filter((d) => d.category === 'Prestige')
        .map((d) => d.id),
    );
    for (const line of artifactLines(owner)) {
      expect([line.source, prestige.has(line.manual ?? '')]).toEqual([
        line.source,
        true,
      ]);
    }
  });

  it('gets Free Craft Chance 32 from T1 Free Craft Chance at 16, its cap', () => {
    // Prestige rev 29989: +2% per level, base cap 10; the owner's artifact_cap_increase is 6.
    // Free Craft Chance has no other source, so the residual is the artifact's.
    expect(explainStat('free_craft_chance', owner).check).toEqual({
      status: 'partial',
      residual: { amount: 32 },
    });
    const at = (level: number) =>
      withStats({ artifact_t1_free_craft_chance: level });
    expect(explainStat('free_craft_chance', at(16)).check).toEqual({
      status: 'verified',
    });
    expect(explainStat('free_craft_chance', at(15)).check).toMatchObject({
      status: 'mismatch',
    });
    expect(staleInputs(explainStats(at(15)))).toContainEqual({
      manual: 'artifact_t1_free_craft_chance',
      keys: ['free_craft_chance'],
    });
  });

  it('counts a Tier 4 artifact per statue owned, a gilded one as 2', () => {
    // Prestige rev 29989: Pickaxe Damage Per Statue Owned; a gilded statue counts 2.
    const [first, ...rest] = statues;
    const stats = withStats({
      ...Object.fromEntries(rest.map((s) => [s.exportKey, 0])),
      ...(first === undefined ? {} : { [first.exportKey]: 2 }),
      artifact_t4_pickaxe_per_statue: 3,
    });
    const line = artifactLines(stats).find(
      (l) => l.source === 't4_pickaxe_damage_per_statue_owned',
    );
    expect(line?.level).toBe(6);
  });
});
