import { Schema } from 'effect';
import { describe, expect, it } from 'vitest';
import { CostSpecShape } from '../schema/cost';
import { Requirement } from '../schema/requirement';
import { WikiSource } from '../schema/source';
import {
  archAbilities,
  archAscensionCostFactors,
  archAscensionUnlocks,
  archaeologyDataSource,
  archaeologySource,
  archBlocks,
  archIdols,
  archMods,
  archSkills,
  archUnlock,
  archUpgrades,
  geoduckFragmentCaps,
  idolTokenWeights,
} from './archaeology';
import {
  archCostsSource,
  archLevelXp,
  archUpgradeCosts,
  idolCraftingCost,
} from './costs';
import {
  ArchAbility,
  ArchAscensionCostFactors,
  ArchBlock,
  ArchIdol,
  ArchMod,
  ArchSkill,
  ArchUpgrade,
  ArchUpgradeCost,
  BlockSpawnChance,
  BlockStatMultiplier,
  BossStage,
  GeoduckFragmentCap,
  IdolTokenWeight,
} from './schema';
import {
  archStatsSource,
  blockSpawnChances,
  blockStatMultipliers,
  bossStages,
} from './stats';

const decodes = (
  schema: Schema.ConstraintDecoder<unknown>,
  value: unknown,
): void => {
  expect(() => Schema.decodeUnknownSync(schema)(value)).not.toThrow();
};

describe('archaeology data decodes', () => {
  it.each([
    [
      'sources',
      Schema.Array(WikiSource),
      [
        archaeologySource,
        archaeologyDataSource,
        archCostsSource,
        archStatsSource,
      ],
    ],
    ['blocks', Schema.Array(ArchBlock), archBlocks],
    ['skills', Schema.Array(ArchSkill), archSkills],
    ['abilities', Schema.Array(ArchAbility), archAbilities],
    ['upgrades', Schema.Array(ArchUpgrade), archUpgrades],
    ['idols', Schema.Array(ArchIdol), archIdols],
    ['idol token weights', Schema.Array(IdolTokenWeight), idolTokenWeights],
    ['mods', Schema.Array(ArchMod), archMods],
    [
      'ascension cost factors',
      ArchAscensionCostFactors,
      archAscensionCostFactors,
    ],
    [
      'geoduck fragment caps',
      Schema.Array(GeoduckFragmentCap),
      geoduckFragmentCaps,
    ],
    [
      'unlocks',
      Schema.Array(Requirement),
      [archUnlock, ...archAscensionUnlocks],
    ],
    ['upgrade costs', Schema.Array(ArchUpgradeCost), archUpgradeCosts],
    [
      'idol and level costs',
      Schema.Array(CostSpecShape),
      [idolCraftingCost, archLevelXp],
    ],
    [
      'stat multipliers',
      Schema.Array(BlockStatMultiplier),
      blockStatMultipliers,
    ],
    ['spawn chances', Schema.Array(BlockSpawnChance), blockSpawnChances],
    ['boss stages', Schema.Array(BossStage), bossStages],
  ] as const)('%s', (_, schema, value) => {
    decodes(schema, value);
  });
});

describe('archaeology ranges', () => {
  it('rejects a mod range that runs backwards', () => {
    expect(() =>
      Schema.decodeUnknownSync(ArchMod)({
        id: 'exp',
        min: 3,
        max: 1,
        unit: 'x',
      }),
    ).toThrow(/min must not exceed max/);
  });

  it('rejects a spawn band that ends before it starts', () => {
    expect(() =>
      Schema.decodeUnknownSync(BlockSpawnChance)({
        fromStage: 30,
        toStage: 29,
        percent: { dirt: 50 },
      }),
    ).toThrow(/toStage must not be below fromStage/);
  });
});

