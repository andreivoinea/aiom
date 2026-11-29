import { Schema } from 'effect';
import { Requirement } from '../schema/requirement';
import { WikiEffect } from '../schema/effect';
import { EntityId } from '../schema/id';

const Positive = Schema.Finite.check(Schema.isGreaterThan(0));
/** A probability, 0–1. */
const Chance = Schema.Finite.check(
  Schema.isBetween({ minimum: 0, maximum: 1 }),
);

const Amount = Schema.Struct({
  resource: Schema.NonEmptyString,
  amount: Positive,
});

/**
 * A store bonus as the page words it, in the wiki's effect grammar (`WikiEffect`): `+5x` is
 * operator `+` (5 added to the multiplier), `1.10x` no operator with unit `x` (a factor), `x1.25`
 * operator `x`. `compounds`: each level multiplies by `value` again, value^level (`5x per level
 * (multiplicative)`), which the grammar cannot say; only a factor line (no operator, unit `x`)
 * has it. A resolver must read `compounds` before the grammar's rules: Chest Meter Fill Rate at
 * level 5 is 5^5 = 3125x, not 1 + 4·5 = 21x. A store effect is also a valid `WikiEffect`, so a
 * resolver that knows only `WikiEffect` gets that wrong silently. Store labels are not mapped to
 * the stat registry yet.
 */
export const StoreEffect = WikiEffect.mapFields(
  (fields) => ({
    ...fields,
    compounds: Schema.optionalKey(Schema.Literal(true)),
  }),
  // WikiEffect's per/perAmount check reads only those two fields, so it holds here too.
  { unsafePreserveChecks: true },
).check(
  Schema.makeFilter((effect) =>
    effect.compounds === true && (effect.operator !== '' || effect.unit !== 'x')
      ? 'compounds needs a factor line (no operator, unit x)'
      : undefined,
  ),
);
export type StoreEffect = typeof StoreEffect.Type;

/** Freebie Pack values; chances are percent. */
export const FreebieConstants = Schema.Struct({
  cooldownSeconds: Positive,
  minCooldownSecondsF2p: Positive,
  minCooldownSecondsIap: Positive,
  bankedBase: Positive,
  bankedMaxF2p: Positive,
  bankedMaxIap: Positive,
  gemsBase: Positive,
  gemsMaxF2p: Positive,
  gemsMaxIap: Positive,
  itemChests: Positive,
  relicChestChance: Positive,
  skillBitChance: Positive,
  skillBitsPerSkillPoint: Positive,
  instantRefreshMaxF2p: Positive,
  instantRefreshMaxIap: Positive,
  jackpotMaxF2p: Positive,
  jackpotMaxIap: Positive,
  /** Rolls a jackpot freebie makes instead of one. */
  jackpotRolls: Positive,
  /** Treasure Hunter: +1 % relic chance per this many relic chests opened. */
  treasureHunterRelicChestsPerPercent: Positive,
  stonksChance: Positive,
  stonksGems: Positive,
  stonksItemChests: Positive,
  stonksRelicChests: Positive,
  superStonksMultiplier: Positive,
  ultraStonksMultiplier: Positive,
  maxGiftLootMultiplier: Positive,
});
export type FreebieConstants = typeof FreebieConstants.Type;

/** A value pack (real-money bundle). */
export const ValuePack = Schema.Struct({
  id: EntityId,
  name: Schema.NonEmptyString,
  contents: Schema.Array(Amount),
  effects: Schema.Array(StoreEffect),
  /** What the pack does that is neither an amount nor a bonus (unlocks). */
  specials: Schema.Array(EntityId),
  /** When the pack shows, as the page words it; `null`: always. Absent where the page has ???. */
  unlock: Schema.optionalKey(Schema.NullOr(Schema.NonEmptyString)),
  /** The pack disappears once its content is bought with gems (Gem Unlocks). */
  gemUnlockAlternative: Schema.optionalKey(Schema.Literal(true)),
  /** VIP Lounge points; `null` where the page has ??? or no column. */
  vipPoints: Schema.NullOr(Positive),
});
export type ValuePack = typeof ValuePack.Type;

/** The Event Bundle: fixed amounts plus amounts by world (`null`: none in that world). */
export const EventBundle = Schema.Struct({
  fixed: Schema.Array(Amount),
  byWorld: Schema.Array(
    Schema.Struct({
      resource: Schema.NonEmptyString,
      amounts: Schema.Array(Schema.NullOr(Positive)),
    }),
  ),
  maxPerEvent: Positive,
});
export type EventBundle = typeof EventBundle.Type;

