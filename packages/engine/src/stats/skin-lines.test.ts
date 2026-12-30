import { Effect, Schema } from 'effect';
import { describe, expect, it } from 'vitest';
import { ExportStats, parseExport } from '../profile/export';
import ownerExport from '../profile/fixtures/owner-v2.2.52.json' with { type: 'json' };
import { explainStat, explainStats, staleInputs } from './explain';
import { skinLines } from './skin-lines';

const owner = Effect.runSync(parseExport(JSON.stringify(ownerExport))).stats;
const withSkins = (owned: number): ExportStats =>
  Schema.decodeUnknownSync(ExportStats)({
    ...owner,
    miner_skins_owned: owned,
  });

describe('skinLines', () => {
  it('names each reward as the Stats pages do', () => {
    const names = new Map(
      skinLines(owner).map((line) => [line.source, line.names[0]]),
    );
    expect(
      [2, 3, 11, 12, 13, 21].map((n) => names.get(`skin_reward_${String(n)}`)),
    ).toEqual([
      '2nd Miner Skin Reward',
      '3rd Miner Skin Reward',
      '11th Miner Skin Reward',
      '12th Miner Skin Reward',
      '13th Miner Skin Reward',
      '21st Miner Skin Reward',
    ]);
  });

  it('leaves no room for the 6th reward: Lootbug Gem Price fits 0 to 5 skins, not 6', () => {
    // Skins rev 32935: 6 skins give Lootbug Gem Price -1. The owner's export has every other
    // source of lootbug_gem_cost_reduction (3), so the Skins menu must give nothing.
    expect(explainStat('lootbug_gem_cost_reduction', owner).check).toEqual({
      status: 'partial',
      residual: { amount: 0 },
    });
    for (const owned of [0, 5]) {
      expect(
        explainStat('lootbug_gem_cost_reduction', withSkins(owned)).check,
      ).toEqual({ status: 'verified' });
    }
    const six = withSkins(6);
    expect(explainStat('lootbug_gem_cost_reduction', six).check).toMatchObject({
      status: 'mismatch',
    });
    expect(
      staleInputs(explainStats(six), new Set(['miner_skins_owned'])),
    ).toContainEqual({
      manual: 'miner_skins_owned',
      keys: expect.arrayContaining(['lootbug_gem_cost_reduction']) as unknown,
    });
  });
});
