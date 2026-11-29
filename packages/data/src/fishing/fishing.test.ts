import { Schema } from 'effect';
import { describe, expect, it } from 'vitest';
import { WikiSource } from '../schema/source';
import {
  enhanceCostsSource,
  enhancementCosts,
  fishingUpgradeCosts,
  fishingUpgradeCostsSource,
  noticeUpgradeCosts,
  noticeUpgradeCostsSource,
} from './costs';
import {
  docks,
  fish,
  fishingDataSource,
  fishingEnhancements,
  fishingSource,
  fishingUpgrades,
  legendaryFish,
  noticeCapIncrease,
  noticeCapT1Source,
  noticeCapT2Source,
  noticeDifficulties,
  noticeUpgrades,
  tributes,
} from './fishing';
import { noticeFishWeights, noticeWeightsSource } from './notice-weights';
import {
  Dock,
  Fish,
  FishingCost,
  FishingUpgrade,
  LegendaryFish,
  NoticeCapIncrease,
  NoticeDifficulty,
  NoticeFishWeights,
  NoticeUpgrade,
  Tribute,
} from './schema';

const decodes = (
  schema: Schema.ConstraintDecoder<unknown>,
  value: unknown,
): void => {
  expect(() => Schema.decodeUnknownSync(schema)(value)).not.toThrow();
};

describe('fishing data decodes', () => {
  it.each([
    [
      'sources',
      Schema.Array(WikiSource),
      [
        fishingSource,
        fishingDataSource,
        noticeCapT1Source,
        noticeCapT2Source,
        noticeWeightsSource,
        fishingUpgradeCostsSource,
        enhanceCostsSource,
        noticeUpgradeCostsSource,
      ],
    ],
    ['docks', Schema.Array(Dock), docks],
    ['fish', Schema.Array(Fish), fish],
    ['legendary fish', Schema.Array(LegendaryFish), legendaryFish],
    ['upgrades', Schema.Array(FishingUpgrade), fishingUpgrades],
    ['enhancements', Schema.Array(FishingUpgrade), fishingEnhancements],
    ['notice upgrades', Schema.Array(NoticeUpgrade), noticeUpgrades],
    ['notice difficulties', Schema.Array(NoticeDifficulty), noticeDifficulties],
    ['notice cap increase', NoticeCapIncrease, noticeCapIncrease],
    ['tributes', Schema.Array(Tribute), tributes],
    ['notice fish weights', Schema.Array(NoticeFishWeights), noticeFishWeights],
    [
      'costs',
      Schema.Array(FishingCost),
      [...fishingUpgradeCosts, ...enhancementCosts, ...noticeUpgradeCosts],
    ],
  ] as const)('%s', (_, schema, value) => {
    decodes(schema, value);
  });
});

