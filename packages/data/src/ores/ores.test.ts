import { Schema } from 'effect';
import { describe, expect, it } from 'vitest';
import { StatListing } from '../schema/stat-listing';
import { WikiSource } from '../schema/source';
import { bars, ores, oresSources } from './ores';
import { oreMarks, oreMarksSource } from './marks';
import { Bar, Ore, OreMark, OreValueSpec } from './schema';
import {
  craftingStatListings,
  craftingStatListingsSources,
  oreStatListings,
  oreStatListingsSources,
} from './stats';
import { oreValueSpec, oreValueSpecSources } from './values';

const ore = (sourceId: string): Ore => {
  const found = ores.find((o) => o.sourceId === sourceId);
  if (found === undefined) throw new Error(`no ore ${sourceId}`);
  return found;
};

describe('ores', () => {
  it('decodes every table and source', () => {
    Schema.decodeUnknownSync(Schema.Array(Ore))(ores);
    Schema.decodeUnknownSync(Schema.Array(Bar))(bars);
    Schema.decodeUnknownSync(OreValueSpec)(oreValueSpec);
    Schema.decodeUnknownSync(Schema.Array(OreMark))(oreMarks);
    Schema.decodeUnknownSync(Schema.Array(StatListing))([
      ...oreStatListings,
      ...craftingStatListings,
    ]);
    Schema.decodeUnknownSync(Schema.Array(WikiSource))([
      ...oresSources,
      ...oreValueSpecSources,
      oreMarksSource,
      ...oreStatListingsSources,
      ...craftingStatListingsSources,
    ]);
  });

  it('lists the 86 ores in export order with unique ids', () => {
    // User:Painezor/Ores/Data rev 30235 row order; Ores rev 32641 has 26 + 20 + 20 + 20 rows.
    expect(ores.map((o) => o.jsonIndex)).toEqual(ores.map((_, i) => i));
    expect(new Set(ores.map((o) => o.id)).size).toBe(86);
    expect(
      [1, 2, 3, 4].map((w) => ores.filter((o) => o.world === w).length),
    ).toEqual([26, 20, 20, 20]);
    expect(ore('VR-ERROR').id).toBe('vr_error');
    expect(ore('Neopolium').jsonIndex).toBe(85);
  });

  it('takes floors and modifiers from the main article', () => {
    // Ores rev 32641 (D10): Cognite 85-86, Telophite 85-88 (Ores/Data says 85-87 and 85-89).
    expect(ore('Cognite')).toMatchObject({ minFloor: 85, maxFloor: 86 });
    expect(ore('Telophite')).toMatchObject({ minFloor: 85, maxFloor: 88 });
    expect(ore('Tin')).toMatchObject({ minFloor: 1, maxFloor: 2 });
    expect(ore('Tin')).not.toHaveProperty('modifier');
    expect(ore('Lapis').modifier).toEqual({ kind: 'crit_only', crit: 'super' });
    expect(ore('Telophite').modifier).toEqual({
      kind: 'crit_only',
      crit: 'omega',
    });
    expect(ore('Twinklestone').modifier).toEqual({
      kind: 'effect',
      effect: { stat: 'Health', operator: '+', value: 200, unit: '%' },
    });
    expect(ore('Quartz').modifier).toEqual({
      kind: 'effect',
      effect: { stat: 'Damage', operator: '+', value: -50, unit: '%' },
    });
    expect(ore('Cyrogem').modifier).toEqual({
      kind: 'effect',
      effect: { stat: 'Golden floor', operator: '=', value: 50, unit: '%' },
    });
    expect(ore('Carnivorian').modifier).toEqual({
      kind: 'effect',
      effect: { stat: 'Rainbow multi', operator: '', value: 0.5, unit: 'x' },
    });
  });

  it('names one bar per ore', () => {
    expect(bars).toHaveLength(86);
    expect(bars[4]).toEqual({
      id: 'runite_bar',
      ore: 'runite',
      sourceId: 'Runite Bar',
      jsonIndex: 4,
    });
  });

  it('keys every value override on a known ore', () => {
    const ids = new Set<string>(ores.map((o) => o.id));
    const keyed = [
      ...oreValueSpec.health.factors,
      ...oreValueSpec.xp.growthIncreases,
    ];
    expect(keyed.filter((o) => !ids.has(o.ore))).toEqual([]);
  });

  it('lists the ore marks and stat bases the pages state', () => {
    expect(oreMarks.map((m) => m.id)).toEqual([
      'triple_rock',
      'bomb_of_plenty',
      'exp',
      'megabomb',
      'transmutation',
      'golden_ore',
      'void_portal',
      'rainbow_ore',
    ]);
    // Ores rev 32641 "Ore marks" and Stats/Ore rev 32127: a triple rock gives 3x ore.
    expect(oreMarks.filter((m) => 'oreMultiplier' in m)).toMatchObject([
      { id: 'triple_rock', oreMultiplier: 3 },
    ]);
    // Stats/Ore rev 32127: Golden Ore Multiplier base 5x, Rainbow Floor Multiplier base 50x;
    // Stats/Ore-Unlisted rev 32986: Ores Per Screen base 10.
    const listings: readonly StatListing[] = oreStatListings;
    const base = (stat: string) => listings.find((l) => l.stat === stat)?.base;
    expect(base('Golden Ore Multiplier')).toEqual({ value: 5, unit: 'x' });
    expect(base('Rainbow Floor Multiplier')).toEqual({ value: 50, unit: 'x' });
    expect(base('Ores Per Screen')).toEqual({ value: 10, unit: '' });
    expect(oreStatListings).toHaveLength(19);
    expect(craftingStatListings).toHaveLength(10);
  });

  it('keeps the parenthesised source groups as written', () => {
    // Stats/Ore rev 32127: Ore Sell Price Multiplier › Skill-Tree is
    // (Easy Progressor + I Have Wares If You Have Coin)× Polychrome Power, and Golden Floor
    // Multiplier › Pets is Penguin× (Leprechaun +? Penguin Quest).
    const listings: readonly StatListing[] = oreStatListings;
    const menu = (stat: string, name: string) =>
      listings.find((l) => l.stat === stat)?.menus.find((m) => m.menu === name)
        ?.sources;
    expect(menu('Ore Sell Price Multiplier', 'Skill-Tree')).toEqual([
      {
        group: [
          { refs: ['Skill-Tree#EasyProgressor'], stacking: 'add' },
          { refs: ['Skill-Tree#IHaveWaresIfYouHaveCoin'] },
        ],
        stacking: 'multiply',
      },
      { refs: ['Skill-Tree#PolychromePower'] },
    ]);
    expect(menu('Golden Floor Multiplier', 'Pets')).toEqual([
      { refs: ['Pets#tabber-Penguin_2'], stacking: 'multiply' },
      {
        group: [
          { refs: ['Pets#tabber-Leprechaun_2'], stacking: 'unknown' },
          { refs: ['Pets#tabber-tabber-Penguin_2'] },
        ],
      },
    ]);
  });
});
