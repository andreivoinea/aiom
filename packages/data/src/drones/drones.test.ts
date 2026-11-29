import { Schema } from 'effect';
import { describe, expect, it } from 'vitest';
import { CostSpecShape, type CostSpec } from '../schema/cost';
import { StatListing } from '../schema/stat-listing';
import { WikiSource } from '../schema/source';
import { skills } from '../skill-tree/skill-tree';
import * as costs from './costs';
import * as data from './drones';
import * as gradeXp from './grade-xp';
import {
  CoalUpgrade,
  DroneEnhancement,
  DroneFuel,
  DroneGradeCap,
  DroneStatGate,
  DroneSuit,
  DroneUpgrade,
  ElixirBuff,
} from './schema';
import * as stats from './stats';

const decodes = (schema: Schema.ConstraintDecoder<unknown>, value: unknown) => {
  expect(() => Schema.decodeUnknownSync(schema)(value)).not.toThrow();
};

const ids = (rows: readonly { readonly id: string }[]) => rows.map((r) => r.id);

function byId<T extends { readonly id: string }>(
  rows: readonly T[],
  id: string,
): T {
  const row = rows.find((r) => r.id === id);
  if (row === undefined) throw new Error(`no row ${id}`);
  return row;
}

describe('drone data decodes', () => {
  it('sources', () => {
    for (const s of [
      data.source,
      data.structureSource,
      costs.source,
      gradeXp.source,
      stats.source,
    ]) {
      expect(Schema.decodeUnknownSync(WikiSource)(s)).toEqual(s);
    }
  });

  it('tables', () => {
    decodes(Schema.Array(DroneSuit), data.droneSuits);
    decodes(Schema.Array(DroneUpgrade), data.droneUpgrades);
    decodes(Schema.Array(CoalUpgrade), data.coalUpgrades);
    decodes(Schema.Array(DroneEnhancement), data.droneEnhancements);
    decodes(Schema.Array(ElixirBuff), data.elixirBuffs);
    decodes(Schema.Array(DroneStatGate), data.droneStatGates);
    decodes(Schema.Array(DroneGradeCap), data.droneGradeCaps);
    decodes(DroneFuel, data.droneFuel);
    decodes(Schema.Array(StatListing), stats.droneStatMenus);
  });

  it('cost specs', () => {
    const all = [
      ...Object.values(costs.droneUpgradeCosts),
      ...Object.values(costs.droneSuitUpgradeCosts),
      ...Object.values(costs.coalUpgradeCosts),
    ];
    expect(all).toHaveLength(34);
    for (const spec of all) decodes(CostSpecShape, spec);
  });
});

describe('drone data is consistent', () => {
  it('has unique ids and json indexes 0..10', () => {
    for (const rows of [
      data.droneSuits,
      data.droneUpgrades,
      data.coalUpgrades,
      data.elixirBuffs,
    ]) {
      expect(new Set(ids(rows)).size).toBe(rows.length);
    }
    expect(data.droneSuits.map((s) => s.jsonIndex)).toEqual([
      0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10,
    ]);
  });

  it('keys every cost table and reference by an existing id', () => {
    const suits = ids(data.droneSuits);
    expect(Object.keys(costs.droneSuitUpgradeCosts)).toEqual(suits);
    expect(Object.keys(costs.droneUpgradeCosts)).toEqual(
      ids(data.droneUpgrades),
    );
    expect(Object.keys(costs.coalUpgradeCosts)).toEqual(ids(data.coalUpgrades));
    expect(Object.keys(gradeXp.droneBaseGradeXp)).toEqual(suits);
    expect(data.droneGradeCaps.map((c) => c.suit)).toEqual(suits);
    for (const ref of [
      ...data.droneStatGates.map((g) => g.suit),
      ...data.droneEnhancements.map((e) => e.suit),
    ]) {
      expect(suits).toContain(ref);
    }
    for (const buff of data.elixirBuffs) {
      if ('replacedBy' in buff)
        expect(ids(data.elixirBuffs)).toContain(buff.replacedBy);
    }
  });

  it('prices suit levels 11-15 at base × 55/96/143/196/255', () => {
    // Drones/Costs rev 32835. D29: Minotaur level 15 is the pattern's 127.5sp, not the table's
    // 127sp. Prism has no level 11-15 overrides on any source.
    const pattern = [55, 96, 143, 196, 255];
    const withoutOverrides: string[] = [];
    const suits: Readonly<Record<string, CostSpec>> =
      costs.droneSuitUpgradeCosts;
    for (const [id, spec] of Object.entries(suits)) {
      const [resource] = spec.resources;
      if (resource.costOverrides === undefined) {
        withoutOverrides.push(id);
        continue;
      }
      expect(resource.costOverrides).toEqual(
        pattern.map((m, i) => ({ level: 11 + i, cost: resource.base * m })),
      );
    }
    expect(withoutOverrides).toEqual(['prism']);
    expect(suits.minotaur?.resources[0].costOverrides?.at(-1)).toEqual({
      level: 15,
      cost: 127.5e24,
    });
  });

  it('prices each coal upgrade up to its max level', () => {
    for (const [id, spec] of Object.entries(costs.coalUpgradeCosts)) {
      expect(spec.maxLevel).toBe(byId(data.coalUpgrades, id).maxLevel);
    }
  });
});

