import { Schema } from 'effect';
import { expect, it } from 'vitest';
import { WikiSource } from '../schema/source';
import { cards } from './cards';
import { CardCategory, CardCategoryTerms, CardTermsOverride } from './schema';
import {
  cardCategoryTerms,
  cardTermsOverrides,
  cardTermsSources,
} from './terms';

it('decodes the gilding and odds tables', () => {
  Schema.decodeUnknownSync(Schema.Array(CardCategoryTerms))(cardCategoryTerms);
  Schema.decodeUnknownSync(Schema.Array(CardTermsOverride))(cardTermsOverrides);
  Schema.decodeUnknownSync(Schema.Array(WikiSource))(cardTermsSources);
});

it('has one entry per category and overrides only for known cards', () => {
  expect(cardCategoryTerms.map((t) => t.category)).toEqual(
    CardCategory.literals,
  );
  const ids = new Set(cards.map((c) => c.id));
  const overridden = cardTermsOverrides.map((o) => o.card);
  expect(overridden.filter((id) => !ids.has(id))).toEqual([]);
  expect(new Set(overridden).size).toBe(overridden.length);
  // User:Painezor/Cards/data: per-card gilding for pets and drones, per-card odds for misc
  // cards and pets' infernal odds.
  const byCategory = (category: string) =>
    cardTermsOverrides.filter(
      (o) => cards.find((c) => c.id === o.card)?.category === category,
    ).length;
  expect(byCategory('pet')).toBe(16);
  expect(byCategory('drone')).toBe(11);
  expect(byCategory('misc')).toBe(50);
  expect(cardTermsOverrides.length).toBe(77);
});

it('gives every category a gilding cost', () => {
  // Cards/Card Costs/*: every category costs 25m gold; pets and drones price PP and gems per card.
  for (const terms of cardCategoryTerms) {
    expect(terms.gildingGold, terms.category).toEqual([
      { kind: 'constant', end: 0, value: 25_000_000 },
    ]);
    const perCard = terms.category === 'pet' || terms.category === 'drone';
    expect(terms.gildingGems === undefined, terms.category).toBe(perCard);
  }
});

it("prices pet gilding gems at 750 + 150·index, except Dino's stated 2300", () => {
  // Cards/Card Costs/Pets rev 30898: Crab 750 … Nagini 2,700 (index 0–13), Butterfly and Rhino
  // 125k. Dino (index 11) is 2,300 where the pattern gives 2,400; the data pages agree on 2,300
  // (kept, D29; in-game check pending).
  const pets = cards.filter((c) => c.category === 'pet');
  expect(pets.length).toBe(16);
  for (const c of pets) {
    const gems = cardTermsOverrides.find((o) => o.card === c.id)?.gildingGems;
    const big = c.id === 'butterfly_pet' || c.id === 'rhino_pet';
    const pattern = big ? 125_000 : 750 + 150 * (c.index ?? Number.NaN);
    expect(gems, c.id).toBe(c.id === 'dino_pet' ? 2300 : pattern);
  }
});

it('leaves Pet Pet gilding unknown rather than the misc category cost', () => {
  // Cards/Card Costs/Misc rev 30896 has no Pet Pet row: its gilding is unknown, not the
  // category's 25m / 250k / 1.5k. Its infernal shard is guaranteed (Cards rev 32773).
  expect(cardTermsOverrides.find((o) => o.card === 'pet_pet_misc')).toEqual({
    card: 'pet_pet_misc',
    gildingGold: null,
    gildingPrestigePoints: null,
    gildingGems: null,
    infernalOdds: 1,
  });
});

it('keeps the misc odds qualifiers', () => {
  // Cards rev 32773, Misc card odds: Vydn rolls once every 5 s before game speed; a Lootfrog,
  // Golden or Big Lootfrog wears a flame hat 1 in 100, and only those give an infernal shard.
  expect(
    cardTermsOverrides
      .filter((o) => o.rollSeconds !== undefined)
      .map((o) => [o.card, o.rollSeconds]),
  ).toEqual([['vydn_misc', 5]]);
  expect(
    cardTermsOverrides
      .filter((o) => o.infernalQualifierOdds !== undefined)
      .map((o) => [o.card, o.infernalQualifierOdds, o.infernalOdds]),
  ).toEqual([
    ['lootfrog_misc', 100, 1],
    ['golden_lootfrog_misc', 100, 1],
    ['big_lootfrog_misc', 100, 1],
  ]);
});
