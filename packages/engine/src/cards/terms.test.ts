import {
  type Card,
  type CardCategoryTerms,
  cardCategoryTerms,
  cards,
  cardTermsOverrides,
} from '@aiom/data';
import { describe, expect, it } from 'vitest';
import { cardTerms, petCardChance } from './terms';

function card(id: string): Card {
  const found = cards.find((c) => c.id === id);
  if (found === undefined) throw new Error(`no card ${id}`);
  return found;
}

function termsOf(id: string) {
  const c = card(id);
  const category = cardCategoryTerms.find((t) => t.category === c.category);
  if (category === undefined) throw new Error(`no terms for ${c.category}`);
  return cardTerms(
    c,
    category,
    cardTermsOverrides.find((o) => o.card === id),
  );
}

describe('cardTerms', () => {
  it('prices gilding across the ore world boundaries', () => {
    // Cards/Card Costs/Ores rev 30893: Cranium (last World 1 ore) 250k PP, 300 gems; Pinnaclite
    // (last World 2 ore) 500 gems; Omeletite (first World 3 ore) 2.5t PP, 1.5k gems.
    expect(termsOf('cranium_ore')).toMatchObject({
      gildingGold: 25_000_000,
      gildingPrestigePoints: 250_000,
      gildingGems: 300,
    });
    expect(termsOf('pinnaclite_bar').gildingGems).toBe(500);
    expect(termsOf('omeletite_ore')).toMatchObject({
      gildingPrestigePoints: 2.5e12,
      gildingGems: 1500,
    });
    // Cards/Card Costs/Veins rev 30899: Candyland Vein 12.5m PP, 2.5m gems.
    expect(termsOf('candyland_vein')).toMatchObject({
      gildingPrestigePoints: 12_500_000,
      gildingGems: 2_500_000,
    });
  });

  it('gives ore odds by world and World 4 part', () => {
    // Cards rev 32773 Card Odds: World 1 5m / 5b / 20sp; World 4 Wonderland 200sp, Enchanted 20dc.
    expect(termsOf('cranium_ore')).toMatchObject({
      standardOdds: 5e6,
      polychromeOdds: 5e9,
      infernalOdds: 2e25,
    });
    expect(termsOf('turbanite_ore').standardOdds).toBe(2e26);
    expect(termsOf('carriagum_ore').standardOdds).toBe(2e34);
  });

  it('resolves the fish formulas unrounded and drone odds as the article rounds them', () => {
    // Cards/Fish card odds rev 30915: Stonescale Carp 1 in 1,477,459 / 14,774,599, shown rounded down.
    const carp = termsOf('stonescale_carp_fish');
    expect(Math.floor(carp.standardOdds ?? 0)).toBe(1_477_459);
    expect(Math.floor(carp.polychromeOdds ?? 0)).toBe(14_774_599);
    expect(carp.infernalOdds).toBe(2e11);
    // Cards/Drone card odds rev 30916: Chain Bomber infernal 1 in 543,208 = round(98765 × 5.5);
    // Angler 86,400 and Prism 518,400 standard.
    expect(termsOf('chain_drone').infernalOdds).toBe(543_208);
    expect(termsOf('angler_drone').standardOdds).toBe(86_400);
    expect(termsOf('prism_drone').standardOdds).toBe(518_400);
  });

  it('takes per-card values over the category', () => {
    // Cards rev 32773: Whale infernal 1 in 6,666,666; a polychrome shard on every level-up.
    expect(termsOf('whale_pet')).toEqual({
      gildingGold: 25_000_000,
      gildingPrestigePoints: 8_000_000,
      gildingGems: 1650,
      polychromeOdds: 1,
      infernalOdds: 6_666_666,
    });
    // Misc card odds: Super Star 37373 / 73737 / 5,000,000,000.
    expect(termsOf('super_star_misc')).toMatchObject({
      gildingGems: 1500,
      standardOdds: 37_373,
      polychromeOdds: 73_737,
      infernalOdds: 5e9,
    });
    // Pet Pet: `???` standard and polychrome odds, a guaranteed infernal shard; no gilding row
    // (Cards/Card Costs/Misc rev 30896), so no gilding cost rather than the category's.
    expect(termsOf('pet_pet_misc')).toEqual({ infernalOdds: 1 });
  });

  it('passes on the misc odds qualifiers', () => {
    // Cards rev 32773, Misc card odds: Vydn rolls every 5 s; only flame-hat frogs (1 in 100)
    // give an infernal shard, guaranteed.
    expect(termsOf('vydn_misc')).toMatchObject({
      standardOdds: 200,
      rollSeconds: 5,
    });
    expect(termsOf('golden_lootfrog_misc')).toMatchObject({
      infernalOdds: 1,
      infernalQualifierOdds: 100,
    });
    expect(termsOf('massive_lootfrog_misc')).not.toHaveProperty(
      'infernalQualifierOdds',
    );
  });

  it('gives arch odds by tier and no infernal bomb tier', () => {
    // Cards rev 32773: Tier 1–3 blocks 1.5k / 7.5k / 75k, Tier 4 5k / 35k / 75k.
    expect(termsOf('t1_divine_arch')).toMatchObject({
      standardOdds: 1500,
      polychromeOdds: 7500,
      infernalOdds: 75_000,
    });
    expect(termsOf('t4_dirt_arch').standardOdds).toBe(5000);
    expect(termsOf('d20_bomb')).not.toHaveProperty('infernalOdds');
    expect(termsOf('d20_bomb').gildingGems).toBe(350);
  });

  it("gives every Tier 1–3 arch card the owner's odds: 1 in 1,500, polychrome 1 in 7,500", () => {
    // Owner in-game, 2026-11-29, at Ascension 0 (Tier 1–3 blocks only).
    const early = cards.filter(
      (c) => c.category === 'arch' && !c.id.startsWith('t4_'),
    );
    expect(early).toHaveLength(21);
    for (const c of early) {
      expect(termsOf(c.id), c.id).toMatchObject({
        standardOdds: 1500,
        polychromeOdds: 7500,
      });
    }
  });

  it("prices the owner's Auroreel gild: 25m Gold, 3.75b PP, 3,750 gems", () => {
    // Owner in-game, 2026-11-29, standard Auroreel Fish Card. Fish index 11: PP 1e9 + 2.5e8 × 11,
    // gems 1000 + 250 × 11, as Cards/Card Costs/Fish rev 30902 lists it.
    expect(card('auroreel_fish').index).toBe(11);
    expect(termsOf('auroreel_fish')).toMatchObject({
      gildingGold: 25_000_000,
      gildingPrestigePoints: 3.75e9,
      gildingGems: 3750,
    });
  });

  it('rejects a mismatched category or override and an unindexed multi-segment read', () => {
    const tin = card('tin_ore');
    const ore = cardCategoryTerms.find((t) => t.category === 'ore');
    const bar = cardCategoryTerms.find((t) => t.category === 'bar');
    if (ore === undefined || bar === undefined) throw new Error('no terms');
    expect(() => cardTerms(tin, bar)).toThrow(/ore, not bar/);
    expect(() => cardTerms(tin, ore, { card: 'copper_ore' })).toThrow(
      /copper_ore/,
    );
    const unindexed: Card = {
      id: tin.id,
      sourceId: tin.sourceId,
      name: tin.name,
      category: tin.category,
      effects: tin.effects,
    };
    expect(() => cardTerms(unindexed, ore)).toThrow(/no index/);
  });

  it('rejects an unindexed read of a single linear segment but not of a constant', () => {
    // Cards/Card Costs/Fish rev 30902: fish gems 1,000 + 250 per card index, one linear segment.
    const carp = card('stonescale_carp_fish');
    const fishGems: CardCategoryTerms = {
      category: 'fish',
      gildingGems: [{ kind: 'linear', end: 0, base: 1000, step: 250 }],
    };
    const unindexed: Card = {
      id: carp.id,
      sourceId: carp.sourceId,
      name: carp.name,
      category: carp.category,
      effects: carp.effects,
    };
    expect(() => cardTerms(unindexed, fishGems)).toThrow(
      /no index to read its gildingGems/,
    );
    const misc = cardCategoryTerms.find((t) => t.category === 'misc');
    if (misc === undefined) throw new Error('no terms');
    // Pet Pet has no index; the misc category's constants still apply.
    expect(cardTerms(card('pet_pet_misc'), misc).gildingGems).toBe(1500);
  });
});

describe('petCardChance', () => {
  it('is 1/(12 − new level)', () => {
    // Cards rev 32773, Pet card odds: reaching level 2 gives a 10% chance.
    expect(petCardChance(2)).toBeCloseTo(0.1, 15);
    expect(petCardChance(11)).toBe(1);
    expect(() => petCardChance(12)).toThrow(RangeError);
    expect(() => petCardChance(0)).toThrow(RangeError);
    expect(() => petCardChance(2.5)).toThrow(RangeError);
  });

  it('has no roll at level 1, which is bought, not reached by a level-up', () => {
    // Pets rev 32896, Card Bonuses: the chance starts at 10% when the pet reaches level 2.
    expect(() => petCardChance(1)).toThrow(RangeError);
  });
});
