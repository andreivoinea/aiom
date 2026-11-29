import { Schema } from 'effect';
import { describe, expect, it } from 'vitest';
import { StatListing } from '../schema/stat-listing';
import { WikiSource } from '../schema/source';
import { cards, cardsSources } from './cards';
import { Card, CardCategory, type CardEffect } from './schema';
import { cardStatListings, cardStatListingsSources } from './stats';

const card = (id: string): Card => {
  const found = cards.find((c) => c.id === id);
  if (found === undefined) throw new Error(`no card ${id}`);
  return found;
};
const line = (
  stat: string,
  value: number,
  unit: '' | '%' | 'x' | 's',
  gilded: number,
  polychrome: number,
  operator: '' | '+' | 'x' = '+',
): CardEffect => ({
  effect: { stat, operator, value, unit },
  gilded,
  polychrome,
});

describe('cards', () => {
  it('decodes every table and source', () => {
    Schema.decodeUnknownSync(Schema.Array(Card))(cards);
    Schema.decodeUnknownSync(Schema.Array(StatListing))(cardStatListings);
    Schema.decodeUnknownSync(Schema.Array(WikiSource))([
      ...cardsSources,
      ...cardStatListingsSources,
    ]);
  });

  it('lists every Card Costs row plus Pet Pet, with unique ids', () => {
    // Cards/Card Costs/* rows; Pet Pet is on Cards/Card Effects/Misc rev 30373 only.
    const counts = Object.fromEntries(
      CardCategory.literals.map((c) => [
        c,
        cards.filter((x) => x.category === c).length,
      ]),
    );
    expect(counts).toEqual({
      ore: 86,
      bar: 86,
      vein: 21,
      star: 23,
      fish: 44,
      legendary_fish: 11,
      bomb: 13,
      pet: 16,
      drone: 11,
      misc: 50,
      arch: 28,
      essence: 4,
      rune: 5,
      spell: 13,
      orb: 6,
    });
    expect(new Set(cards.map((c) => c.id)).size).toBe(cards.length);
    expect(new Set(cards.map((c) => c.sourceId)).size).toBe(cards.length);
  });

  it('indexes each category once per position', () => {
    for (const category of CardCategory.literals) {
      const indices = cards
        .filter((c) => c.category === category && c.index !== undefined)
        .map((c) => c.index);
      expect(new Set(indices).size, category).toBe(indices.length);
    }
    // No index on the wiki: essences, runes, orbs (no index field) and Pet Pet (no data row).
    expect(cards.filter((c) => c.index === undefined).map((c) => c.id)).toEqual(
      [
        'pet_pet_misc',
        'soft_essence',
        'dense_essence',
        'jagged_essence',
        'necrotic_essence',
        'ash_rune',
        'brine_rune',
        'chasm_rune',
        'drift_rune',
        'echo_rune',
        'white_orb',
        'green_orb',
        'purple_orb',
        'orange_orb',
        'red_orb',
        'yellow_orb',
      ],
    );
    expect(
      cards
        .filter((c) => c.entity === undefined)
        .every((c) => c.category === 'misc'),
    ).toBe(true);
  });

  it('keys cards by the entity ids of their packages', () => {
    expect(card('neopolium_ore')).toMatchObject({
      index: 85,
      entity: 'neopolium',
    });
    expect(card('neopolium_bar')).toMatchObject({ entity: 'neopolium_bar' });
    expect(card('bear_drone')).toMatchObject({ index: 0, entity: 'bomb_bear' });
    expect(card('happy_bot_pet')).toMatchObject({
      index: 8,
      entity: 'happy_bot',
    });
    expect(card('t4_dirt_arch')).toMatchObject({
      sourceId: 'T4Dirt Arch Card',
      name: 'Tier 4 Dirt',
      index: 21,
      entity: 't4_dirt',
    });
    expect(card('guppy_fish').sourceId).toBe('Guppy Fish Card');
    expect(card('relic_misc').index).toBe(38);
  });

  it('gives resource cards their category effect', () => {
    // Cards rev 32773 General tab: Ore/Star/Fish Gain 1.50x, 2x, 4x.
    expect(card('tin_ore').effects).toEqual([
      line('Tin Ore Gain', 1.5, 'x', 2, 4, ''),
    ]);
    // Cards/Card Effects/Stars rev 31606 writes `Aries Star Gain`.
    expect(card('aries_star').effects).toEqual([
      line('Aries Star Gain', 1.5, 'x', 2, 4, ''),
    ]);
    expect(card('dark_matter_blackdragon_fish').effects).toEqual([
      line('Dark Matter Blackdragon Fish Gain', 1.5, 'x', 2, 4, ''),
    ]);
  });

  it('takes the subpage rows the Cards article transcludes', () => {
    // Cards/Card Effects/Pets rev 26714 and Misc rev 30373.
    expect(card('rabbit_pet').effects).toEqual([
      line('Contract Upgrade Cost Reduction', 0.94, '', 0.88, 0.8, 'x'),
    ]);
    expect(card('store_misc').effects).toEqual([
      line('Freebie Timer', -2, 's', -4, -6),
    ]);
    // The article's Buns card is Pet Quest Req; the data page's older Pet Level Up Chance line
    // moved to the new Pet Pet card (D10).
    expect(card('buns_misc').effects).toEqual([
      { ...line('Pet Quest Req', -1, '%', -2, -4), since: '2.2.50' },
    ]);
    expect(card('pet_pet_misc').effects).toEqual([
      line('Pet Level Up Chance', 1, '%', 2, 4),
    ]);
    expect(card('blackened_basker_legendary_fish').effects).toEqual([
      line('Super Stonks Chance', 0.15, '%', 0.3, 0.6),
    ]);
  });

  it('marks what v2.2.50 introduced (D36, Update:V2.2.50 rev 30526)', () => {
    // The Cards article is tagged 2.2.23; 2.2.50 gave Buns the new Pet Quest Req stat and added
    // Pet Pet with Buns' old effect.
    expect(card('buns_misc').effects.map((e) => e.since)).toEqual(['2.2.50']);
    expect(
      cards.filter((c) => c.since !== undefined).map((c) => [c.id, c.since]),
    ).toEqual([['pet_pet_misc', '2.2.50']]);
    expect(
      cards
        .filter((c) => c.effects.some((e) => e.since !== undefined))
        .map((c) => c.id),
    ).toEqual(['buns_misc']);
  });

  it('splits combined lines as the data page does', () => {
    expect(card('dwarf_pet').effects).toEqual([
      line('Pickaxe Super Crit Chance', 3, '%', 6, 10),
      line('Pickaxe Ultra Crit Chance', 3, '%', 6, 10),
    ]);
    expect(card('radioactive_slug_legendary_fish').effects).toEqual([
      line('Bomb Damage', 300, '%', 500, 1100),
      line('Experience Gain', 300, '%', 500, 1100),
    ]);
    // Arch cards: `-10% Health, +10% Exp/Loot`, `20%`, `35-50%` (base 35%).
    expect(card('t1_divine_arch').effects).toEqual([
      line('Health', -10, '%', -20, -35),
      line('Exp', 10, '%', 20, 35),
      line('Loot', 10, '%', 20, 35),
    ]);
    // Bombs: the data page's lines for `50% to Gain 2x`, `2x`, `3x`.
    expect(card('veinmorpher_bomb').effects).toEqual([
      line('Bomb Recharge Bonus Chance', 50, '%', 100, 100),
      line('Bomb Recharge Bonus Count', 1, '', 1, 2),
    ]);
  });

  it('keeps the data page multiply hint and fixes the listed typos', () => {
    expect(card('galactic_void_portal_misc').effects).toEqual([
      {
        ...line('Galactic Void Portal Multi', 8, '%', 16, 24),
        stacking: 'multiply',
      },
    ]);
    // D29: `+0.40x` / `+0.60x` break the row's `%`; the rune rows each name their rune.
    expect(card('massive_lootfrog_misc').effects).toEqual([
      line('Massive Lootfrog Chance', 0.2, '%', 0.4, 0.6),
    ]);
    expect(card('echo_rune').effects).toEqual([
      line('Echo Rune Craft Multiplier', 15, '%', 30, 50),
    ]);
  });

  it('lists the polychrome card multiplier stats', () => {
    // Stats/Cards-Unlisted rev 28838.
    expect(cardStatListings.map((s) => s.stat)).toEqual([
      'Polychrome Ore Card Multi',
      'Polychrome Bar Card Multi',
      'Polychrome Fish Card Multi',
      'Polychrome Orb Card Multi',
      'Polychrome Rune Card Multi',
      'Polychrome Star Card Multi',
      'Polychrome Vein Card Multi',
    ]);
    expect(cardStatListings[0]?.base).toEqual({ value: 4, unit: 'x' });
  });
});
