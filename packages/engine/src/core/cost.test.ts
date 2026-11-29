import { Schema } from 'effect';
import { describe, expect, it } from 'vitest';
import {
  CostSpec,
  costAt,
  costTable,
  cumulativeCost,
  maxAffordableLevel,
} from './cost';

const decode = Schema.decodeUnknownSync(CostSpec);

const amount = (spec: CostSpec, level: number, index = 0): number | undefined =>
  costAt(spec, level)[index]?.amount;

// Events rev 32654: Emporium "3x Sushi" CostTable (25 levels, 1.22, exponential, base 3 Blue Cow).
const sushi = decode({
  maxLevel: 25,
  resources: [{ resource: 'Blue Cow', base: 3 }],
  scaling: { type: 'exponential', scaling: 1.22 },
  rounding: 'floor',
});

// Obelisk rev 32644: "Obelisk Base Armor" CostTable.
const armor = decode({
  maxLevel: 75,
  resources: [
    {
      resource: 'Armor',
      base: 5,
      costOverrides: [
        { level: 2, cost: 28 },
        { level: 61, cost: 6.42e28 },
      ],
    },
  ],
  scaling: {
    type: 'exponential',
    scaling: 2.8,
    scalingOverrides: [{ level: 61, scaling: 9.5 }],
  },
  rounding: 'floor',
});

// Workshop/Costs rev 27521 and User:Painezor/Workshop rev 32686 (json=7): "Pickaxe Damage",
// bases 60/50/40, scaling 1.3. The first renders through Module:CostTable, the second through
// Module:Costs (Costs.Geometric).
const pickaxeDamage = (rounding: string): CostSpec =>
  decode({
    maxLevel: 42,
    resources: [
      { resource: 'Topaz Bar', base: 60 },
      { resource: 'Obsidian Bar', base: 50 },
      { resource: 'Demonite Bar', base: 40 },
    ],
    scaling: { type: 'exponential', scaling: 1.3 },
    rounding,
  });

