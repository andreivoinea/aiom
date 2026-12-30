import { Schema } from 'effect';
import { describe, expect, it } from 'vitest';
import { StatListing } from '../schema/stat-listing';
import { WikiSource } from '../schema/source';
import * as relicData from './relics';
import { Relic, RelicConstants, RelicTierChance } from './schema';
import * as chestStats from './stats';

const decodes = (schema: Schema.ConstraintDecoder<unknown>, value: unknown) => {
  expect(() => Schema.decodeUnknownSync(schema)(value)).not.toThrow();
};

describe('relic data decodes', () => {
  it('sources', () => {
    for (const s of [
      relicData.source,
      relicData.relicIndexSource,
      chestStats.source,
    ]) {
      expect(Schema.decodeUnknownSync(WikiSource)(s)).toEqual(s);
    }
  });

  it('tables', () => {
    decodes(Schema.Array(Relic), relicData.relics);
    decodes(Schema.Array(RelicTierChance), relicData.relicTierChances);
    decodes(RelicConstants, relicData.relicConstants);
    decodes(Schema.Array(StatListing), chestStats.chestStatMenus);
  });
});

// Chests rev 32677.
describe('relic values match the wiki', () => {
  it('has 31 relics, 5 to 6 per tier, with unique ids', () => {
    const tiers = relicData.relics.map((r) => r.tier);
    expect(tiers.filter((t) => t === 'mythic')).toHaveLength(6);
    expect(relicData.relics).toHaveLength(31);
    const ids = relicData.relics.map((r) => r.id);
    expect(new Set(ids).size).toBe(31);
  });

  it('29 relics have unique relics_array indices (Guides/Working With ExportStats rev 32685)', () => {
    const indices = relicData.relics.flatMap((r) =>
      r.jsonIndex === undefined ? [] : [r.jsonIndex],
    );
    expect(indices).toHaveLength(29);
    expect(new Set(indices).size).toBe(29);
    expect(Math.max(...indices)).toBe(28);
    const golden = relicData.relics.find(
      (r) => r.id === 'mythic_relic_golden_floor_chance',
    );
    expect(golden?.jsonIndex).toBe(14);
  });

  it('relic rows', () => {
    const fuel = relicData.relics.find(
      (r) => r.id === 'rare_relic_drone_fuel_duration',
    );
    expect(fuel).toMatchObject({
      effect: { stat: 'Coal Fuel Duration Multiplier', gain: 0.0001 },
      cap: 2500,
      requirement: {
        criteria: [
          { criterion: 18 },
          { criteriaId: 'Rare Relics', criterion: 1500 },
        ],
      },
    });
    const pickaxe = relicData.relics[0];
    expect(pickaxe).toMatchObject({ tier: 'common', cap: null });
  });

  it('tier chances, Divine cap and reroll cost', () => {
    expect(relicData.relicTierChances.map((t) => t.chance)).toEqual([
      48, 30, 14, 7, 1, 0.004,
    ]);
    expect(relicData.relicConstants).toMatchObject({
      divineCapBase: 5,
      divineCapMax: 35,
      rerollGemCost: 200,
    });
    expect(
      relicData.relicConstants.mythicChanceWithSkinRewards.map((m) => m.chance),
    ).toEqual([1 / 98, 1 / 93]);
  });
});
