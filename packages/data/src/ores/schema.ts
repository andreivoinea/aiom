import { Schema } from 'effect';
import { CostSpecShape } from '../schema/cost';
import { WikiEffect } from '../schema/effect';
import { EntityId } from '../schema/id';
import { Piecewise } from '../schema/piecewise';

const Floor = Schema.Int.check(Schema.isGreaterThanOrEqualTo(1));
const World = Schema.Int.check(Schema.isBetween({ minimum: 1, maximum: 4 }));

/**
 * The World 2+ ore modifier: an effect line while the ore is mined (`Damage -50%`, `Health +200%`,
 * `Golden floor =50%`), or `crit_only`: only that pickaxe crit tier or a higher one damages it
 * (`Ultra crit+ only`). Effect lines stay unresolved (see `WikiEffect`); a `Health` line raises
 * the ore's own health and nothing else.
 */
export const OreModifier = Schema.Union([
  Schema.Struct({ kind: Schema.Literal('effect'), effect: WikiEffect }),
  Schema.Struct({
    kind: Schema.Literal('crit_only'),
    crit: Schema.Literals(['super', 'ultra', 'omega']),
  }),
]);
export type OreModifier = typeof OreModifier.Type;

export const Ore = Schema.Struct({
  id: EntityId,
  /** Bucket:Ore `source_id`, the in-game name without ` Ore`. */
  sourceId: Schema.NonEmptyString,
  /** Export index: 0-based position in game order. */
  jsonIndex: Schema.Int.check(Schema.isGreaterThanOrEqualTo(0)),
  world: World,
  /** First and last floor the ore spawns on. */
  minFloor: Floor,
  maxFloor: Floor,
  modifier: Schema.optionalKey(OreModifier),
}).check(
  Schema.makeFilter((ore) =>
    ore.minFloor <= ore.maxFloor ? undefined : 'minFloor must be <= maxFloor',
  ),
);
export type Ore = typeof Ore.Type;

/** The bar crafted from each ore; `sourceId` is the in-game bar name. */
export const Bar = Schema.Struct({
  id: EntityId,
  ore: EntityId,
  sourceId: Schema.NonEmptyString,
  jsonIndex: Schema.Int.check(Schema.isGreaterThanOrEqualTo(0)),
});
export type Bar = typeof Bar.Type;

/**
 * Inputs of the ore value chains (`@aiom/engine` `oreValues`). Every ore after the first
 * derives its values from the ore before it; the entries below are the per-ore exceptions.
 */
export const OreValueSpec = Schema.Struct({
  health: Schema.Struct({
    /** Health of the first ore. */
    start: Schema.Finite,
    /** The ore's health step is multiplied by `factor` (Lapis ×2). */
    factors: Schema.Array(
      Schema.Struct({ ore: EntityId, factor: Schema.Finite }),
    ),
  }),
  xp: Schema.Struct({
    start: Schema.Finite,
    /** Raises the XP growth factor of every later ore by `increase` (Lapis +0.2). */
    growthIncreases: Schema.Array(
      Schema.Struct({ ore: EntityId, increase: Schema.Finite }),
    ),
  }),
  sellPrice: Schema.Struct({
    start: Schema.Finite,
    /** Sell price multiplier by ore `jsonIndex`. */
    multiplier: Piecewise,
  }),
  /** Base ores per bar; level = ore `jsonIndex` + 1, resource `Ore` (that bar's own ore). */
  barCost: CostSpecShape,
});
export type OreValueSpec = typeof OreValueSpec.Type;

/** An ore mark (Ores "Ore marks"): an icon a source puts on an ore. */
export const OreMark = Schema.Struct({
  id: EntityId,
  name: Schema.NonEmptyString,
  /** The ore multiplier of a marked rock, where Ores states one (Triple Rock: 3x ore). */
  oreMultiplier: Schema.optionalKey(
    Schema.Finite.check(Schema.isGreaterThan(0)),
  ),
  /** `Page#anchor` links of the bombs, items and stats that apply the mark. */
  sources: Schema.Array(Schema.NonEmptyString),
});
export type OreMark = typeof OreMark.Type;
