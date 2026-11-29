import { droneCosts, droneData, droneGradeXpTable } from '@aiom/data';
import { Schema } from 'effect';
import { describe, expect, it } from 'vitest';
import { CostSpec, costAt, cumulativeCost } from '../core/cost';
import { effectAt, statTotal } from '../core/stat';
import {
  coalCapacity,
  droneFuelDuration,
  droneFuelNeeded,
  droneGradeSeconds,
  droneGradeXp,
  dronePointsGold,
  generatorLevelCost,
} from './drones';

const decode = Schema.decodeUnknownSync(CostSpec);
const amount = (spec: CostSpec, level: number) =>
  costAt(spec, level)[0]?.amount;

function suit(id: string) {
  const found = droneData.droneSuits.find((s) => s.id === id);
  if (found === undefined) throw new Error(`no suit ${id}`);
  return found;
}

describe('drone cost specs (Drones/Costs rev 32835)', () => {
  const { droneUpgradeCosts, droneSuitUpgradeCosts, coalUpgradeCosts } =
    droneCosts;

  it('all decode with the engine CostSpec', () => {
    for (const spec of [
      ...Object.values(droneUpgradeCosts),
      ...Object.values(droneSuitUpgradeCosts),
      ...Object.values(coalUpgradeCosts),
    ]) {
      expect(() => decode(spec)).not.toThrow();
    }
  });

  it('reproduces rendered rows and totals', () => {
    const bear = decode(droneSuitUpgradeCosts.bomb_bear);
    expect(amount(bear, 10)).toBe(600);
    expect(amount(bear, 11)).toBe(3300);
    expect(cumulativeCost(bear, 0, 15)).toEqual({ 'Drone Points': 48000 });
    const damage = decode(droneUpgradeCosts.drone_damage);
    expect(amount(damage, 10)).toBe(141); // floor(5 × 1.45^9)
    const cap = decode(coalUpgradeCosts.drone_suit_upgrade_cap);
    expect([1, 2, 3, 4, 7].map((l) => amount(cap, l))).toEqual([
      20000, 40000, 37500, 50000, 87500,
    ]);
  });
});

describe('drone suit effects (Drones rev 32997)', () => {
  it('Bomb Bear: +225% Bomb Damage at upgrade 15, +150% Lootbug Spawn Rate at grade 40', () => {
    const bear = suit('bomb_bear');
    const [damage] = bear.perUpgradeLevel;
    expect(damage && effectAt(damage, 15)?.value).toBeCloseTo(3.25, 12);
    const sources = [
      ...bear.fuelled.map((e) => effectAt(e, 1)),
      ...bear.perFuelGrade.map((e) => effectAt(e, 40)),
    ].filter((s) => s !== undefined);
    expect(statTotal('Lootbug Spawn Rate', 1, sources)).toBeCloseTo(2.5, 12);
  });

  it('Frogger: bombs every 7.5 s at upgrade 15 (Lootfrogs rev 32881)', () => {
    const frogger = suit('frogger');
    const sources = [
      ...frogger.equipped.map((e) => effectAt(e, 1)),
      ...frogger.perUpgradeLevel.map((e) => effectAt(e, 15)),
    ].filter((s) => s !== undefined);
    expect(statTotal('Frogger Autofire Interval', 0, sources)).toBe(7.5);
  });

  it('Midas: +24% Ore Value Gained at upgrade 14', () => {
    // Owner in-game, 2026-11-29 (D38): 10% equipped, 24% at upgrade 14 (+1% per level).
    const midas = suit('midas');
    const sources = [
      ...midas.equipped.map((e) => effectAt(e, 1)),
      ...midas.perUpgradeLevel.map((e) => effectAt(e, 14)),
    ].filter((s) => s !== undefined);
    expect(statTotal('Ore Value Gained', 0, sources)).toBe(24);
  });
});

describe('drone formulas', () => {
  it('grade XP: grade 1 costs the base XP (Calculator:DroneGrade rev 27293)', () => {
    expect(
      droneGradeXp(droneGradeXpTable.droneBaseGradeXp.bomb_bear, 0, 1),
    ).toBe(2000);
    expect(droneGradeXp(2000, 0, 3)).toBe(12000); // 2000 + 4000 + 6000
    expect(droneGradeXp(2000, 5, 3)).toBe(0);
    expect(() => droneGradeXp(2000, -1, 3)).toThrow(RangeError);
  });

  it('fuel duration: Bomb Bear 12:00 and Elixir 11:22 at max grade (Drones rev 32997)', () => {
    expect(droneFuelDuration(240, 40)).toBe(720);
    expect(droneFuelDuration(210, 45)).toBe(682);
    expect(droneFuelDuration(240, 0, 1.5)).toBe(360);
  });

  it('time, fuel and gems to a grade', () => {
    expect(droneGradeSeconds(2000, 2, 2)).toBe(500);
    expect(droneFuelNeeded(2000, 240)).toBe(9); // ceil(8.33)
    expect(droneFuelNeeded(2000, 240, 1, 25)).toBe(7); // ceil(6.25)
  });

  it('gold for drone points: 100 points at 100 gold is 12.5k (Calculator:DronePoints rev 26405)', () => {
    expect(dronePointsGold(100, 100)).toBe(12475);
  });

  it('coal capacity', () => {
    expect(coalCapacity(16, 1)).toBe(16000);
    expect(coalCapacity(16, 2, 3)).toBe(32150);
  });

  it('generator level cost matches the Drones/Costs table (rev 32835) where it is exact', () => {
    // The table buys level D from D − 1, so it lists generatorLevelCost(D − 1).
    expect(generatorLevelCost(1)).toBe(1);
    expect(generatorLevelCost(2)).toBe(2); // level 3
    expect(generatorLevelCost(9)).toBe(33); // level 10
    expect(generatorLevelCost(23)).toBe(7503); // level 24
    expect(() => generatorLevelCost(0)).toThrow(RangeError);
  });

  it('generator level cost keeps the formula where the Drones/Costs table differs', () => {
    expect(generatorLevelCost(11)).toBe(67); // level 12; the table shows 69
    expect(generatorLevelCost(24)).toBe(11245); // level 25; the table shows 11,200
    expect(generatorLevelCost(33)).toBe(431471); // level 34; the table shows 431,398
  });
});
