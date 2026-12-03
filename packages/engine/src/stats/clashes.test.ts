import { Effect } from 'effect';
import { describe, expect, it } from 'vitest';
import { parseExport } from '../profile/export';
import ownerExport from '../profile/fixtures/owner-v2.2.52.json' with { type: 'json' };
import { statClashes } from './clashes';

const clashesWith = (changes: Record<string, unknown>) =>
  statClashes(
    Effect.runSync(
      parseExport(
        JSON.stringify({
          ...ownerExport,
          stats: { ...ownerExport.stats, ...changes },
        }),
      ),
    ).stats,
  );

describe('statClashes', () => {
  it("finds none in the owner's v2.2.52 export", () => {
    expect(clashesWith({})).toEqual([]);
  });

  it('gives the exported value and the one its sources give', () => {
    // 10.5 and 0.425 in the fixture.
    expect(
      clashesWith({
        bomb_cherry3x_chance: 11,
        bar_upgrade_cost_reduction: 0.425 * (1 + 1e-12),
      }),
    ).toEqual([{ key: 'bomb_cherry3x_chance', exported: 11, evaluated: 10.5 }]);
  });

  it('gives a stat whose sources overflow', () => {
    const { challenge_upgrades_array, contracts_array } = ownerExport.stats;
    // Bar Upgrade Cost's sources: the challenge reward at 0, the contract upgrade at 7.
    const clashes = clashesWith({
      challenge_upgrades_array: challenge_upgrades_array.with(0, 1e200),
      contracts_array: contracts_array.with(7, 1e200),
    });
    expect(clashes).toContainEqual({
      key: 'bar_upgrade_cost_reduction',
      exported: 0.425,
      evaluated: Infinity,
    });
  });

  it('compares a stat that is 0 at its sources or in the export', () => {
    expect(clashesWith({ elixir_crit_chance: 5 })).toEqual([
      { key: 'elixir_crit_chance', exported: 5, evaluated: 0 },
    ]);
    expect(clashesWith({ ores_per_screen: 0 })).toEqual([
      { key: 'ores_per_screen', exported: 0, evaluated: 12 },
    ]);
  });
});
