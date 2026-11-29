import { Schema } from 'effect';
import { WikiEffect } from '../schema/effect';
import { EntityId } from '../schema/id';

const Floor = Schema.Int.check(Schema.isGreaterThanOrEqualTo(1));
const World = Schema.Int.check(Schema.isBetween({ minimum: 1, maximum: 4 }));
const Index = Schema.Int.check(Schema.isGreaterThanOrEqualTo(0));
const Positive = Schema.Finite.check(Schema.isGreaterThan(0));

const floorRange = (value: {
  readonly minFloor: number;
  readonly maxFloor: number;
}) =>
  value.minFloor <= value.maxFloor ? undefined : 'minFloor must be <= maxFloor';

/** A zone of floors; its vein spawns only on those floors. */
export const Zone = Schema.Struct({
  id: EntityId,
  /** Bucket:Zones `source_id`, e.g. `Stone Zone`. */
  sourceId: Schema.NonEmptyString,
  /** Export index, shared with the zone's vein (`vein_researched_array`). */
  jsonIndex: Index,
  world: World,
  minFloor: Floor,
  maxFloor: Floor,
}).check(Schema.makeFilter(floorRange));
export type Zone = typeof Zone.Type;

export const Vein = Schema.Struct({
  id: EntityId,
  zone: EntityId,
  /** Bucket:Veins `source_id`, e.g. `Stone Vein`; also the resource name in costs. */
  sourceId: Schema.NonEmptyString,
  jsonIndex: Index,
  /** Divides Vein Spawn Rate Multiplier into the average veins per screen. */
  spawnRarity: Positive,
});
export type Vein = typeof Vein.Type;

/** A `{{FloorLine}}` row: two floors that share the same two ores. */
export const FloorPair = Schema.Struct({
  minFloor: Floor,
  maxFloor: Floor,
  /**
   * In `{{FloorLine}}` order: the ore with the larger share on the pair's first floor (80%), then
   * the other. On 20 pairs both ores are new (1-2, 19-20, 25-26, …).
   */
  ores: Schema.Tuple([EntityId, EntityId]),
}).check(Schema.makeFilter(floorRange));
export type FloorPair = typeof FloorPair.Type;

/** How a floor pair's two ores split the rocks, in percent, on its first and second floor. */
export const FloorOreShares = Schema.Struct({
  first: Schema.Tuple([Schema.Finite, Schema.Finite]),
  second: Schema.Tuple([Schema.Finite, Schema.Finite]),
});
export type FloorOreShares = typeof FloorOreShares.Type;

export const WorldInfo = Schema.Struct({
  world: World,
  /** Clears needed to advance from floor F are F × this (Floors "Floor Clear Requirement"). */
  floorClearMultiplier: Positive,
  /** The world's own modifier, e.g. `Game Speed -30%` in World 3. */
  modifier: Schema.optionalKey(WikiEffect),
});
export type WorldInfo = typeof WorldInfo.Type;

export const WorldQuest = Schema.Struct({
  /** Quest number, 1-based (`world_4_quest_progress` counts completed quests). */
  number: Schema.Int.check(Schema.isGreaterThanOrEqualTo(1)),
  /** The quest as the Floors table names it. */
  quest: Schema.NonEmptyString,
  reward: Schema.Union([
    Schema.Struct({ kind: Schema.Literal('effect'), effect: WikiEffect }),
    /** Unlocks an item, e.g. `Golden Yummy Pizza`. */
    Schema.Struct({
      kind: Schema.Literal('unlock'),
      unlock: Schema.NonEmptyString,
    }),
  ]),
});
export type WorldQuest = typeof WorldQuest.Type;

/**
 * A special floor or vein type. It rolls `chanceStat` (only when `requires` succeeded, if set)
 * and multiplies the gain by `multiplierStat`, whose base is `baseMultiplier`. Layers stack
 * multiplicatively (Floors "Floor Types", Veins "Vein Types").
 */
export const MultiplierLayer = Schema.Struct({
  id: EntityId,
  baseMultiplier: Positive,
  requires: Schema.optionalKey(EntityId),
  chanceStat: Schema.NonEmptyString,
  multiplierStat: Schema.NonEmptyString,
});
export type MultiplierLayer = typeof MultiplierLayer.Type;

/** Floors "Drone Floor Clear Mechanics". */
export const FloorClearTiming = Schema.Struct({
  /** The game checks once per this many seconds whether the floor is cleared. */
  checkIntervalSeconds: Positive,
  /** A bomb needs this long to detonate and clear the screen. */
  bombDelaySeconds: Schema.Finite.check(Schema.isGreaterThanOrEqualTo(0)),
  /** Drones never clear more floors per minute than this. */
  droneFloorsPerMinuteCap: Positive,
});
export type FloorClearTiming = typeof FloorClearTiming.Type;