const GiftReward = Schema.Union([
  /** `min`/`max` absent: the amount is a formula (Drone Fuel, `giftFuelRange`). */
  Schema.Struct({
    kind: Schema.Literal('resource'),
    resource: Schema.NonEmptyString,
    min: Schema.optionalKey(Positive),
    max: Schema.optionalKey(Positive),
  }),
  Schema.Struct({
    kind: Schema.Literal('buff'),
    buff: Schema.NonEmptyString,
    minMinutes: Positive,
    maxMinutes: Positive,
  }),
]);

/**
 * One gift roll. Base rolls share a `slot`; the one whose requirement holds is used. Slot 11
 * compares `Golden Ore Chance Without Lasagna` (the Store footnote: Lasagna's chance doesn't count).
 */
export const GiftRoll = Schema.Struct({
  roll: Schema.Literals(['base', 'rare']),
  slot: Schema.optionalKey(Schema.Int.check(Schema.isGreaterThan(0))),
  reward: GiftReward,
  chance: Chance,
  requirement: Schema.optionalKey(Requirement),
  /**
   * Duplicate protection of the skin rolls: while `when` holds the roll gives this `reward`
   * instead, at the same place and chance. It is not a skin, so the loot multiplier rolls apply
   * (the Store footnote says so for the Gilded Skin's 25 Gifts). Criteria: `Skins` /
   * `Unowned Miner Skins` (base skins not owned) and `Gildable Miner Skins` (owned base skins
   * without their Gilded Skin).
   */
  replacement: Schema.optionalKey(
    Schema.Struct({ when: Requirement, reward: GiftReward }),
  ),
});
export type GiftRoll = typeof GiftRoll.Type;

/**
 * A gift drop multiplier: `obelisk` base 1 + 0.08 × Obelisk level, `ascension` base Ascension
 * level + 1, `none` base 1; then each bonus factor from its Obelisk level on.
 */
export const GiftMultiplier = Schema.Struct({
  drop: Schema.NonEmptyString,
  base: Schema.Literals(['obelisk', 'ascension', 'none']),
  bonuses: Schema.Array(
    Schema.Struct({ obeliskLevel: Positive, factor: Positive }),
  ),
});
export type GiftMultiplier = typeof GiftMultiplier.Type;

/** A stacking loot roll: fixed `chance`, or `chancePerSticker` up to `maxStickers`. */
export const GiftStackableRoll = Schema.Struct({
  id: EntityId,
  multiplier: Positive,
  chance: Schema.optionalKey(Chance),
  chancePerSticker: Schema.optionalKey(Chance),
  maxStickers: Schema.optionalKey(Positive),
});
export type GiftStackableRoll = typeof GiftStackableRoll.Type;

export const Perk = Schema.Struct({
  id: EntityId,
  name: Schema.NonEmptyString,
  effects: Schema.Array(StoreEffect),
});
export type Perk = typeof Perk.Type;

export const PerkBundle = Schema.Struct({
  id: EntityId,
  /** `perks` ids. */
  perks: Schema.Array(EntityId),
  bonusGems: Positive,
});
export type PerkBundle = typeof PerkBundle.Type;

export const FoundersBundle = Schema.Struct({
  contents: Schema.Array(Amount),
  effects: Schema.Array(StoreEffect),
});
export type FoundersBundle = typeof FoundersBundle.Type;

/** `maxAmount`: the high end where the page gives a range. */
const PackAmount = Schema.Struct({
  ...Amount.fields,
  maxAmount: Schema.optionalKey(Positive),
});

export const ResourcePack = Schema.Struct({
  id: EntityId,
  /** `null`: free (Freebie Pack) or real money (Mythic Gift Pack). */
  price: Schema.NullOr(Amount),
  /**
   * Contents; the Freebie Pack's gems are its base. Mythic Gift Pack: 20 Gifts without Founder,
   * up to 25 by Founder tier (the per-tier amounts are not stated).
   */
  contents: Schema.Array(PackAmount),
});
export type ResourcePack = typeof ResourcePack.Type;

/** Something bought once for gems. */
export const PriceItem = Schema.Struct({ id: EntityId, gemCost: Positive });
export type PriceItem = typeof PriceItem.Type;

export const GemUpgrade = Schema.Struct({
  id: EntityId,
  name: Schema.NonEmptyString,
  perLevel: Schema.NonEmptyArray(StoreEffect),
  baseMaxLevel: Positive,
  /** Gems per level as the page lists it. */
  gemCost: Positive,
});
export type GemUpgrade = typeof GemUpgrade.Type;

