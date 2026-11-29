import { Schema } from 'effect';
import { describe, expect, it } from 'vitest';
import { WikiSource } from '../schema/source';
import { StatListing } from '../schema/stat-listing';
import {
  petLevelCapListings,
  petQuests,
  pets,
  petSkins,
  petsSources,
} from './pets';
import { Pet, PetQuest, PetSkin } from './schema';

const pet = (id: string): Pet => {
  const found = pets.find((p) => p.id === id);
  if (found === undefined) throw new Error(`no pet ${id}`);
  return found;
};

describe('pets', () => {
  it('decodes every table and source', () => {
    Schema.decodeUnknownSync(Schema.Array(Pet))(pets);
    Schema.decodeUnknownSync(Schema.Array(PetSkin))(petSkins);
    Schema.decodeUnknownSync(Schema.Array(PetQuest))(petQuests);
    Schema.decodeUnknownSync(Schema.Array(WikiSource))(petsSources);
    Schema.decodeUnknownSync(Schema.Array(StatListing))(petLevelCapListings);
  });

  it('lists the 16 pets in export order, each with two skins and a quest', () => {
    // player-stats pet_array order; User:Painezor/Pets/Data rev 29637.
    expect(pets.map((p) => p.jsonIndex)).toEqual(pets.map((_, i) => i));
    expect(pets.map((p) => p.id)).toEqual([
      'crab',
      'dwarf',
      'duck',
      'rabbit',
      'penguin',
      'axolotl',
      'whale',
      'totem',
      'happy_bot',
      'leprechaun',
      'starfish',
      'dino',
      'mr_nibbles',
      'nagini',
      'butterfly',
      'rhino',
    ]);
    for (const p of pets) {
      expect(
        petSkins.filter((s) => s.pet === p.id).map((s) => s.quest),
      ).toEqual([false, true]);
      const quest = petQuests.filter((q) => q.pet === p.id);
      expect(quest.length, p.id).toBe(1);
      expect(petSkins.some((s) => s.id === quest[0]?.skin && s.quest)).toBe(
        true,
      );
    }
  });

  it('takes prices, odds, caps and level effects from the article', () => {
    // Pets rev 32896: Rhino infobox price 2.5m gems, Leveling base 650, Level Caps 10 → 20.
    expect(pet('rhino')).toMatchObject({
      costGems: 2_500_000,
      levelUpOdds: 650,
      baseLevelCap: 10,
      maxLevel: 20,
    });
    expect(pet('totem').unlock).toEqual({
      mode: 'AND',
      criteria: [
        { criteriaId: 'Obelisk Level', operator: '>=', criterion: 17 },
        { criteriaId: 'Total Pet Level', operator: '>=', criterion: 56 },
      ],
    });
    // Infobox `Contract Upgrade Cost Reduction -0.03x per level` (data page: -3.00%).
    expect(pet('rabbit').effects).toEqual([
      {
        stat: 'Contract Upgrade Cost Reduction',
        operator: '+',
        value: -0.03,
        unit: 'x',
      },
    ]);
  });

  it('gives Rabbit 0.52x Contract Upgrade Cost Reduction at level 16', () => {
    // Owner in-game, 2026-11-29 (D38): −0.03x per level, linear.
    const [reduction] = pet('rabbit').effects;
    expect(1 + 16 * (reduction?.value ?? NaN)).toBeCloseTo(0.52, 12);
  });

  it('keeps skin names, prices and bonuses, split per stat', () => {
    const skin = (id: string) => petSkins.find((s) => s.id === id);
    // Infobox `-2 Gem Lootbug Cost`: value written first.
    expect(skin('whale_skin')).toMatchObject({
      name: 'Meltdown Moby',
      costGems: 1600,
      effects: [
        { stat: 'Gem Lootbug Cost', operator: '+', value: -2, unit: '' },
        { stat: 'Whale Level Up Chance', operator: '+', value: 15, unit: '%' },
      ],
    });
    // The infobox names the infernal unlock without a value; the data page's `=1`.
    expect(skin('butterfly_skin')?.effects[0]).toEqual({
      stat: 'Unlock Infernal Pet Cards',
      operator: '=',
      value: 1,
      unit: '',
    });
    expect(skin('rhino_quest_skin')).toMatchObject({
      name: 'Capybarry',
      quest: true,
      effects: [],
    });
    const quest = petQuests.find((q) => q.pet === 'starfish');
    expect(quest).toMatchObject({ xpBase: 125, xpScaling: 1.6, maxRank: 11 });
    // Pets rev 32896: a line the data page does not split keeps the article's label
    // (`Novagiant Combo Multi`, `Banked Freebies`); combined lines take the data page's split.
    expect(quest?.effects.map((e) => e.stat)).toEqual([
      'Novagiant Combo Multi',
      'Capricorn Cap',
      'Ophiuchus Cap',
    ]);
    expect(
      petQuests.find((q) => q.pet === 'happy_bot')?.effects.map((e) => e.stat),
    ).toEqual([
      'Poly Ore Multiplier',
      'Poly Star Multiplier',
      'Poly Vein Multiplier',
      'Banked Freebies',
    ]);
  });

  it('lists the sources of each level cap from its base cap', () => {
    // Pets rev 32896, Level Caps: Starfish base 10, Archaeology › Xanthe; Dwarf's Challenges menu
    // holds the Extreme and Divine rewards.
    expect(petLevelCapListings.map((l) => l.stat)).toEqual(
      pets.map((p) => p.sourceId),
    );
    for (const p of pets) {
      const listing = petLevelCapListings.find((l) => l.stat === p.sourceId);
      expect(listing?.base, p.id).toEqual({ value: p.baseLevelCap, unit: '' });
    }
    const starfish = petLevelCapListings.find((l) => l.stat === 'Starfish');
    expect(starfish?.menus.find((m) => m.menu === 'Archaeology')).toEqual({
      menu: 'Archaeology',
      stacking: 'add',
      sources: [{ name: 'Xanthe', refs: ['Archaeology#tabber-Mythic Idols'] }],
    });
    const dwarf = petLevelCapListings.find((l) => l.stat === 'Dwarf');
    expect(
      dwarf?.menus
        .find((m) => m.menu === 'Challenges')
        ?.sources.map((t) => ('name' in t ? t.name : undefined)),
    ).toEqual(['Extreme Challenge Reward', 'Divine Challenge Reward']);
  });

  it('adds level cap bonuses across menus (D32): Duck 10 + 4 + 1 + 4 + 1 = 20', () => {
    // Pets rev 32896, Level Caps › Duck, Maximum Level 20: Construct 1 + 3, Challenges 1,
    // Stargazing 4, Pets 1. The listing has no amounts, so the article's menu totals are folded
    // by the listing's own menu markers.
    const perMenu: Record<string, number> = {
      Construct: 4,
      Challenges: 1,
      Stargazing: 4,
      Pets: 1,
    };
    const menus =
      petLevelCapListings.find((l) => l.stat === 'Duck')?.menus ?? [];
    expect(menus.map((m) => m.menu)).toEqual(Object.keys(perMenu));
    const amount = (menu: string) => perMenu[menu] ?? Number.NaN;
    const sum = menus
      .filter((m) => m.stacking === 'add')
      .reduce((total, m) => total + amount(m.menu), pet('duck').baseLevelCap);
    const cap = menus
      .filter((m) => m.stacking !== 'add')
      .reduce((total, m) => total * amount(m.menu), sum);
    expect(cap).toBe(20);
    expect(pet('duck').maxLevel).toBe(20);
    expect(
      petLevelCapListings.flatMap((l) => l.menus.map((m) => m.stacking)),
    ).not.toContain('multiply');
  });
});