describe('archaeology entity lists', () => {
  it.each([
    ['blocks', archBlocks],
    ['skills', archSkills],
    ['abilities', archAbilities],
    ['upgrades', archUpgrades],
    ['idols', archIdols],
  ] as const)('%s have unique ids', (_, list) => {
    const ids = list.map((e) => e.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it('keeps one export index per block and per idol', () => {
    // User:Painezor/Archaeology/data rev 29737: blocks 0–27, idols 0–35 and 38.
    expect(archBlocks.map((b) => b.jsonIndex).sort((a, b) => a - b)).toEqual(
      Array.from({ length: 28 }, (_, i) => i),
    );
    expect(new Set(archIdols.map((i) => i.jsonIndex)).size).toBe(37);
  });

  it('prices every upgrade at its own ascension and every later one', () => {
    for (const upgrade of archUpgrades) {
      const sold = archUpgradeCosts
        .filter((c) => c.upgrade === upgrade.id)
        .map((c) => c.ascension);
      const expected = [0, 1, 2].filter((a) => a >= upgrade.ascension);
      expect(sold, upgrade.id).toEqual(expected);
    }
    for (const cost of archUpgradeCosts) {
      const upgrade = archUpgrades.find((u) => u.id === cost.upgrade);
      expect(cost.cost.maxLevel, cost.upgrade).toBe(upgrade?.maxLevel);
    }
  });

  it('reads the idol token weights', () => {
    // Archaeology rev 32882, Idol Token weights 29/23/18/14/9/7.
    expect(idolTokenWeights.map((w) => w.percent)).toEqual([
      29, 23, 18, 14, 9, 7,
    ]);
  });

  it('fills every boss stage with 24 blocks', () => {
    for (const { stage, blocks } of bossStages) {
      const total = Object.values(blocks).reduce((sum, n) => sum + n, 0);
      expect(total, `stage ${String(stage)}`).toBe(24);
    }
  });
});

describe('archaeology spot checks', () => {
  // Archaeology rev 32882 unless noted.
  it('reads block rows', () => {
    expect(archBlocks.find((b) => b.id === 't3_rare')).toMatchObject({
      minStage: 36,
      hp: 4950,
      armor: 32.67,
      xp: 3.15,
      fragments: 0.04,
    });
    // D29: the article's 6780 breaks T4 HP = 3 × T3 HP, which every other rarity follows; the
    // pattern value (and the data page's) 6750 is stored.
    expect(archBlocks.find((b) => b.id === 't4_common')?.hp).toBe(6750);
  });

  it('labels Archaeology XP apart from main-game Experience Gain', () => {
    // D30. Intellect writes `Experience Gain +5%`, ArchUpgrade18's data page `Archaelogy`; the
    // Archaeology upgrade menu calls the stat Archaeology Exp Gain. Athena's Apple line is
    // main-game XP and keeps `Experience Gain` (see below).
    const stats = (effects: readonly { stat: string }[] | undefined) =>
      effects?.map((e) => e.stat);
    expect(
      stats(archSkills.find((s) => s.id === 'intellect')?.effects),
    ).toContain('Archaeology Exp Gain');
    for (const id of ['arch_upgrade_18', 'arch_upgrade_32']) {
      expect(stats(archUpgrades.find((u) => u.id === id)?.effects)).toContain(
        'Archaeology Exp Gain',
      );
    }
    const arch = [...archSkills, ...archUpgrades].flatMap(
      (e) => stats(e.effects) ?? [],
    );
    expect(arch).not.toContain('Experience Gain');
    expect(arch).not.toContain('Exp Gain');
  });

  it('caps the Glimmering Geoduck fragment bonus from Ascension 1', () => {
    // Archaeology rev 32882, Ascension 1 and 2 lists: +50% (200 Mythic Chests), +75% (300).
    expect(geoduckFragmentCaps).toEqual([
      { ascension: 1, percent: 50, mythicChests: 200 },
      { ascension: 2, percent: 75, mythicChests: 300 },
    ]);
  });

  it('reads idols with their item and gates', () => {
    expect(archIdols.find((i) => i.id === 'athena')).toMatchObject({
      jsonIndex: 0,
      baseCap: 500,
      effects: [
        {
          stat: 'Experience Gain',
          operator: '+',
          value: 1,
          unit: '%',
          per: 'Apple',
        },
        {
          stat: 'Super Star Chance',
          operator: '+',
          value: 0.05,
          unit: '%',
          per: 'Primal Meat',
        },
      ],
    });
    const hades = archIdols.find((i) => i.id === 'hades');
    expect(hades?.quest.mode).toBe('OR');
    expect(hades?.baseCap).toBe(6666);
  });

  it('reads upgrade gates and bonuses', () => {
    const upgrade = archUpgrades.find((u) => u.id === 'arch_upgrade_5');
    expect(upgrade?.unlock.criteria).toContainEqual({
      criteriaId: 'Archaeology Highest Stage',
      operator: '>=',
      criterion: 2,
    });
    expect(archUpgrades.find((u) => u.id === 'arch_upgrade_34')).toMatchObject({
      unlocks: 'Crosshair Fairies',
      effects: [
        { stat: 'Armor Penetration', operator: '+', value: 3, unit: '' },
      ],
    });
  });

  it('reads the stage tables', () => {
    // Archaeology/Stats rev 25585.
    expect(blockStatMultipliers.find((m) => m.stage === 300)).toEqual({
      stage: 300,
      hp: 4,
      armor: 2.25,
    });
    expect(blockSpawnChances.at(-1)).toMatchObject({
      fromStage: 150,
      toStage: null,
      percent: { dirt: 13.5, divine: 6.67 },
    });
    expect(blockSpawnChances[0]?.percent).toEqual({
      dirt: 28.57,
      common: 14.29,
    });
  });
});
