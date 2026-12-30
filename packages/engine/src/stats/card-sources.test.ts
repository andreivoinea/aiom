import { cards, cardTierStat } from '@aiom/data';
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
    .map(({ effect, level, manual, unknown }) => ({
      stat: effect.stat,
      value: 'value' in effect ? effect.value : undefined,
      level,
      manual,
      ...(unknown === undefined ? {} : { unknown }),
    }));

describe('cardLines', () => {
  it('reads a legendary fish card from the export, its tier’s own value', () => {
    // Cards/Card Effects/Legendary Fish rev 26717: Cthulhu Divine Relics Cap +1 / +2 / +4.
    const tiers = [0, 1, 2].map(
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
    ]);
  });

  it('tags no legendary fish line as a manual input: the export holds their tiers', () => {
    const stats = withStats({
      fishing_legendary_card_levels_array: Array.from({ length: 11 }, () => 2),
      ...Object.fromEntries(
        cards
          .filter((card) => card.category === 'pet')
          .map((card) => [cardTierStat(card), 2]),
      ),
    });
    const fish = cardLines(stats).filter((line) =>
      line.source.endsWith('_legendary_fish'),
    );
    expect(fish).toHaveLength(12);
    expect(fish.filter((line) => line.manual !== undefined)).toEqual([]);
    // Rainbow Floor Multi's Cards menu: the trout from the export, the Leprechaun pet card entered.
    const sources = explainStat('rainbow_floor_multi', stats).menus.find(
      (m) => m.menu === 'Cards',
    )?.sources;
    expect(sources).toContainEqual({
      id: 'rainbow_trout_legendary_fish',
      level: 1,
    });
    expect(sources).toContainEqual({
      id: 'leprechaun_pet',
      level: 1,
      manual: 'card_leprechaun_pet',
    });
  });

  it('leaves a legendary fish card’s polychrome unknown: Polychrome Fish Card Multi may raise it', () => {
    // Stats/Cards-Unlisted rev 28838 lists Polychrome Fish Card Multi; whether it applies to
    // legendary fish cards is unproven.
    const line = linesOf(
      'cthulhu_legendary_fish',
      withStats({ fishing_legendary_card_levels_array: [0, 0, 0, 0, 0, 3] }),
    )[0];
    expect(line?.level).toBeUndefined();
    expect(line?.unknown).toBe(
      'its polychrome value may be raised by a stat not read yet',
    );
  });

  it('says why a present tier has no value, and keeps the missing-level text for an absent one', () => {
    // Cards/Card Effects/Pets rev 26714: Axolotl Bar Craft Cost; Stats/Crafting lists it under Cards.
    const cardsMenu = (stats: ExportStats) =>
      explainStat('bar_craft_cost_multi', stats).menus.find(
        (m) => m.menu === 'Cards',
      )?.unknown;
    expect(cardsMenu(withStats({ card_axolotl_pet: 4 }))).toEqual([
      'axolotl_pet: its infernal tier scales with every infernal card owned, not read yet',
    ]);
    expect(cardsMenu(owner)).toEqual([
      "axolotl_pet: the player's state has no level for it",
    ]);
  });

  it('leaves a line the data marks multiply unknown when owned (D64), not an added %', () => {
    // Cards/Card Effects/Misc rev 30373: Lute Rainbow Floor Multi +3% / +6% / +10%, marked op=mul
    // by User:Painezor/Cards/data rev 29771.
    const lute = (tier: number) =>
      linesOf('lute_misc', withStats({ card_lute_misc: tier })).map(
        (line) => line.level,
      );
    expect([0, 1, 2, 3].map(lute)).toEqual([
      [0],
      [undefined],
      [undefined],
      [undefined],
    ]);
    const menu = explainStat(
      'rainbow_floor_multi',
      withStats({ card_lute_misc: 2 }),
    ).menus.find((m) => m.menu === 'Cards');
    expect(menu?.unknown).toContain(
      'lute_misc: "Rainbow Floor Multi" is marked multiply: whether it adds within its menu is unproven (D64)',
    );
  });

  it('keeps a card line whose stat has no Cards menu blocking the stat', () => {
    // Cards/Card Effects/Pets rev 26714: Crab Bomb Capacity +5% / +10% / +15%. Bomb Capacity's
    // listing (Stats/Bombs rev 30608) has no Cards menu: the line can't join it.
    const node = explainStat('bomb_capacity', withStats({ card_crab_pet: 2 }));
    expect(node.check).toEqual({ status: 'unknown' });
    expect(node.blocked).toContain(
      'crab_pet: "Bomb Capacity" is a % line on a flat stat',
    );
    expect(node.menus.map((m) => m.menu)).not.toContain('Cards');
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
    expect(
      staleInputs(explainStats(stats), new Set(['card_axolotl_pet'])),
    ).toContainEqual({
      manual: 'card_axolotl_pet',
      keys: ['bar_craft_cost_multi'],
    });
  });

  it('flags an entered card tier, not one an export supplies (D15)', () => {
    // The same wrong tier: entered by the player it is flagged; from an export that holds the
    // key (`effectiveStats` source `export`) it is not, as the export is right (D62).
    const explained = explainStats(
      withStats({ ...implied, card_axolotl_pet: 2 }),
    );
    expect(staleInputs(explained, new Set(['card_axolotl_pet']))).toEqual([
      { manual: 'card_axolotl_pet', keys: ['bar_craft_cost_multi'] },
    ]);
    expect(staleInputs(explained, new Set())).toEqual([]);
  });
});