describe('cost series', () => {
  it('reproduces a total the wiki states', () => {
    // Events rev 32654 (https://shminer.miraheze.org/w/index.php?oldid=32654): base 3,
    // x1.22 per purchase, floored; the page states a total of 1941 blue cows.
    expect(cumulativeCost(sushi, 0, 25)).toEqual({ 'Blue Cow': 1941 });
  });

  it('applies value overrides and persistent scaling overrides', () => {
    // Obelisk rev 32644: OB1 armor 5 (half), OB2 28, OB61 64.2oc.
    expect(amount(armor, 1)).toBe(5);
    expect(amount(armor, 2)).toBe(28);
    expect(amount(armor, 61)).toBe(6.42e28);
    // Steps continue from the override: OB3 = floor(28 × 2.8); OB62 = floor(64.2oc × 9.5).
    expect(amount(armor, 3)).toBe(78);
    expect(amount(armor, 62)).toBe(Math.floor(6.42e28 * 9.5));
    expect(amount(armor, 63)).toBe(Math.floor(6.42e28 * 9.5 * 9.5));
  });

  it('gives different numbers per rounding mode', () => {
    // Obelisk rev 32644 article formula: armor = round(10 × 2.8^(L−1)), OB10 = 105785. The
    // CostTable has no rounding= so it floors (105784.56 → 105784).
    expect(amount(armor, 10)).toBe(105784);
    expect(amount(decode({ ...armor, rounding: 'round' }), 10)).toBe(105785);

    // Pickaxe Damage, Obsidian Bar column (raw 50, 65, 84.5, 109.85):
    expect(
      costTable(pickaxeDamage('floor'))
        .map((r) => r.costs[1]?.amount)
        .slice(0, 4),
    ).toEqual([50, 65, 84, 109]);
    expect(
      costTable(pickaxeDamage('round'))
        .map((r) => r.costs[1]?.amount)
        .slice(0, 4),
    ).toEqual([50, 65, 85, 110]);
    // Module:Costs steps from the rounded value: round(85 × 1.3) = 111.
    expect(
      costTable(pickaxeDamage('round-each-step'))
        .map((r) => r.costs[1]?.amount)
        .slice(0, 4),
    ).toEqual([50, 65, 85, 111]);
  });

  it('caps the output at maxCost', () => {
    // Fishing/Enhance Upgrade Costs rev 29896: "Fish Multiplier", 255 levels, linear +500,
    // base 500 Gems, maxCost=99999.
    const enhance = decode({
      maxLevel: 255,
      resources: [{ resource: 'Gems', base: 500 }],
      scaling: { type: 'linear', scaling: 500 },
      rounding: 'floor',
      maxCost: 99999,
    });
    expect(amount(enhance, 199)).toBe(99500);
    expect(amount(enhance, 200)).toBe(99999);
    expect(amount(enhance, 255)).toBe(99999);
  });

  it('keeps stepping from the uncapped value', () => {
    // Module:CostTable rev 30599 caps the displayed cost only (prev = raw). A decreasing series
    // tells the two apart: raw 200, 100, 50 shows 100, 100, 50; stepping from the capped value
    // would show 100, 50, 25.
    const halving = decode({
      maxLevel: 3,
      resources: [{ resource: 'Gems', base: 200 }],
      scaling: { type: 'exponential', scaling: 0.5 },
      rounding: 'raw',
      maxCost: 100,
    });
    expect(costTable(halving).map((r) => r.costs[0]?.amount)).toEqual([
      100, 100, 50,
    ]);
  });

  it('evaluates every CostTable formula= variant as typed parameters', () => {
    // Archaeology/Costs rev 30870: "Archaeology Level", baseCost*(costScaling^(n+1)), base 10,
    // 1.2, rounding=round. Yields round(10 × 1.2^L) (inventory gap: the article says L+1).
    const archLevel = decode({
      maxLevel: 255,
      resources: [{ resource: 'Archaeology Exp', base: 10 }],
      scaling: {
        type: 'formula',
        scaling: 1.2,
        scalingPerLevel: 0,
        exponentOffset: 1,
      },
      rounding: 'round',
    });
    expect([1, 2, 3, 10].map((level) => amount(archLevel, level))).toEqual([
      12, 14, 17, 62,
    ]);

    // Stargazing rev 32700: "Galactic Floor Chance", baseCost*(costScaling+n*0.01)^n, base 2.75m,
    // 1.30, rounding=round.
    const galactic = decode({
      maxLevel: 20,
      resources: [{ resource: 'Super Star', base: 2_750_000 }],
      scaling: {
        type: 'formula',
        scaling: 1.3,
        scalingPerLevel: 0.01,
        exponentOffset: 0,
      },
      rounding: 'round',
    });
    expect([1, 2, 3].map((level) => amount(galactic, level))).toEqual([
      2_750_000, 3_602_500, 4_791_600,
    ]);

    // Archaeology/Costs rev 30870: "Idol Crafting Cost", baseCost*(costScaling-((n)/3250))^(n),
    // base 1, 1.1, 108 levels, maxCost=999, useArchaeologyNumberFormatting (no rounding).
    const idol = decode({
      maxLevel: 108,
      resources: [{ resource: 'Fragment', base: 1 }],
      scaling: {
        type: 'formula',
        scaling: 1.1,
        scalingPerLevel: -1 / 3250,
        exponentOffset: 0,
      },
      rounding: 'raw',
      maxCost: 999,
    });
    expect(amount(idol, 1)).toBe(1);
    expect(amount(idol, 2)).toBeCloseTo(1.1 - 1 / 3250, 12);
    expect(amount(idol, 106)).toBeCloseTo(970.157, 3);
    expect(amount(idol, 107)).toBe(999);
  });

  it('evaluates the plain Drones formula s^n', () => {
    // Drones/Costs rev 32835: "Drone Damage", formula=baseCost*(costScaling)^(n), 10 levels,
    // base 5 Drone Points, 1.45, default floor. Rows as Module:CostTable rev 30599 renders them.
    const droneDamage = decode({
      maxLevel: 10,
      resources: [{ resource: 'Drone Point', base: 5 }],
      scaling: {
        type: 'formula',
        scaling: 1.45,
        scalingPerLevel: 0,
        exponentOffset: 0,
      },
      rounding: 'floor',
    });
    expect(costTable(droneDamage).map((r) => r.costs[0]?.amount)).toEqual([
      5, 7, 10, 15, 22, 32, 46, 67, 97, 141,
    ]);
  });

  it('keeps linear scaling overrides until the next one', () => {
    // Contracts rev 30728: "Pickaxe Damage Per Contract +1%", 15 levels, linear +490, base 10
    // Contract Points, overrideLevel=3=1500,5=5000,7=12500,8=14000 and
    // overrideScaling=3=1500,5=3500,8=3000. Rows as Module:CostTable rev 30599 renders them.
    const pickaxePerContract = decode({
      maxLevel: 15,
      resources: [
        {
          resource: 'Contract Point',
          base: 10,
          costOverrides: [
            { level: 3, cost: 1500 },
            { level: 5, cost: 5000 },
            { level: 7, cost: 12500 },
            { level: 8, cost: 14000 },
          ],
        },
      ],
      scaling: {
        type: 'linear',
        scaling: 490,
        scalingOverrides: [
          { level: 3, scaling: 1500 },
          { level: 5, scaling: 3500 },
          { level: 8, scaling: 3000 },
        ],
      },
      rounding: 'floor',
    });
    expect(
      costTable(pickaxePerContract).map((r) => r.costs[0]?.amount),
    ).toEqual([
      10, 500, 1500, 3000, 5000, 8500, 12500, 14000, 17000, 20000, 23000, 26000,
      29000, 32000, 35000,
    ]);
  });

  it('recomputes formula levels from the base after a cost override', () => {
    // Module:CostTable rev 30599 evaluates the formula from baseCost at every level, so an
    // override only replaces its own level.
    const doubling = decode({
      maxLevel: 4,
      resources: [
        {
          resource: 'Gems',
          base: 10,
          costOverrides: [{ level: 2, cost: 999 }],
        },
      ],
      scaling: {
        type: 'formula',
        scaling: 2,
        scalingPerLevel: 0,
        exponentOffset: 0,
      },
      rounding: 'floor',
    });
    expect(costTable(doubling).map((r) => r.costs[0]?.amount)).toEqual([
      10, 999, 40, 80,
    ]);
  });

  it('starts at startingLevelOffset + 1', () => {
    // Stargazing rev 32700: "Aries", 28 levels, 1.25, base 150, startingLevelOffset=1, round.
    const aries = decode({
      maxLevel: 28,
      startingLevelOffset: 1,
      resources: [{ resource: 'Aries', base: 150 }],
      scaling: { type: 'exponential', scaling: 1.25 },
      rounding: 'round',
    });
    expect(costTable(aries)).toHaveLength(27);
    expect(amount(aries, 2)).toBe(150);
    expect(amount(aries, 3)).toBe(188);
    expect(() => costAt(aries, 1)).toThrow(RangeError);
    expect(cumulativeCost(aries, 1, 3)).toEqual({ Aries: 338 });
  });

  it('combines offset, overrides and scaling overrides', () => {
    // Drones/Costs rev 32835: "Generator", 40 levels, base 1 Fuel, startingLevelOffset=1, with a
    // subset of its overrides: overrideLevel 3=2,10=33,13=97 and overrideScaling 10=1.43,12=1.47.
    const generator = decode({
      maxLevel: 40,
      startingLevelOffset: 1,
      resources: [
        {
          resource: 'Fuel',
          base: 1,
          costOverrides: [
            { level: 3, cost: 2 },
            { level: 10, cost: 33 },
            { level: 13, cost: 97 },
          ],
        },
      ],
      scaling: {
        type: 'exponential',
        scaling: 1,
        scalingOverrides: [
          { level: 10, scaling: 1.43 },
          { level: 12, scaling: 1.47 },
        ],
      },
      rounding: 'floor',
    });
    expect(
      [2, 3, 4, 10, 11, 12, 13, 14].map((level) => amount(generator, level)),
    ).toEqual([1, 2, 2, 33, 47, 69, 97, 142]);
  });

  it('switches resource at exactly the overridden level and totals per resource', () => {
    // Fishing/Fishing Upgrade Costs rev 29898: "Fish Multiplier", base 55 Guppy, 1.25,
    // overrideCostType=2=Bass,3=Catfish,… (first three levels).
    const fishMultiplier = decode({
      maxLevel: 4,
      resources: [
        {
          resource: 'Guppy',
          base: 55,
          resourceOverrides: [
            { level: 2, resource: 'Bass' },
            { level: 3, resource: 'Catfish' },
          ],
        },
      ],
      scaling: { type: 'exponential', scaling: 1.25 },
      rounding: 'floor',
    });
    expect(costAt(fishMultiplier, 2)).toEqual([
      { resource: 'Bass', amount: 68 },
    ]);
    expect(cumulativeCost(fishMultiplier, 0, 4)).toEqual({
      Guppy: 55 + 107,
      Bass: 68,
      Catfish: 85,
    });
  });
});

