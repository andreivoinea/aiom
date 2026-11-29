import { Schema } from 'effect';
import { Requirement } from '../schema/requirement';
import { StatEffect } from '../schema/stat';
import { EntityId } from '../schema/id';

const Level = Schema.Int.check(Schema.isGreaterThanOrEqualTo(1));
const Seconds = Schema.Finite.check(Schema.isGreaterThan(0));
const Effects = Schema.Array(StatEffect);
/** Bucket / User:Painezor data-page source id, e.g. `Bear Drone`. */
const SourceId = Schema.NonEmptyString;

/**
 * A drone suit. Effect levels: `equipped` and `fuelled` at 1 while that holds,
 * `perUpgradeLevel` at the suit's upgrade level, `perFuelGrade` at its fuel grade.
 * Upgrade costs are `droneSuitUpgradeCosts[id]`.
 */
export const DroneSuit = Schema.Struct({
  id: EntityId,
  name: Schema.NonEmptyString,
  sourceId: SourceId,
  /** Index of the suit in the export's drone arrays. */
  jsonIndex: Schema.Int.check(Schema.isGreaterThanOrEqualTo(0)),
  unlock: Schema.Struct({
    dronePoints: Schema.Finite.check(Schema.isGreaterThan(0)),
    obeliskLevel: Level,
  }),
  equipped: Effects,
  /** Source id of the suit's upgrade row, e.g. `Bear DroneUpgradeLevel`. */
  upgradeSourceId: SourceId,
  /** When `perUpgradeLevel` counts, e.g. `Bear Drone Equipped >= 1`. */
  upgradeRequirement: Requirement,
  perUpgradeLevel: Effects,
  fuelled: Effects,
  perFuelGrade: Effects,
  /** Seconds one fuel lasts at grade 0, before multipliers. Each grade adds 1/20 of it. */
  baseFuelDuration: Seconds,
});
export type DroneSuit = typeof DroneSuit.Type;

/** A Drone Point upgrade; costs are `droneUpgradeCosts[id]`. */
export const DroneUpgrade = Schema.Struct({
  id: EntityId,
  name: Schema.NonEmptyString,
  sourceId: SourceId,
  maxLevel: Level,
  perLevel: Effects,
  unlockObeliskLevel: Schema.optionalKey(Level),
});
export type DroneUpgrade = typeof DroneUpgrade.Type;

/** A generator coal upgrade; costs are `coalUpgradeCosts[id]`. */
export const CoalUpgrade = Schema.Struct({
  id: EntityId,
  name: Schema.NonEmptyString,
  /** `null` where the data page has no row. */
  sourceId: Schema.NullOr(SourceId),
  /** Cap before cap increases; `maxLevel` includes them (Drone Suit Upgrade Cap: 2 + 5). */
  baseCap: Level,
  maxLevel: Level,
  /** Generator level that unlocks it; `null` when available from the start. */
  generatorLevel: Schema.NullOr(Level),
  perLevel: Effects,
});
export type CoalUpgrade = typeof CoalUpgrade.Type;

/** Extra fuelled effects of a suit, unlocked in another menu. */
export const DroneEnhancement = Schema.Struct({
  id: EntityId,
  /** `droneSuits` id. */
  suit: EntityId,
  sourceId: SourceId,
  /** Menu where the enhancement is unlocked. */
  unlockMenu: Schema.NonEmptyString,
  fuelled: Effects,
  perFuelGrade: Effects,
});
export type DroneEnhancement = typeof DroneEnhancement.Type;

/** An Elixir suit buff. Effects apply at level 1 for `duration` seconds. */
export const ElixirBuff = Schema.Struct({
  id: EntityId,
  name: Schema.NonEmptyString,
  sourceId: SourceId,
  /** Base seconds, game time unless `realTime`. */
  duration: Seconds,
  realTime: Schema.Boolean,
  effects: Effects,
  /**
   * The buff's own game speed doesn't count toward its duration (2x Game Speed): count it down
   * with the game speed from other sources only.
   */
  durationExcludesOwnEffect: Schema.optionalKey(Schema.Literal(true)),
  /** When the buff can be rolled. Absent: always. */
  requirement: Schema.optionalKey(Requirement),
  /** `elixirBuffs` id rolled instead while `requirement` is not met. */
  replacedBy: Schema.optionalKey(EntityId),
});
export type ElixirBuff = typeof ElixirBuff.Type;

/** A stat that counts only while `suit` is equipped, whatever its other sources. */
export const DroneStatGate = Schema.Struct({
  stat: Schema.NonEmptyString,
  suit: EntityId,
});
export type DroneStatGate = typeof DroneStatGate.Type;

/** One source of a suit's maximum fuel grade. */
const GradeCapSource = Schema.Struct({
  menu: Schema.NonEmptyString,
  source: Schema.NonEmptyString,
  amount: Schema.Int.check(Schema.isGreaterThan(0)),
});

/** A suit's maximum fuel grade with every source; `maxGrade` is the total the wiki states. */
export const DroneGradeCap = Schema.Struct({
  suit: EntityId,
  maxGrade: Level,
  base: Level,
  sources: Schema.Array(GradeCapSource),
});
export type DroneGradeCap = typeof DroneGradeCap.Type;

const Price = Schema.Struct({
  resource: Schema.NonEmptyString,
  amount: Schema.Finite.check(Schema.isGreaterThan(0)),
});

/** Drone fuel: when it unlocks and what one fuel costs at the generator. */
export const DroneFuel = Schema.Struct({
  unlockObeliskLevel: Level,
  cost: Schema.NonEmptyArray(Price),
});
export type DroneFuel = typeof DroneFuel.Type;
