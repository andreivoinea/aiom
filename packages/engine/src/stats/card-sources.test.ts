import { Effect, Schema } from 'effect';
import { describe, expect, it } from 'vitest';
import { ExportStats, parseExport } from '../profile/export';
import ownerExport from '../profile/fixtures/owner-v2.2.52.json' with { type: 'json' };
import { cardLines } from './card-sources';
import { explainStat, explainStats, staleInputs } from './explain';

const owner = Effect.runSync(parseExport(JSON.stringify(ownerExport))).stats;
const withStats = (changes: Record<string, unknown>): ExportStats =>
  Schema.decodeUnknownSync(ExportStats)({ ...owner, ...changes });
const linesOf = (card: string, stats: ExportStats) =>
  cardLines(stats)
    .filter((line) => line.source === card)
    .map(({ effect, level, manual }) => ({
      stat: effect.stat,
      value: 'value' in effect ? effect.value : undefined,
      level,
      manual,
    }));

describe('cardLines', () => {
  it('reads a legendary fish card from the export, its tier’s own value', () => {
    // Cards/Card Effects/Legendary Fish rev 26717: Cthulhu Divine Relics Cap +1 / +2 / +4.
    const tiers = [0, 1, 2, 3].map(
      (tier) =>
        linesOf(
          'cthulhu_legendary_fish',
          withStats({
            fishing_legendary_card_levels_array: [0, 0, 0, 0, 0, tier],
          }),
        )[0],
    );
    expect(tiers.map((line) => [line?.value, line?.level])).toEqual([
      [1, 0],
      [1, 1],
      [2, 1],
      [4, 1],
    ]);
    expect(tiers[0]?.manual).toBeUndefined();
  });

  it('reads a pet card from its manual stat; its infernal line counts nothing below infernal', () => {
    // Cards/Card Effects/Pets rev 26714: Axolotl Bar Craft Cost -3% / -6% / -10%, infernal Bar
    // Output Multi +4%.
    expect(linesOf('axolotl_pet', withStats({ card_axolotl_pet: 3 }))).toEqual([
      {
        stat: 'Bar Craft Cost',
        value: -10,
        level: 1,
        manual: 'card_axolotl_pet',
      },
      {
        stat: 'Bar Output Multi',
        value: 4,
        level: 0,
        manual: 'card_axolotl_pet',
      },
    ]);
  });

  it('leaves the infernal tier, a raised polychrome tier and a missing tier unknown', () => {
    const levels = (card: string, stats: ExportStats) =>
      linesOf(card, stats).map((line) => line.level);
    expect(levels('axolotl_pet', withStats({ card_axolotl_pet: 4 }))).toEqual([
      undefined,
      undefined,
    ]);
    expect(levels('axolotl_pet', owner)).toEqual([undefined, undefined]);
    // Stats/Cards-Unlisted rev 28838: Polychrome Rune Card Multi raises rune cards' polychrome.
    expect(levels('ash_rune', withStats({ card_ash_rune: 3 }))).toEqual([
      undefined,
    ]);
    expect(levels('ash_rune', withStats({ card_ash_rune: 2 }))).toEqual([1]);
  });
});

describe('Cards menu on the owner fixture', () => {
  // The three stats whose only open menu is Cards, with the tiers their residuals imply:
  // Bar Craft Cost 0.9 is Axolotl's polychrome -10% (Cards/Card Effects/Pets rev 26714); Massive
  // Lootfrog Chance 0 means no Massive Lootfrog card, which gives +0.2% at its lowest tier
  // (Cards/Card Effects/Misc rev 30373); Elixir Crit Multi factor 1 means the Elixir Drone card is
  // not infernal, the only tier with an Elixir Crit Multi line (Cards/Card Effects/Drones rev 26716).
  const implied = {
    card_axolotl_pet: 3,
    card_massive_lootfrog_misc: 0,
    card_elixir_drone: 3,
  };

  it('verifies them with the tiers the residuals imply', () => {
    const stats = withStats(implied);
    for (const key of [
      'bar_craft_cost_multi',
      'lootfrog_massive_chance',
      'elixir_crit_multi',
    ]) {
      expect([key, explainStat(key, stats).check]).toEqual([
        key,
        { status: 'verified' },
      ]);
    }
  });

  it('flags a card tier that makes a mismatch as possibly out of date', () => {
    // Gilded Axolotl is -6%: 0.5327532 × 0.94 ≠ the exported 0.47947788.
    const stats = withStats({ ...implied, card_axolotl_pet: 2 });
    expect(explainStat('bar_craft_cost_multi', stats).check).toMatchObject({
      status: 'mismatch',
    });
    expect(staleInputs(explainStats(stats))).toContainEqual({
      manual: 'card_axolotl_pet',
      keys: ['bar_craft_cost_multi'],
    });
  });
});