describe('budgets and ranges', () => {
  const spec = pickaxeDamage('floor');

  it('sums every resource between two levels', () => {
    expect(cumulativeCost(spec, 0, 2)).toEqual({
      'Topaz Bar': 138,
      'Obsidian Bar': 115,
      'Demonite Bar': 92,
    });
    expect(cumulativeCost(spec, 2, 2)).toEqual({});
  });

  it('stops at the first resource that runs out', () => {
    const budget = {
      'Topaz Bar': 1e9,
      'Obsidian Bar': 115,
      'Demonite Bar': 1e9,
    };
    expect(maxAffordableLevel(spec, 0, budget)).toBe(2);
    expect(
      maxAffordableLevel(spec, 0, { ...budget, 'Obsidian Bar': 114 }),
    ).toBe(1);
    expect(maxAffordableLevel(spec, 2, budget)).toBe(3); // level 3 costs 84 Obsidian Bar
    expect(maxAffordableLevel(spec, 0, { 'Topaz Bar': 1e9 })).toBe(0);
    expect(
      maxAffordableLevel(spec, 0, {
        'Topaz Bar': 1e99,
        'Obsidian Bar': 1e99,
        'Demonite Bar': 1e99,
      }),
    ).toBe(42);
    expect(maxAffordableLevel(spec, 42, {})).toBe(42);
  });

  it('affords an exact budget despite float noise, but not one just below', () => {
    // Events rev 32654: Emporium "2x Gifts", 15 levels, base 6 h Game Speed, 1.35, exponential,
    // useDateTimeCalculation (raw). Level 2 is 6 × 1.35 = 8.1 h (8h06m), stored 8.100000000000001.
    const gifts = decode({
      maxLevel: 15,
      resources: [{ resource: 'Game Speed', base: 6 }],
      scaling: { type: 'exponential', scaling: 1.35 },
      rounding: 'raw',
    });
    expect(maxAffordableLevel(gifts, 1, { 'Game Speed': 8.1 })).toBe(2);
    expect(maxAffordableLevel(gifts, 0, { 'Game Speed': 6 + 8.1 })).toBe(2);
    const oneSecond = 1 / 3600;
    expect(
      maxAffordableLevel(gifts, 1, { 'Game Speed': 8.1 - oneSecond }),
    ).toBe(1);
  });

  it('allows raw totals about 1e-12 of relative slack, no more', () => {
    const single = decode({
      maxLevel: 1,
      resources: [{ resource: 'Gems', base: 1e15 }],
      scaling: { type: 'exponential', scaling: 1 },
      rounding: 'raw',
    });
    expect(maxAffordableLevel(single, 0, { Gems: 1e15 - 100 })).toBe(1); // 1e-13 short
    expect(maxAffordableLevel(single, 0, { Gems: 1e15 - 10_000 })).toBe(0); // 1e-11 short
  });

  it('compares rounded totals exactly, even where the raw tolerance would forgive', () => {
    // Workshop/Costs rev 27521: World 3 "Bomb Damage", {{GetWorkshopCap|20}} = 42 levels, 1.3,
    // exponential, base 75b each of Omeletite / Resinite / Impactium Bar, default floor. Level 42
    // costs 3,521,589,318,824,187 of each (Module:CostTable rev 30599); 1e-12 of that is ~3,500.
    const bombDamage = decode({
      maxLevel: 42,
      resources: ['Omeletite Bar', 'Resinite Bar', 'Impactium Bar'].map(
        (resource) => ({ resource, base: 75_000_000_000 }),
      ),
      scaling: { type: 'exponential', scaling: 1.3 },
      rounding: 'floor',
    });
    const price = 3_521_589_318_824_187;
    expect(costAt(bombDamage, 42).map((c) => c.amount)).toEqual([
      price,
      price,
      price,
    ]);
    const budget = (omeletite: number) => ({
      'Omeletite Bar': omeletite,
      'Resinite Bar': price,
      'Impactium Bar': price,
    });
    expect(maxAffordableLevel(bombDamage, 41, budget(price))).toBe(42);
    expect(maxAffordableLevel(bombDamage, 41, budget(price - 1000))).toBe(41);
    expect(maxAffordableLevel(bombDamage, 41, budget(price - 1))).toBe(41);
  });

  it('gives fractional rounded totals the float tolerance', () => {
    // A fractional maxCost caps a floored series below 1: three 0.1 charges sum to
    // 0.30000000000000004, which an exact comparison refuses on a budget of 0.3.
    const capped = decode({
      maxLevel: 3,
      resources: [{ resource: 'Gems', base: 1 }],
      scaling: { type: 'exponential', scaling: 1 },
      rounding: 'floor',
      maxCost: 0.1,
    });
    expect(maxAffordableLevel(capped, 0, { Gems: 0.3 })).toBe(3);
    expect(maxAffordableLevel(capped, 0, { Gems: 0.299 })).toBe(2);
  });

  it('never treats a total that overflows to Infinity as affordable', () => {
    // Each 1e308 charge is finite, but two of them sum to Infinity.
    const huge = decode({
      maxLevel: 2,
      resources: [{ resource: 'Gems', base: 1e308 }],
      scaling: { type: 'exponential', scaling: 1 },
      rounding: 'floor',
    });
    expect(maxAffordableLevel(huge, 0, { Gems: 1e308 })).toBe(1);
    expect(maxAffordableLevel(huge, 0, { Gems: Number.MAX_VALUE })).toBe(1);
  });

  it('rejects non-finite budget entries', () => {
    const budget = {
      'Topaz Bar': 1e9,
      'Obsidian Bar': 1e9,
      'Demonite Bar': 1e9,
    };
    for (const bad of [NaN, Infinity, -Infinity]) {
      expect(() =>
        maxAffordableLevel(spec, 0, { ...budget, 'Obsidian Bar': bad }),
      ).toThrow(RangeError);
    }
  });

  it.each(['constructor', '__proto__'])(
    'treats %s as an ordinary resource name',
    (resource) => {
      const named = decode({
        maxLevel: 2,
        resources: [{ resource, base: 10 }],
        scaling: { type: 'exponential', scaling: 1 },
        rounding: 'floor',
      });
      expect(Object.entries(cumulativeCost(named, 0, 2))).toEqual([
        [resource, 20],
      ]);
      expect(maxAffordableLevel(named, 0, {})).toBe(0);
      const budget = (amount: number) =>
        Object.fromEntries([[resource, amount]]);
      expect(maxAffordableLevel(named, 0, budget(10))).toBe(1);
      expect(maxAffordableLevel(named, 0, budget(20))).toBe(2);
    },
  );

  it('rejects levels outside the series', () => {
    expect(() => costAt(spec, 0)).toThrow(RangeError);
    expect(() => costAt(spec, 43)).toThrow(RangeError);
    expect(() => costAt(spec, 1.5)).toThrow(RangeError);
    expect(() => cumulativeCost(spec, 3, 2)).toThrow(RangeError);
    expect(() => cumulativeCost(spec, -1, 2)).toThrow(RangeError);
    expect(() => maxAffordableLevel(spec, 43, {})).toThrow(RangeError);
  });
});

