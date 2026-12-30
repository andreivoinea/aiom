import { founderData } from '@aiom/data';
import { Effect, Schema } from 'effect';
import { describe, expect, it } from 'vitest';
import { ExportStats, parseExport } from '../profile/export';
import ownerExport from '../profile/fixtures/owner-v2.2.52.json' with { type: 'json' };
import {
  applyImport,
  effectiveStats,
  emptyProfile,
  loadProfile,
  setManualStat,
} from '../profile/profile';
import { explainStat, explainStats, staleInputs } from './explain';
import { storeLines } from './store-lines';

const owner = Effect.runSync(parseExport(JSON.stringify(ownerExport))).stats;
const withStats = (changes: Record<string, unknown>): ExportStats =>
  Schema.decodeUnknownSync(ExportStats)({ ...owner, ...changes });
/**
 * The owner's export with `imported` added to it and `entered` set by hand, as the app merges them,
 * and the ids whose effective value is the player's entry (D15).
 */
function profileOf(
  imported: Record<string, unknown>,
  entered: Record<string, boolean>,
) {
  const now = new Date('2026-12-30T00:00:00.000Z');
  const text = JSON.stringify({
    ...ownerExport,
    stats: { ...ownerExport.stats, ...imported },
  });
  let profile = applyImport(
    emptyProfile(now),
    Effect.runSync(parseExport(text)),
    now,
  );
  for (const [id, value] of Object.entries(entered)) {
    profile = Effect.runSync(setManualStat(profile, id, value, now));
  }
  // The graph reads what survived the import and the load, not the input it was given.
  const loaded = loadProfile(profile);
  const effective = effectiveStats(loaded);
  const manual = Object.entries(effective).flatMap(([id, stat]) =>
    stat.source === 'manual' ? [[id, stat.value] as const] : [],
  );
  return {
    stats: Schema.decodeUnknownSync(ExportStats)({
      ...loaded.export?.stats,
      ...Object.fromEntries(manual),
    }),
    entered: new Set(manual.map(([id]) => id)),
    effective,
  };
}
const lineOf = (source: string, stats: ExportStats) =>
  storeLines(stats).find((line) => line.source === source);

describe('gem upgrades', () => {
  it('reads Items Contained In Chests from gem_upgrades_array[2]: 1 + 14 = 15', () => {
    // Chests rev 39209: 1 item per chest to start; the owner's gem upgrade is at 14.
    expect(explainStat('chest_items_bonus', owner).check).toEqual({
      status: 'verified',
    });
  });

  it('compounds Chest Meter Fill Rate: 5x per level is 5^14 at level 14', () => {
    // Store rev 31921: 5x per level (multiplicative).
    const store = explainStat('chest_meter_multi', owner).menus.find(
      (m) => m.menu === 'Store',
    );
    expect(store?.part?.value).toBe(5 ** 14);
  });

  it('reads an upgrade of an undecided pair only while both entries agree', () => {
    // [0] and [4] are the two base 10 upgrades, in an order no export shows yet.
    const differ = withStats({ gem_upgrades_array: [19, 14, 14, 11, 18, 11] });
    expect(lineOf('gem_upgrade_pickaxe_damage', differ)?.level).toBeUndefined();
    expect(lineOf('gem_upgrade_banked_freebie_cap', differ)?.level).toBe(11);
    expect(lineOf('gem_upgrade_pickaxe_damage', owner)?.level).toBe(19);
  });
});

