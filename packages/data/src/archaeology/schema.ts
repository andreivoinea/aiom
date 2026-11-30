import { Schema } from 'effect';
import { CostSpecShape } from '../schema/cost';
import { WikiEffect } from '../schema/effect';
import { EntityId } from '../schema/id';
import { Requirement } from '../schema/requirement';

const Count = Schema.Int.check(Schema.isGreaterThanOrEqualTo(0));
const Positive = Schema.Finite.check(Schema.isGreaterThan(0));
const Percent = Schema.Finite.check(
  Schema.isGreaterThanOrEqualTo(0),
  Schema.isLessThanOrEqualTo(100),
);

/** Archaeology ascension: 0 before the first ascension, up to 2. */
export const ArchAscension = Schema.Literals([0, 1, 2]);
export type ArchAscension = typeof ArchAscension.Type;

export const ArchRarity = Schema.Literals([
  'Dirt',
  'Common',
  'Rare',
  'Epic',
  'Legendary',
  'Mythic',
  'Divine',
]);
export type ArchRarity = typeof ArchRarity.Type;

/** Rarities that drop fragments and have idols: every rarity but Dirt. */
export const FragmentRarity = Schema.Literals([
  'Common',
  'Rare',
  'Epic',
  'Legendary',
  'Mythic',
  'Divine',
]);
export type FragmentRarity = typeof FragmentRarity.Type;

/**
 * One block type. `fragments` is per kill, of the block's rarity; Dirt drops none and has no
 * armor (`null`). `minStage` is the first stage it spawns on, from `minAscension` on.
 */
export const ArchBlock = Schema.Struct({
  id: EntityId,
  sourceId: Schema.NonEmptyString,
  jsonIndex: Count,
  tier: Schema.Literals([1, 2, 3, 4]),
  rarity: ArchRarity,
  minStage: Schema.Int.check(Schema.isGreaterThanOrEqualTo(1)),
  minAscension: ArchAscension,
  hp: Positive,
  armor: Schema.NullOr(Positive),
  xp: Positive,
  fragments: Schema.NullOr(Positive),
});
export type ArchBlock = typeof ArchBlock.Type;

/** A stat-point skill: each point gives every effect once, up to `baseCap` points. */
export const ArchSkill = Schema.Struct({
  id: EntityId,
  sourceId: Schema.NonEmptyString,
  baseCap: Schema.Int.check(Schema.isGreaterThanOrEqualTo(1)),
  effects: Schema.NonEmptyArray(WikiEffect),
  unlockAscension: ArchAscension,
});
export type ArchSkill = typeof ArchSkill.Type;

/** `hits`: attacks the ability lasts. `cooldown` in seconds. */
export const ArchAbility = Schema.Struct({
  id: EntityId,
  sourceId: Schema.NonEmptyString,
  hits: Schema.Int.check(Schema.isGreaterThanOrEqualTo(1)),
  cooldown: Positive,
  effects: Schema.NonEmptyArray(WikiEffect),
  onCastEffects: Schema.Array(WikiEffect),
});
export type ArchAbility = typeof ArchAbility.Type;

/**
 * A fragment or gem upgrade. Each level gives every effect once. `unlocks` names a feature the
 * first level turns on. Its price per ascension is in `archUpgradeCosts`.
 */
export const ArchUpgrade = Schema.Struct({
  id: EntityId,
  sourceId: Schema.NonEmptyString,
  ascension: ArchAscension,
  maxLevel: Schema.Int.check(Schema.isGreaterThanOrEqualTo(1)),
  effects: Schema.Array(WikiEffect),
  unlocks: Schema.optionalKey(Schema.NonEmptyString),
  unlock: Requirement,
});
export type ArchUpgrade = typeof ArchUpgrade.Type;

/**
 * An idol. `effects` count once per idol owned, up to `baseCap` idols; `firstEffects` are the
 * one-time bonuses of the first idol. `unlock` gates crafting, `quest` gates the bonus.
 */
export const ArchIdol = Schema.Struct({
  id: EntityId,
  sourceId: Schema.NonEmptyString,
  jsonIndex: Count,
  rarity: FragmentRarity,
  ascension: ArchAscension,
  baseCap: Schema.Int.check(Schema.isGreaterThanOrEqualTo(1)),
  effects: Schema.NonEmptyArray(WikiEffect),
  firstEffects: Schema.Array(WikiEffect),
  unlock: Requirement,
  quest: Requirement,
});
export type ArchIdol = typeof ArchIdol.Type;