// Drones rev 32997 unless noted.
describe('drone values match the wiki', () => {
  it('suit unlocks and fuel durations', () => {
    const bear = byId(data.droneSuits, 'bomb_bear');
    expect(bear.unlock).toEqual({ dronePoints: 100, obeliskLevel: 2 });
    expect(bear.baseFuelDuration).toBe(240); // 4:00
    const minotaur = byId(data.droneSuits, 'minotaur');
    expect(minotaur.unlock).toEqual({ dronePoints: 5e24, obeliskLevel: 70 }); // 5sp, OB 70
    expect(minotaur.baseFuelDuration).toBe(65); // 1:05
  });

  it('max fuel grades are the sum of their sources', () => {
    for (const cap of data.droneGradeCaps) {
      const total = cap.sources.reduce<number>(
        (sum, s) => sum + s.amount,
        cap.base,
      );
      expect(total).toBe(cap.maxGrade);
    }
    // #vardefine bombBearCap 40, chainBomberCap 257
    const capOf = (suit: string) =>
      data.droneGradeCaps.find((c) => c.suit === suit)?.maxGrade;
    expect(capOf('bomb_bear')).toBe(40);
    expect(capOf('chain_bomber')).toBe(257);
  });

  it('coal upgrades', () => {
    const cap = byId(data.coalUpgrades, 'drone_suit_upgrade_cap');
    expect(cap).toMatchObject({ baseCap: 2, maxLevel: 7, generatorLevel: 15 });
    expect(byId(data.coalUpgrades, 'unlock_spell_bug_magnet')).toMatchObject({
      maxLevel: 1,
      generatorLevel: 34,
    });
  });

  it('elixir buffs', () => {
    expect(byId(data.elixirBuffs, '3x_fishing_tick_speed')).toMatchObject({
      duration: 120,
      realTime: true,
    });
    expect(byId(data.elixirBuffs, '2x_game_speed').duration).toBe(120);
  });

  it("gives the owner's coal times: 55 s, ÷ 3 with the buff, ÷ game speed on the generator tab", () => {
    // Owner in-game, 2026-11-29: Stats page Coal Generation Time 18.33 s with the 3x coal buff;
    // generator tab (level 20) +20 Coal per 4.53 s with the buff, 13.59 s without; 4.05x speed.
    const time: StatListing | undefined = stats.droneStatMenus.find(
      (s) => s.stat === 'Coal Generation Time',
    );
    const upgrade: CoalUpgrade = byId(data.coalUpgrades, 'coal_production');
    const guzzler = skills
      .find((s) => s.id === 'gasoline_guzzler')
      ?.effects.find((e) => e.stat === 'Coal Production');
    const buff: ElixirBuff = byId(data.elixirBuffs, '3x_coal_production_speed');
    // The buff must multiply Coal Production Speed (×(1 + 2) = 3x), not add or target another stat.
    expect(buff.effects).toEqual([
      { stat: 'Coal Production Speed', operation: 'multiply', gain: 2 },
    ]);
    const seconds =
      (time?.base?.value ?? 0) +
      upgrade.maxLevel * (upgrade.perLevel[0]?.gain ?? 0) +
      (guzzler?.value ?? 0);
    expect(seconds).toBe(55); // 90 − 25 × 1 − 10
    const shown = (s: number) => Math.round(s * 100) / 100;
    // The Stats page shows game seconds, before game speed.
    const buffed = seconds / (1 + (buff.effects[0]?.gain ?? 0));
    expect(shown(buffed)).toBe(18.33);
    // The tab shows real seconds. 13.59 = 3 × 4.53, and 55 / 13.59 = 4.047 shows as 4.05x.
    const speed = seconds / 13.59;
    expect(shown(speed)).toBe(4.05);
    expect(shown(buffed / speed)).toBe(4.53);
  });

  it('2x Game Speed does not speed up its own duration (footnote)', () => {
    const own = data.elixirBuffs.filter(
      (b) => 'durationExcludesOwnEffect' in b,
    );
    expect(ids(own)).toEqual(['2x_game_speed']);
  });

  it('suit upgrades keep their source id and equip requirement (User:Painezor/Drones/data rev 29667)', () => {
    expect(byId(data.droneSuits, 'bomb_bear')).toMatchObject({
      upgradeSourceId: 'Bear DroneUpgradeLevel',
      upgradeRequirement: {
        mode: 'AND',
        criteria: [
          { criteriaId: 'Bear Drone Equipped', operator: '>=', criterion: 1 },
        ],
      },
    });
    for (const suit of data.droneSuits) {
      expect(suit.upgradeSourceId).toBe(
        `${suit.sourceId.replace(' Drone', '')} DroneUpgradeLevel`,
      );
      expect(suit.upgradeRequirement.criteria).toEqual([
        {
          criteriaId: `${suit.sourceId} Equipped`,
          operator: '>=',
          criterion: 1,
        },
      ]);
    }
  });

  it('base grade XP (Calculator:DroneGrade rev 27293)', () => {
    expect(gradeXp.droneBaseGradeXp.bomb_bear).toBe(2000);
    expect(gradeXp.droneBaseGradeXp.angler).toBe(22500);
    expect(gradeXp.droneBaseGradeXp.minotaur).toBe(765000);
  });

  it('fuel price', () => {
    expect(data.droneFuel).toEqual({
      unlockObeliskLevel: 18,
      cost: [
        { resource: 'Coal', amount: 50 },
        { resource: 'Gems', amount: 5 },
      ],
    });
  });
});
