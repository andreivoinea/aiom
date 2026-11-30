import { Schema } from 'effect';
import { describe, expect, it } from 'vitest';
import { StatListing } from '../schema/stat-listing';
import { WikiSource } from '../schema/source';
import {
  bombFiringModes,
  bombMultiplierCap,
  bombRechargeWeights,
  bombs,
  bombsSources,
} from './bombs';
import { Bomb, BombFiringMode, BombRechargeWeights } from './schema';
import { bombStatListings, bombStatListingsSources } from './stats';

const bomb = (sourceId: string): Bomb => {
  const found = bombs.find((b) => b.sourceId === sourceId);
  if (found === undefined) throw new Error(`no bomb ${sourceId}`);
  return found;
};
const listing = (stat: string): StatListing => {
  const listings: readonly StatListing[] = bombStatListings;
  const found = listings.find((l) => l.stat === stat);
  if (found === undefined) throw new Error(`no listing ${stat}`);
  return found;
};

describe('bombs', () => {
  it('decodes every table and source', () => {
    Schema.decodeUnknownSync(Schema.Array(Bomb))(bombs);
    Schema.decodeUnknownSync(Schema.Array(BombFiringMode))(bombFiringModes);
    Schema.decodeUnknownSync(Schema.Array(StatListing))(bombStatListings);
    Schema.decodeUnknownSync(Schema.Array(WikiSource))([
      ...bombsSources,
      ...bombStatListingsSources,
    ]);
  });

  it('lists the 13 bombs in export order with their base cooldowns', () => {
    // Bombs rev 32863 "Base Bomb Cooldown": Basic 30 s … Veinmorpher 570 s.
    expect(bombs.map((b) => b.jsonIndex)).toEqual(bombs.map((_, i) => i));
    expect(bombs.map((b) => b.baseCooldownSeconds)).toEqual([
      30, 60, 110, 120, 120, 160, 250, 315, 330, 345, 400, 540, 570,
    ]);
    expect(bomb('MEGABOMB')).toMatchObject({
      id: 'megabomb',
      baseDamageMultiplier: 25,
      unlock: 'Store',
    });
    expect(bomb('Basic Bomb').unlock).toBe('default');
  });

  it('keeps the stated effects, mechanics and golden versions', () => {
    // Bombs rev 32863: +0.04x gem bomb damage per gem owned, base gem chance 3%; D20 5% chance
    // to refill 20+ charges; golden Veinmorpher from Black Hole Level 16; multipliers cap 99999x.
    expect(bomb('Gem Bomb').perEffects).toEqual([
      {
        stat: 'Gem Bomb Damage Multiplier',
        operator: '+',
        value: 0.04,
        unit: 'x',
        per: 'Gems Owned',
      },
    ]);
    expect(bomb('Gem Bomb').baseEffects).toEqual([
      { stat: 'Gem Bomb Gem Chance', operator: '', value: 3, unit: '%' },
    ]);
    expect(bomb('D20 Bomb').mechanics).toEqual([
      { id: 'refill_chance', value: 5, unit: '%' },
      { id: 'charges_refilled', value: 20, unit: '' },
    ]);
    expect(bomb('Veinmorpher Bomb').golden?.unlockedBy).toBe(
      'Black Hole Level 16',
    );
    const all: readonly Bomb[] = bombs;
    expect(all.filter((b) => b.golden !== undefined)).toHaveLength(5);
    expect(bombMultiplierCap).toBe(99999);
    expect(bombFiringModes[0]).toEqual({
      id: 'fire_slow',
      name: 'Fire Slow',
      intervalSeconds: 1.25,
    });
    expect(bombStatListings).toHaveLength(27);
  });

  it('keeps the recharge weights and cherry charges', () => {
    // Bombs rev 32863: Battery and D20 recharges weigh each other bomb 1 and themselves 0, the
    // Founders Bomb 0.3 while the 2x Game Speed buff has over 7 days left, and redirect to the
    // first 5 bombs; a Cherry Bomb gives 1 charge, or 3 with Cherry Charge 3x Chance.
    expect(
      Schema.decodeUnknownSync(BombRechargeWeights)(bombRechargeWeights),
    ).toEqual({
      otherBomb: 1,
      self: 0,
      foundersBomb: 0.3,
      foundersBuffDays: 7,
      redirectToFirst: 5,
    });
    expect(bomb('Cherry Bomb').mechanics).toEqual([
      { id: 'charges', value: 1, unit: '' },
      { id: 'charges_on_3x_chance', value: 3, unit: '' },
    ]);
  });

  it('keeps the World 1-2 bomb damage upgrades in one group', () => {
    // Stats/Bombs rev 30608, Bomb Damage › Upgrades: (Gold Coin + VR-Tin + Lapis)× Cocore× …
    const listings: readonly StatListing[] = bombStatListings;
    const upgrades = listings
      .find((l) => l.stat === 'Bomb Damage')
      ?.menus.find((m) => m.menu === 'Upgrades')?.sources;
    expect(upgrades?.[0]).toEqual({
      group: [
        { refs: ['Upgrades#Upgrades_W1_BombDamage_1'], stacking: 'add' },
        { refs: ['Upgrades#Upgrades_W1_BombDamage_2'], stacking: 'add' },
        { refs: ['Upgrades#Upgrades_W2_BombDamage_1'] },
      ],
      stacking: 'multiply',
    });
    expect(upgrades?.slice(1).every((s) => !('group' in s))).toBe(true);
  });

  it('corrects the Megabomb Damage link to its Workshop upgrade', () => {
    // Stats/Bombs-Unlisted rev 31416 links World 1: Megabomb Damage to the Chain Bomb Amount
    // anchor; Workshop rev 31670 has it at Upgrades_W1_MegaBombDamage (D29).
    expect(listing('Megabomb Damage').menus).toEqual([
      {
        menu: 'Workshop',
        stacking: 'multiply',
        sources: [{ refs: ['Workshop#Upgrades_W1_MegaBombDamage'] }],
      },
    ]);
    expect(listing('Chain Bomb Amount').menus[0]?.sources).toEqual([
      { refs: ['Workshop#Upgrades_W1_ChainBombAmount'] },
    ]);
  });

  it('keeps a menu marked × apart from an unmarked menu', () => {
    // Stats/Bombs-Unlisted rev 31416: Transmuter Applies Bomb of Plenty Chance marks Workshop and
    // Pets + and Construct ×; Veinmorpher Morph Chance marks neither menu. Both store `multiply`
    // for the × and the unmarked menus, and only the × keeps a chance menu from adding.
    const markers = (stat: string) =>
      listing(stat).menus.map((m) => [m.menu, m.stacking, m.marker]);
    expect(markers('Transmuter Applies Bomb of Plenty Chance')).toEqual([
      ['Workshop', 'add', 'add'],
      ['Pets', 'add', 'add'],
      ['Construct', 'multiply', 'multiply'],
    ]);
    expect(markers('Veinmorpher Morph Chance')).toEqual([
      ['Workshop', 'multiply', undefined],
      ['Arcanist', 'multiply', undefined],
    ]);
  });

  it('adds the Transmuter Bomb Multi menus, then applies the golden bomb', () => {
    // Stats/Bombs-Unlisted rev 31416 footnote: all sources add into the base multi, which the
    // Golden Transmuter Bomb doubles. Craftmaster Bundle +5x (Store rev 31921) and normal Tor +1x
    // (Construct rev 32710) give 6x; the golden bomb's 2x (Bombs/Data rev 29636) makes it 12x.
    const { menus } = listing('Transmuter Bomb Multi');
    expect(menus.map((m) => [m.menu, m.stacking])).toEqual([
      ['Store', 'add'],
      ['Workshop', 'add'],
      ['Construct', 'add'],
      ['Construct', 'multiply'],
      ['Archaeology', 'add'],
    ]);
    const refsOf = (stacking: string) =>
      menus
        .filter((m) => m.stacking === stacking)
        .flatMap((m) => m.sources.map((s) => s.refs?.[0]));
    expect(refsOf('multiply')).toEqual(['Construct#JulkPlatinized']);
    const owned: Readonly<Record<string, number>> = {
      'Store#CraftmasterBundle': 5,
      'Construct#Tor': 1,
    };
    const sum = refsOf('add').reduce(
      (total, ref) => total + (ref === undefined ? 0 : (owned[ref] ?? 0)),
      0,
    );
    expect(sum).toBe(6);
    const golden = bomb('Transmuter Bomb').golden?.effects[0];
    expect(golden).toMatchObject({
      stat: 'Transmuter Bomb Multiplier',
      value: 2,
      unit: 'x',
    });
    expect(sum * (golden?.value ?? 1)).toBe(12);
  });
});