export const GemUpgradeCapSources = Schema.Struct({
  /** Cap increase of the base / gilded / platinized statue. */
  statueOfHygiene: Schema.Array(Positive),
  statueOfCraftmanship: Schema.Array(Positive),
  minosPerLevel: Positive,
  minosMax: Positive,
});
export type GemUpgradeCapSources = typeof GemUpgradeCapSources.Type;

export const GemPack = Schema.Struct({
  id: EntityId,
  gems: Positive,
  /** Bonus over buying small packs, percent; `null` for the small pack. */
  bonusPercent: Schema.NullOr(Positive),
});
export type GemPack = typeof GemPack.Type;

/**
 * A VIP Lounge tier: reaching it unlocks `effect` at `base` (in `unit`: `%`, `x`, `min` or
 * plain), and every later tier adds `perTier` (`null` where the page has ???). Every tier adds:
 * `x` is added to the stat's multiplier (tier 4 `Bomb Of Plenty Multiplier +2x`), not a factor.
 */
export const FounderTier = Schema.Struct({
  tier: Schema.Int.check(Schema.isBetween({ minimum: 1, maximum: 13 })),
  points: Positive,
  effect: Schema.NonEmptyString,
  base: Positive,
  unit: Schema.Literals(['%', 'x', 'min', '']),
  perTier: Schema.NullOr(Schema.Finite),
  atTier13: Positive,
  /** Supply drops per hour relative to tier 1, as the page states it. */
  dropsPerHourMultiplier: Positive,
});
export type FounderTier = typeof FounderTier.Type;

/** How much one supply drop crate gives (see `supplyDropAmount`). */
const SupplyAmount = Schema.Union([
  Schema.Struct({
    kind: Schema.Literal('per_world'),
    resource: Schema.NonEmptyString,
    amount: Positive,
  }),
  Schema.Struct({
    kind: Schema.Literal('buff_per_world'),
    buff: Schema.NonEmptyString,
    minutes: Positive,
  }),
  Schema.Struct({
    kind: Schema.Literal('per_world_obelisk'),
    resource: Schema.NonEmptyString,
    amount: Positive,
    min: Positive,
  }),
  Schema.Struct({
    kind: Schema.Literal('per_highest_stage'),
    resource: Schema.NonEmptyString,
    perStage: Positive,
    amount: Positive,
  }),
  Schema.Struct({
    kind: Schema.Literal('per_world_tick'),
    resource: Schema.NonEmptyString,
    seconds: Positive,
  }),
]);

export const SupplyDrop = Schema.Struct({
  id: EntityId,
  amount: SupplyAmount,
  requirement: Schema.optionalKey(Requirement),
});
export type SupplyDrop = typeof SupplyDrop.Type;

const JackpotReward = Schema.Union([
  Schema.Struct({ kind: Schema.Literal('fixed'), ...Amount.fields }),
  /** `founderJackpotGems` / `founderJackpotRelicChests`. */
  Schema.Struct({
    kind: Schema.Literals(['obelisk_gems', 'obelisk_relic_chests']),
  }),
]);

export const FounderJackpot = Schema.Struct({
  id: EntityId,
  chance: Chance,
  rewards: Schema.NonEmptyArray(JackpotReward),
  requirement: Schema.optionalKey(Requirement),
});
export type FounderJackpot = typeof FounderJackpot.Type;

/** A reward for owning `skins` miner skins. */
export const SkinReward = Schema.Struct({
  skins: Schema.Int.check(Schema.isGreaterThan(0)),
  effects: Schema.optionalKey(Schema.Array(StoreEffect)),
  /** Relic rolls give Mythic at this chance instead of 1 %. */
  mythicRelicChance: Schema.optionalKey(Chance),
  /** Unlocks this golden item (`goldenItems` id). */
  unlockItem: Schema.optionalKey(EntityId),
});
export type SkinReward = typeof SkinReward.Type;

export const SkinConstants = Schema.Struct({
  surnameChance: Chance,
  numberPlateChance: Chance,
  easterEggSkinChance: Chance,
  giftSkinChance: Chance,
  gildedSkinChance: Chance,
  skinsWithRewards: Positive,
  bagSetItemDurationPercent: Positive,
  bagSetBombCapacityPercent: Positive,
  bagSets: Positive,
});
export type SkinConstants = typeof SkinConstants.Type;

export const RewardCode = Schema.Struct({
  code: Schema.NonEmptyString,
  rewards: Schema.NonEmptyArray(
    Schema.Union([Amount, Schema.Struct({ unlock: EntityId })]),
  ),
  /** Needs cloud saving enabled. */
  cloudSave: Schema.Boolean,
  requirement: Schema.optionalKey(Requirement),
});
export type RewardCode = typeof RewardCode.Type;
