import { Schema } from 'effect';
import { describe, expect, it } from 'vitest';
import { CostSpecShape } from '../schema/cost';
import { WikiSource } from '../schema/source';
import {
  BlackHoleBonus,
  BlackHoleCostPools,
  Star,
  StargazingCost,
  StargazingUpgrade,
} from './schema';
import {
  blackHoleBonuses,
  blackHoleCostPools,
  starCosts,
  starDiscoveryCost,
  stargazingDataSource,
  stargazingSource,
  stargazingUpgradeCosts,
  stargazingUpgrades,
  stars,
  superStarUpgradeCosts,
  superStarUpgrades,
} from './stargazing';

const decodes = (
  schema: Schema.ConstraintDecoder<unknown>,
  value: unknown,
): void => {
  expect(() => Schema.decodeUnknownSync(schema)(value)).not.toThrow();
};

describe('stargazing data decodes', () => {
  it.each([
    [
      'sources',
      Schema.Array(WikiSource),
      [stargazingSource, stargazingDataSource],
    ],
    ['stars', Schema.Array(Star), stars],
    ['upgrades', Schema.Array(StargazingUpgrade), stargazingUpgrades],
    ['super star upgrades', Schema.Array(StargazingUpgrade), superStarUpgrades],
    ['black hole', Schema.Array(BlackHoleBonus), blackHoleBonuses],
    [
      'costs',
      Schema.Array(StargazingCost),
      [...starCosts, ...stargazingUpgradeCosts, ...superStarUpgradeCosts],
    ],
    ['star discovery', CostSpecShape, starDiscoveryCost],
  ] as const)('%s', (_, schema, value) => {
    decodes(schema, value);
  });
});

describe('stargazing entity lists', () => {
  it.each([
    ['stars', stars],
    ['upgrades', [...stargazingUpgrades, ...superStarUpgrades]],
    ['black hole', blackHoleBonuses],
  ] as const)('%s have unique ids', (_, list) => {
    const ids = list.map((e) => e.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it('keeps one export index per star', () => {
    expect(stars.map((s) => s.jsonIndex).sort((a, b) => a - b)).toEqual(
      Array.from({ length: 23 }, (_, i) => i),
    );
  });

  it.each([
    ['stars', stars, starCosts],
    ['upgrades', stargazingUpgrades, stargazingUpgradeCosts],
    ['super star upgrades', superStarUpgrades, superStarUpgradeCosts],
  ] as const)(
    'prices every one of the %s up to at least its base cap',
    (_, list, costs) => {
      expect(costs.map((c) => c.for)).toEqual(list.map((e) => e.id));
      list.forEach((entity, i) => {
        expect(costs[i]?.cost.maxLevel, entity.id).toBeGreaterThanOrEqual(
          entity.baseCap,
        );
      });
    },
  );

  it('numbers the black hole bonuses 1 to 30', () => {
    expect(blackHoleBonuses.map((b) => b.level)).toEqual(
      Array.from({ length: 30 }, (_, i) => i + 1),
    );
  });
});

describe('stargazing spot checks', () => {
  // Stargazing rev 32700 unless noted.
  it('records the version tag that spans several lines', () => {
    // Stargazing rev 32700 opens with {{Version|2.2.30|0.90|…}}, its notes on the next lines:
    // newer than the 2.2.23 baseline (D9).
    expect(stargazingSource.gameVersion).toBe('2.2.30');
  });

  it('reads stars with their floor sets', () => {
    expect(stars[0]).toMatchObject({
      id: 'aries',
      floors: [19, 8, 12, 26, 22],
      baseCap: 20,
      effects: [
        { stat: 'Vein Spawn Rate', operator: '+', value: 3, unit: '%' },
        { stat: 'Golden Vein Chance', operator: '+', value: 1, unit: '%' },
      ],
    });
  });

  it('takes upgrade values from the article', () => {
    // The data page has +4% and +1.25%; the article +3% and +0.75% (D10).
    expect(stargazingUpgrades[1]?.effects[0]?.value).toBe(3);
    expect(stargazingUpgrades[15]?.effects[0]?.value).toBe(0.75);
  });

  it('gates super star upgrades on the telescope and the upgrade before', () => {
    expect(superStarUpgrades[1]?.unlock.criteria).toEqual([
      { criteriaId: 'SuperStarUpgrade0', operator: '>=', criterion: 5 },
    ]);
  });

  it('reads black hole cost ranges', () => {
    expect(blackHoleBonuses[0]).toMatchObject({
      veinCost: { min: 212.5e9, max: 287.5e9 },
      starCost: { min: 850e6, max: 1.15e9 },
    });
    expect(blackHoleBonuses[17]?.veinCost.min).toBe(1.16458220727927e16);
  });

  it('names the pool of each black hole cost slot', () => {
    // Stargazing rev 32700: Stone to Neon Vein, Aries to Pisces, Ophiuchus to Cetus.
    expect(() =>
      Schema.decodeUnknownSync(BlackHoleCostPools)(blackHoleCostPools),
    ).not.toThrow();
    expect(blackHoleCostPools.vein).toEqual({
      first: 'Stone Vein',
      last: 'Neon Vein',
    });
    const names: readonly string[] = [...stars]
      .sort((a, b) => a.jsonIndex - b.jsonIndex)
      .map((s) => s.sourceId);
    const run = (pool: { first: string; last: string }) =>
      names.slice(names.indexOf(pool.first), names.indexOf(pool.last) + 1);
    const early = run(blackHoleCostPools.earlyStar);
    const late = run(blackHoleCostPools.lateStar);
    expect(early).toHaveLength(12);
    expect(late).toEqual(['Ophiuchus', 'Orion', 'Hercules', 'Draco', 'Cetus']);
    expect([...early, ...late]).not.toContain('Phoenix');
  });
});
