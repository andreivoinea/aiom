import { Schema } from 'effect';
import { describe, expect, it } from 'vitest';
import { WikiSource } from '../schema/source';
import { challengeRewards, challenges, sources } from './challenges';
import { Challenge, ChallengeReward } from './schema';

const reward = new Map<string, ChallengeReward>(
  challengeRewards.map((r) => [r.id, r]),
);

describe('challenges data', () => {
  it('decodes with its schemas', () => {
    expect(() =>
      Schema.decodeUnknownSync(Schema.Array(WikiSource))(sources),
    ).not.toThrow();
    expect(() =>
      Schema.decodeUnknownSync(Schema.Array(Challenge))(challenges),
    ).not.toThrow();
    expect(() =>
      Schema.decodeUnknownSync(Schema.Array(ChallengeReward))(challengeRewards),
    ).not.toThrow();
  });

  it('numbers the 49 + 26 + 25 challenges 1–100 (Challenges rev 32089)', () => {
    const perTier = ['regular', 'extreme', 'divine'].map(
      (tier) => challenges.filter((c) => c.tier === tier).length,
    );
    expect(perTier).toEqual([49, 26, 25]);
    expect(challenges.map((c) => c.statsNumber)).toEqual(
      Array.from({ length: 100 }, (_, i) => i + 1),
    );
    expect(challenges.find((c) => c.id === 'extreme_1')?.statsNumber).toBe(50);
    expect(challenges.find((c) => c.id === 'regular_3')?.task).toBe(
      "Enter Code 'OSRS'",
    );
  });

  it('orders the 52 rewards as challenge_upgrades_array (18 + 9 + 25)', () => {
    expect(challengeRewards.map((r) => r.jsonIndex)).toEqual(
      Array.from({ length: 52 }, (_, i) => i),
    );
    expect(challengeRewards[18]?.tier).toBe('extreme');
    expect(challengeRewards[27]?.tier).toBe('divine');
  });

  it('keeps stated values (Challenges rev 32089)', () => {
    expect(reward.get('regular_obelisk_armor')).toMatchObject({
      sourceId: 'Regular:Obelisk Armor',
      maxLevel: 1,
      coinCost: 30,
      minChallenges: 20,
      // A reduction counts up: the example export reports `obelisk_armor_reduction: 0.12`.
      effects: [
        { stat: 'Obelisk Armor Reduction', operation: 'add', gain: 12 },
      ],
    });
    expect(reward.get('extreme_pickaxe_damage_per_obelisk_level')?.per).toBe(
      'Obelisk Level',
    );
    expect(
      reward.get('divine_dwarf_and_prism_drone_grade_cap')?.effects,
    ).toEqual([
      { stat: 'Dwarf Pet Cap', operation: 'add', gain: 5 },
      { stat: 'Prism Drone Grade Cap', operation: 'add', gain: 5 },
    ]);
    expect(reward.get('divine_draconic_hoard')?.unlocks).toBe('Draconic Hoard');
  });

  it('multiplies the remaining bar upgrade cost (example export rev 26131)', () => {
    // Slot 0 at level 3 is ×(1 - 0.05 × 3) = ×0.85 of the cost; with the Contract upgrade at
    // level 12 (×0.4) the export reports `bar_upgrade_cost_reduction: 0.34`.
    expect(reward.get('regular_bar_upgrade_costs')?.effects).toEqual([
      {
        stat: 'Bar Upgrade Cost Reduction',
        operation: 'multiply',
        group: 'Challenges',
        gain: -0.05,
      },
    ]);
  });

  it('targets Spell Power Multi with the Arcanist Spell Power reward (Stats/Arcanist rev 30619)', () => {
    expect(
      reward.get('divine_arcanist_spell_power')?.effects.map((e) => e.stat),
    ).toEqual(['Spell Power Multi']);
  });

  it('rejects a reward that costs no coins', () => {
    expect(() =>
      Schema.decodeUnknownSync(ChallengeReward)({
        ...challengeRewards[0],
        coinCost: 0,
      }),
    ).toThrow();
  });
});