describe('fishing entity lists', () => {
  it.each([
    ['docks', docks],
    ['fish', fish],
    ['legendary fish', legendaryFish],
    ['upgrades', [...fishingUpgrades, ...fishingEnhancements]],
    ['notice upgrades', noticeUpgrades],
    ['tributes', tributes],
  ] as const)('%s have unique ids', (_, list) => {
    const ids = list.map((e) => e.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it('puts four fish and one legendary fish in every dock', () => {
    for (const dock of docks) {
      expect(
        fish.filter((f) => f.dock === dock.id),
        dock.id,
      ).toHaveLength(4);
      expect(legendaryFish.filter((l) => l.dock === dock.id)).toHaveLength(1);
    }
    expect(fish.map((f) => f.jsonIndex).sort((a, b) => a - b)).toEqual(
      Array.from({ length: 44 }, (_, i) => i),
    );
  });

  it('links every legendary fish to its two tributes', () => {
    const ids = new Set(tributes.map((t) => t.id));
    for (const legendary of legendaryFish) {
      expect(legendary.tributes).toHaveLength(2);
      for (const id of legendary.tributes) expect(ids).toContain(id);
    }
  });

  it.each([
    ['upgrades', fishingUpgrades, fishingUpgradeCosts],
    ['enhancements', fishingEnhancements, enhancementCosts],
    ['notice upgrades', noticeUpgrades, noticeUpgradeCosts],
  ] as const)('prices every one of the %s once', (_, list, costs) => {
    expect(costs.map((c) => c.for)).toEqual(list.map((e) => e.id));
  });

  it('prices notice upgrades up to their highest cap', () => {
    // Fishing/Notice Upgrade Costs rev 29893: {{GetT1NoticeCap|25}} = 25 + 20 levels.
    noticeUpgrades.forEach((upgrade, i) => {
      const increase =
        upgrade.capIncreaseStats.length === 0
          ? 0
          : upgrade.tier === 1
            ? noticeCapIncrease.tier1
            : noticeCapIncrease.tier2;
      expect(noticeUpgradeCosts[i]?.cost.maxLevel, upgrade.id).toBe(
        upgrade.baseCap + increase,
      );
    });
  });

  it('gives every notice weight row about 100%', () => {
    for (const row of noticeFishWeights) {
      const total = Object.values(row.percent).reduce((a, b) => a + b, 0);
      expect(total, String(row.fromNotices)).toBeCloseTo(100, 0);
    }
  });
});

describe('fishing spot checks', () => {
  // Fishing rev 32306 unless noted.
  it('reads docks and fish', () => {
    expect(docks[0]).toMatchObject({
      id: 'lake',
      baseTicks: 5,
      upgradedTicks: 4,
    });
    expect(docks.find((d) => d.id === 'galaxy')?.unlock.criteria).toEqual([
      { criteriaId: 'FishUpgrade12', operator: '>=', criterion: 5 },
    ]);
    expect(fish.find((f) => f.id === 'guppy')).toMatchObject({
      dock: 'lake',
      power: 100,
    });
    expect(fish.find((f) => f.id === 'stonescale_carp')?.power).toBe(27700);
  });

  it('takes notice values from the article', () => {
    // The data page has 1.20x; the article 1.25x (D10).
    expect(noticeUpgrades[5]?.effects).toEqual([
      { stat: 'Experience Gain', operator: '', value: 1.25, unit: 'x' },
    ]);
    expect(noticeDifficulties.map((d) => d.baseCostCap)).toEqual([
      250e3, 500e3, 750e3, 1e6,
    ]);
  });

  it('gates each notice upgrade on the previous one of its tier', () => {
    // Notice Upgrades footnote: the unlock level is in the previous upgrade; the data page names
    // the boat instead (D10). Rainbow Vein ← Golden Floor ≥ 3; Veinseeker ← 10x Contract ≥ 5.
    const unlock = (sourceId: string) =>
      noticeUpgrades.find((n) => n.sourceId === sourceId)?.unlock.criteria;
    expect(unlock('NoticeReward1')).toEqual([
      { criteriaId: 'NoticeReward0', operator: '>=', criterion: 3 },
    ]);
    expect(unlock('NoticeReward16')).toEqual([
      { criteriaId: 'NoticeReward15', operator: '>=', criterion: 5 },
    ]);
    // The first upgrade of each tier has no previous one: no gate, and the Tier 2 Boat.
    expect(unlock('NoticeReward0')).toEqual([]);
    expect(unlock('NoticeReward15')).toEqual([
      { criteriaId: 'FishUpgrade12', operator: '>=', criterion: 1 },
    ]);
  });

  it('reads tribute costs including the fish and the gems', () => {
    expect(tributes[0]?.cost).toEqual([
      { resource: 'Aries', amount: 50e6 },
      { resource: 'Pinnaclite Bar', amount: 5e18 },
      { resource: 'Stone Vein', amount: 20e9 },
      { resource: 'Golden Trout', amount: 15e6 },
      { resource: 'Gems', amount: 25000 },
    ]);
  });

  it('reads the notice weights at 0 and 1000 notices', () => {
    // Fishing/Notice Weights rev 31327 (work in progress).
    expect(noticeFishWeights[0]).toEqual({
      fromNotices: 0,
      percent: { guppy: 50, bass: 50 },
    });
    const last: Readonly<Record<string, number>> | undefined =
      noticeFishWeights.at(-1)?.percent;
    expect(last?.wreckshell_pilferer).toBe(6.42);
  });
});