describe('purchases the export lacks', () => {
  it('leaves Instant Refresh Chance 1 short, which the Bigger Banker’s Bundle gives', () => {
    // Store rev 31921: Bigger Banker's Bundle, Freebie Instant Refresh +1%.
    expect(explainStat('freebie_refresh_chance', owner).check).toEqual({
      status: 'partial',
      residual: { amount: 1 },
    });
    const bought = withStats({ bigger_bankers_bundle: true });
    expect(explainStat('freebie_refresh_chance', bought).check).toEqual({
      status: 'verified',
    });
  });

  it('flags a purchase entered wrong once a stat it feeds mismatches', () => {
    const { stats, entered } = profileOf({}, { bigger_bankers_bundle: false });
    expect(explainStat('freebie_refresh_chance', stats).check).toMatchObject({
      status: 'mismatch',
    });
    expect(staleInputs(explainStats(stats), entered)).toContainEqual({
      manual: 'bigger_bankers_bundle',
      keys: expect.arrayContaining(['freebie_refresh_chance']) as unknown,
    });
  });

  it('flags no purchase the export supplies, even where a stat it feeds mismatches', () => {
    // A newer export with the field: the game's value, not the player's input (D15).
    const { stats, entered, effective } = profileOf(
      { bigger_bankers_bundle: false },
      {},
    );
    expect(effective.bigger_bankers_bundle?.source).toBe('export');
    expect(entered.has('bigger_bankers_bundle')).toBe(false);
    expect(explainStat('freebie_refresh_chance', stats).check).toMatchObject({
      status: 'mismatch',
    });
    expect(
      staleInputs(explainStats(stats), entered).map((input) => input.manual),
    ).not.toContain('bigger_bankers_bundle');
  });

  it('proves a pack not bought: Triple Frog Chance 0 has no room for Frog Frenzy’s +3%', () => {
    // Store rev 31921: Frog Frenzy Bundle, Triple Frog Chance +3%.
    const check = (frog: boolean) =>
      explainStat(
        'lootfrog_triple_spawn_chance',
        withStats({ frog_frenzy_bundle: frog }),
      ).check.status;
    expect([check(false), check(true)]).toEqual(['verified', 'mismatch']);
  });

  it('raises a Founder perk by perTier for every later tier: tier 13 gives the page’s column', () => {
    // Founder rev 32612: each perk's value at tier 13.
    const top = withStats({ founder_tier: 13 });
    for (const tier of founderData.founderTiers) {
      const line = lineOf(`founder_tier_${String(tier.tier)}`, top);
      const value =
        line !== undefined && 'value' in line.effect
          ? line.effect.value
          : undefined;
      expect([tier.tier, line?.level, value]).toEqual([
        tier.tier,
        1,
        tier.atTier13,
      ]);
    }
    // Tier 5 reached: tier 3's 10x Craft Chance is 2 + 1 × 2 later tiers; tier 6 isn't reached.
    const fifth = withStats({ founder_tier: 5 });
    const craft = lineOf('founder_tier_3', fifth);
    expect([craft?.level, craft?.effect]).toMatchObject([1, { value: 4 }]);
    expect(lineOf('founder_tier_6', fifth)?.level).toBe(0);
    // No tier 14 or -1 exists: every perk is still read, at an unknown level, not tier 13's
    // value or more, nor a known 0.
    for (const outside of [14, -1]) {
      const stats = withStats({ founder_tier: outside });
      for (const tier of founderData.founderTiers) {
        const line = lineOf(`founder_tier_${String(tier.tier)}`, stats);
        expect([outside, tier.tier, line !== undefined, line?.level]).toEqual([
          outside,
          tier.tier,
          true,
          undefined,
        ]);
      }
    }
    const none = withStats({ founder_tier: 0 });
    expect(lineOf('founder_tier_1', none)?.level).toBe(0);
    expect(lineOf('founder_tier_1', owner)?.level).toBeUndefined();
  });

  it('reads a perk: 2x Bar Income doubles the Store menu of Bar Output', () => {
    // Store rev 31921: Perks, 2x Bar Income.
    const store = explainStat(
      'bar_output_multi',
      withStats({ perk_2x_bar_income: true }),
    ).menus.find((m) => m.menu === 'Store');
    expect(store?.part?.value).toBe(2);
  });

  it('reads the Founders Bundle: Freebie Pack Cooldown -1 minute is -60 seconds', () => {
    // Store rev 31921: Founders Bundle, Freebie Pack Cooldown Minutes -1.
    const store = explainStat(
      'freebie_cooldown_seconds',
      withStats({ founders_bundle: true }),
    ).menus.find((m) => m.menu === 'Store');
    expect(store?.part?.value).toBe(-60);
  });
});
