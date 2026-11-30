import { Schema } from 'effect';
import { CostSpecShape } from '../schema/cost';
import { WikiEffect } from '../schema/effect';
import { EntityId } from '../schema/id';
import { Requirement } from '../schema/requirement';

const Count = Schema.Int.check(Schema.isGreaterThanOrEqualTo(0));
const Level = Schema.Int.check(Schema.isGreaterThanOrEqualTo(1));
const Positive = Schema.Finite.check(Schema.isGreaterThan(0));
const Percent = Schema.Finite.check(
  Schema.isGreaterThan(0),
  Schema.isLessThanOrEqualTo(100),
);

/** An amount of one resource, e.g. 1000 Ash Rune. */
const ResourceAmount = Schema.Struct({
  resource: Schema.NonEmptyString,
  amount: Positive,
});

/**
 * A debuff an essence block can put on the player: `chance` in percent per hit, `duration` in
 * seconds. Weaken scales damage and Daze attack speed by `modifier`; Stun has none.
 */
export const EssenceDebuff = Schema.Struct({
  debuff: Schema.Literals(['Stun', 'Weaken', 'Daze']),
  chance: Percent,
  duration: Positive,
  modifier: Schema.optionalKey(Positive),
}).check(
  Schema.makeFilter((d) =>
    (d.debuff === 'Stun') === (d.modifier === undefined)
      ? undefined
      : 'Stun has no modifier; Weaken and Daze need one',
  ),
);
export type EssenceDebuff = typeof EssenceDebuff.Type;

/** An essence block: `regeneration` in HP per second, `respawn` in seconds. */
export const Essence = Schema.Struct({
  id: EntityId,
  sourceId: Schema.NonEmptyString,
  hp: Positive,
  armor: Positive,
  regeneration: Positive,
  respawn: Positive,
  debuffs: Schema.Array(EssenceDebuff),
});
export type Essence = typeof Essence.Type;

/**
 * An Essence or Exchange upgrade. Each level gives every effect once. `unlock` names the levels
 * needed in the upgrade before it; `unlocksEssences` are the mines its levels open, in order. A
 * mine the wiki gives no stats for (Chromatic Essence) is left out.
 */
export const ArcanistUpgrade = Schema.Struct({
  id: EntityId,
  sourceId: Schema.NonEmptyString,
  maxLevel: Level,
  effects: Schema.Array(WikiEffect),
  unlocksEssences: Schema.optionalKey(Schema.NonEmptyArray(EntityId)),
  unlock: Requirement,
});
export type ArcanistUpgrade = typeof ArcanistUpgrade.Type;

/** A rune and the altar that crafts it from `essence`; the first altar is free (`[]`). */
export const Rune = Schema.Struct({
  id: EntityId,
  sourceId: Schema.NonEmptyString,
  essence: EntityId,
  altarUnlockCost: Schema.Array(ResourceAmount),
});
export type Rune = typeof Rune.Type;

export const Orb = Schema.Struct({
  id: EntityId,
  sourceId: Schema.NonEmptyString,
});
export type Orb = typeof Orb.Type;

/** One of the three upgrades every altar has; its price is in `altarUpgradeCosts`. */
export const AltarUpgrade = Schema.Struct({
  id: EntityId,
  rune: EntityId,
  kind: Schema.Literals(['capacity', 'travel_time', 'craft_multiplier']),
  maxLevel: Level,
  effects: Schema.NonEmptyArray(WikiEffect),
});
export type AltarUpgrade = typeof AltarUpgrade.Type;

/**
 * A spell at level 0 and potency 0: `passive` always applies once unlocked, `active` while cast
 * for `duration` seconds (real time). `castCost` is paid per cast.
 */
export const Spell = Schema.Struct({
  id: EntityId,
  sourceId: Schema.NonEmptyString,
  jsonIndex: Count,
  passive: WikiEffect,
  active: WikiEffect,
  duration: Positive,
  castCost: Schema.NonEmptyArray(ResourceAmount),
});
export type Spell = typeof Spell.Type;

/**
 * How levels and potency ranks scale a spell: each level adds `levelGain` percent to passive and
 * active, each potency rank `potencyGain` percent to passive, active, duration and level-up
 * chance; the two factors multiply. A level-up is 1 in (level + 1) × `levelUpBase` ÷ potency
 * factor ÷ level-up multiplier.
 */
export const SpellScaling = Schema.Struct({
  maxLevel: Level,
  maxPotency: Level,
  levelGain: Positive,
  potencyGain: Positive,
  levelUpBase: Positive,
});
export type SpellScaling = typeof SpellScaling.Type;

/** Fish a wizard asks for per trade from each of `docks` (Fishing dock ids). */
export const FishTradeCost = Schema.Struct({
  docks: Schema.NonEmptyArray(EntityId),
  fishPerTrade: Positive,
});
export type FishTradeCost = typeof FishTradeCost.Type;

/** A cost series keyed by the upgrade or spell it prices. */
export const ArcanistCost = Schema.Struct({
  for: EntityId,
  cost: CostSpecShape,
});
export type ArcanistCost = typeof ArcanistCost.Type;