describe('CostSpec decoding', () => {
  const valid = {
    maxLevel: 10,
    resources: [{ resource: 'Gems', base: 5 }],
    scaling: { type: 'exponential', scaling: 1.5 },
    rounding: 'floor',
  };

  it('accepts a minimal spec', () => {
    expect(decode(valid).maxLevel).toBe(10);
  });

  it('accepts a decreasing series that stays at or above 0', () => {
    const halving = decode({
      ...valid,
      maxLevel: 3,
      resources: [{ resource: 'Gems', base: 200 }],
      scaling: { type: 'exponential', scaling: 0.5 },
      rounding: 'raw',
    });
    expect(costTable(halving).map((r) => r.costs[0]?.amount)).toEqual([
      200, 100, 50,
    ]);
    const toZero = decode({
      ...valid,
      maxLevel: 2,
      scaling: { type: 'linear', scaling: -5 },
    });
    expect(costTable(toZero).map((r) => r.costs[0]?.amount)).toEqual([5, 0]);
  });

  it('bounds the priced span at 10,000 levels before building the table', () => {
    const constant = {
      ...valid,
      resources: [{ resource: 'Gems', base: 1 }],
      scaling: { type: 'exponential', scaling: 1 },
    };
    expect(costTable(decode({ ...constant, maxLevel: 10_000 }))).toHaveLength(
      10_000,
    );
    expect(
      decode({ ...constant, maxLevel: 10_001, startingLevelOffset: 1 })
        .maxLevel,
    ).toBe(10_001);
    expect(() => decode({ ...constant, maxLevel: 10_001 })).toThrow(
      /at most 10000/,
    );
    // Without the bound this materializes 1e9 rows and runs out of memory.
    expect(() => decode({ ...constant, maxLevel: 1_000_000_000 })).toThrow(
      /at most 10000/,
    );
  });

  it('reports the span before the generated amounts', () => {
    // Level 3 costs −1, but the span error must come first. 10,001 rows stay cheap if the order
    // ever flips, so this fails on the amount message instead of running out of memory.
    const negative = {
      ...valid,
      maxLevel: 10_001,
      resources: [{ resource: 'Gems', base: 1 }],
      scaling: { type: 'linear', scaling: -1 },
    };
    expect(() => decode({ ...negative, maxLevel: 3 })).toThrow(
      /finite and at least 0/,
    );
    expect(() => decode(negative)).toThrow(/at most 10000/);
  });

  it.each([
    [
      'NaN (negative power base, fractional exponent)',
      {
        ...valid,
        scaling: {
          type: 'formula',
          scaling: -2,
          scalingPerLevel: 0,
          exponentOffset: 0.5,
        },
      },
    ],
    [
      'a negative amount (decreasing linear)',
      {
        ...valid,
        resources: [{ resource: 'Gems', base: 10 }],
        scaling: { type: 'linear', scaling: -20 },
      },
    ],
    [
      'an overflow to Infinity',
      {
        ...valid,
        resources: [{ resource: 'Gems', base: 1e300 }],
        scaling: { type: 'exponential', scaling: 1e10 },
      },
    ],
    [
      'a negative override',
      {
        ...valid,
        resources: [
          {
            resource: 'Gems',
            base: 5,
            costOverrides: [{ level: 2, cost: -1 }],
          },
        ],
      },
    ],
    ['a negative maxCost', { ...valid, maxCost: -1 }],
  ])('rejects a spec that generates %s', (_, input) => {
    expect(() => decode(input)).toThrow(/finite and at least 0/);
  });

  it.each([
    ['no rounding mode', { ...valid, rounding: undefined }],
    ['an unknown rounding mode', { ...valid, rounding: 'ceil' }],
    ['no resources', { ...valid, resources: [] }],
    [
      'an unknown scaling type',
      { ...valid, scaling: { type: 'cubic', scaling: 2 } },
    ],
    ['a fractional level', { ...valid, maxLevel: 2.5 }],
    [
      'an infinite base',
      { ...valid, resources: [{ resource: 'Gems', base: Infinity }] },
    ],
    ['maxLevel not above the offset', { ...valid, startingLevelOffset: 10 }],
    [
      'an override past maxLevel',
      {
        ...valid,
        resources: [
          {
            resource: 'Gems',
            base: 5,
            costOverrides: [{ level: 11, cost: 1 }],
          },
        ],
      },
    ],
    [
      'a scaling override below the first level',
      {
        ...valid,
        startingLevelOffset: 1,
        scaling: {
          type: 'linear',
          scaling: 1,
          scalingOverrides: [{ level: 1, scaling: 2 }],
        },
      },
    ],
    [
      'round-each-step with a formula',
      {
        ...valid,
        rounding: 'round-each-step',
        scaling: {
          type: 'formula',
          scaling: 1.1,
          scalingPerLevel: 0,
          exponentOffset: 0,
        },
      },
    ],
  ])('rejects %s', (_, input) => {
    expect(() => decode(input)).toThrow();
  });
});