/** Chance in percent that an Idol Token rolls an idol of `rarity`. */
export const IdolTokenWeight = Schema.Struct({
  rarity: FragmentRarity,
  percent: Percent,
});
export type IdolTokenWeight = typeof IdolTokenWeight.Type;

/**
 * A block mod and the range it rolls in: Exp and Loot multiply the block's experience and
 * fragments (`x`), Speed adds attacks at double attack speed, Stamina adds stamina.
 */
export const ArchMod = Schema.Struct({
  id: EntityId,
  min: Positive,
  max: Positive,
  unit: Schema.Literals(['x', 'attacks', 'stamina']),
}).check(
  Schema.makeFilter((m) =>
    m.min <= m.max ? undefined : 'min must not exceed max',
  ),
);
export type ArchMod = typeof ArchMod.Type;

const ByAscension = Schema.Tuple([Positive, Positive, Positive]);

/**
 * Upgrade price factors per ascension (index 0–2), relative to Ascension 0, and the gem price cap
 * that applies only at Ascension 0.
 */
export const ArchAscensionCostFactors = Schema.Struct({
  gems: ByAscension,
  fragments: ByAscension,
  gemMaxCostAtAscension0: Positive,
});
export type ArchAscensionCostFactors = typeof ArchAscensionCostFactors.Type;

/**
 * From an ascension on, the Glimmering Geoduck tribute's fragment bonus per Mythic Chest owned
 * (Fishing) stops at `percent`, reached at `mythicChests` chests. Ascension 0 states no cap.
 */
export const GeoduckFragmentCap = Schema.Struct({
  ascension: ArchAscension,
  percent: Positive,
  mythicChests: Schema.Int.check(Schema.isGreaterThanOrEqualTo(1)),
});
export type GeoduckFragmentCap = typeof GeoduckFragmentCap.Type;

/** A cost series of one upgrade at one ascension (Archaeology/Costs). */
export const ArchUpgradeCost = Schema.Struct({
  upgrade: EntityId,
  ascension: ArchAscension,
  cost: CostSpecShape,
});
export type ArchUpgradeCost = typeof ArchUpgradeCost.Type;

/** From `stage` on, block HP and armor are multiplied again by these factors. */
export const BlockStatMultiplier = Schema.Struct({
  stage: Schema.Int.check(Schema.isGreaterThanOrEqualTo(1)),
  hp: Positive,
  armor: Positive,
});
export type BlockStatMultiplier = typeof BlockStatMultiplier.Type;

const byRarity = <S extends Schema.Top>(value: S) =>
  Schema.Struct({
    dirt: Schema.optionalKey(value),
    common: Schema.optionalKey(value),
    rare: Schema.optionalKey(value),
    epic: Schema.optionalKey(value),
    legendary: Schema.optionalKey(value),
    mythic: Schema.optionalKey(value),
    divine: Schema.optionalKey(value),
  });

/**
 * Spawn chance per block, in percent, on stages `fromStage`..`toStage` (`null`: and above). A
 * missing rarity does not spawn there.
 */
export const BlockSpawnChance = Schema.Struct({
  fromStage: Schema.Int.check(Schema.isGreaterThanOrEqualTo(1)),
  toStage: Schema.NullOr(Schema.Int.check(Schema.isGreaterThanOrEqualTo(1))),
  percent: byRarity(Percent),
}).check(
  Schema.makeFilter((c) =>
    c.toStage === null || c.fromStage <= c.toStage
      ? undefined
      : 'toStage must not be below fromStage',
  ),
);
export type BlockSpawnChance = typeof BlockSpawnChance.Type;

/** A boss stage's fixed layout: how many blocks of each rarity (24 in total). */
export const BossStage = Schema.Struct({
  stage: Schema.Int.check(Schema.isGreaterThanOrEqualTo(1)),
  blocks: byRarity(Schema.Int.check(Schema.isGreaterThanOrEqualTo(1))),
});
export type BossStage = typeof BossStage.Type;
