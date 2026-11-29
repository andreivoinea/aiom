import { Schema } from 'effect';
import { WikiEffect } from '../schema/effect';
import { EntityId } from '../schema/id';
import { Piecewise } from '../schema/piecewise';
import { Stacking } from '../schema/stat-listing';

/**
 * The game version that introduced a card or effect line, newer than its page's `gameVersion` tag
 * (Pet Pet and Buns' Pet Quest Req line since 2.2.50). Older values are not stored (D36).
 */
const Since = Schema.String.check(Schema.isPattern(/^\d+\.\d+\.\d+$/));

/** The 15 card categories (User:Painezor/Cards/data categories table). */
export const CardCategory = Schema.Literals([
  'ore',
  'bar',
  'vein',
  'star',
  'fish',
  'legendary_fish',
  'bomb',
  'pet',
  'drone',
  'misc',
  'arch',
  'essence',
  'rune',
  'spell',
  'orb',
]);
export type CardCategory = typeof CardCategory.Type;

/**
 * One effect line of a card at its first three tiers, e.g. `Tin Ore Gain 1.50x` / `2x` / `4x`:
 * `effect` is the standard card's line, a gilded or polychrome card has the same line with
 * `gilded` or `polychrome` as its value. Polychrome is the base value; upgrades that raise it
 * (Cards' `4x-20.95x` ranges) are other packages' stat sources. Lines stay unresolved like every
 * `WikiEffect`.
 */
export const CardEffect = Schema.Struct({
  effect: WikiEffect,
  gilded: Schema.Finite,
  polychrome: Schema.Finite,
  /**
   * `multiply` where User:Painezor/Cards/data marks a `%` line `op=mul` (Galactic Void Portal
   * Multi `8%`): a stacking hint for the stat registry (D32), not a different value.
   */
  stacking: Schema.optionalKey(Stacking),
  since: Schema.optionalKey(Since),
});
export type CardEffect = typeof CardEffect.Type;

/**
 * A card. Bomb and arch cards' lines name stats of the card's own bomb or block (`Bomb Recharge
 * Bonus Chance`, the block's `Health`), like an ore modifier's `Health`.
 */
export const Card = Schema.Struct({
  /** `sourceId` without ` Card`, snake_case: `tin_ore`, `aries_star`, `super_star_misc`. */
  id: EntityId,
  /** Bucket:Cards `source_id`, also the requirement id other pages use (`Guppy Fish Card`). */
  sourceId: Schema.NonEmptyString,
  /** As the card lists write it: `Tin Ore`, `Aries`, `Bear Drone`. */
  name: Schema.NonEmptyString,
  category: CardCategory,
  /**
   * Position in the category: the card's entity's export index (misc cards: the data page's
   * `json_index`). The category's odds and gilding encodings are indexed by it. Absent where the
   * wiki gives none: essence, rune and orb cards, and the Pet Pet misc card.
   */
  index: Schema.optionalKey(Schema.Int.check(Schema.isGreaterThanOrEqualTo(0))),
  /**
   * Id of the thing the card is for, in the package that defines it: `tin` (ores), `tin_bar`
   * (bars), `bomb_bear` (drone suits), `crab` (pets). Misc cards have none.
   */
  entity: Schema.optionalKey(EntityId),
  effects: Schema.NonEmptyArray(CardEffect),
  since: Schema.optionalKey(Since),
});
export type Card = typeof Card.Type;

/** Absent where the wiki gives no value. */
const encoding = Schema.optionalKey(Piecewise);

/**
 * A category's gilding cost (paid once, in each of the three currencies) and drop odds per tier
 * (`1 in N` per roll: per ore mined, bar crafted, drone tick, …; a fueled drone ticks once a
 * second, twice on fuel-depletion floors, both scaled by game speed), each a `Piecewise`
 * over the card `index`, as Module:Cards resolves User:Painezor/Cards/data's `i:…` encodings.
 * A missing key or a `none` segment means the category has no value: no infernal tier (bombs,
 * arcanist cards), per-card values only (misc odds, pet and drone infernal odds), standard pet
 * odds (`1/(12 − new level)`, engine `petCardChance`).
 */
export const CardCategoryTerms = Schema.Struct({
  category: CardCategory,
  gildingGold: encoding,
  gildingPrestigePoints: encoding,
  gildingGems: encoding,
  standardOdds: encoding,
  polychromeOdds: encoding,
  infernalOdds: encoding,
});
export type CardCategoryTerms = typeof CardCategoryTerms.Type;

const positive = Schema.Finite.check(Schema.isGreaterThan(0));
const amount = Schema.optionalKey(Schema.NullOr(positive));

/**
 * One card's own values, replacing its category's: pet and drone gilding, misc odds, pet and
 * drone infernal odds (Cards' `round(98765 × (5 + n ÷ 2))`, stored rounded as its table shows).
 * `null`: the wiki gives this card no value and the category's does not apply (Pet Pet's
 * gilding: Cards/Card Costs/Misc predates the card).
 */
export const CardTermsOverride = Schema.Struct({
  card: EntityId,
  gildingGold: amount,
  gildingPrestigePoints: amount,
  gildingGems: amount,
  standardOdds: amount,
  polychromeOdds: amount,
  infernalOdds: amount,
  /**
   * Standard and polychrome odds roll once every this many seconds of the action, before game
   * speed, not once per action (Vydn: 5).
   */
  rollSeconds: Schema.optionalKey(positive),
  /**
   * Only 1 in this many actions can give the infernal shard, at `infernalOdds`; the rest give
   * none (Lootfrog, Golden and Big Lootfrog: 1 in 100 wears a flame hat).
   */
  infernalQualifierOdds: Schema.optionalKey(positive),
});
export type CardTermsOverride = typeof CardTermsOverride.Type;

/** What unlocks an infernal card set, by the id the defining package gives it. */
export const InfernalUnlock = Schema.Struct({
  kind: Schema.Literals([
    'tribute',
    'idol',
    'coal_upgrade',
    'pet_skin',
    'skill',
  ]),
  id: EntityId,
});
export type InfernalUnlock = typeof InfernalUnlock.Type;

const Bonus = Schema.Finite.check(Schema.isGreaterThanOrEqualTo(0));

/**
 * A category's infernal card set (Cards, Infernal Card Set Unlocks). Each infernal card of the set
 * adds `setBonus` and each infernal card of any set `allBonus` to the category's infernal
 * multiplier (engine `infernalCategoryMultiplier`).
 */
export const InfernalCardSet = Schema.Struct({
  category: CardCategory,
  setBonus: Bonus,
  allBonus: Bonus,
  /** Game version that added the set, as the article writes it (`2.1`). */
  versionAdded: Schema.String.check(Schema.isPattern(/^\d+\.\d+(?:\.\d+)?$/)),
  unlockedBy: Schema.NonEmptyArray(InfernalUnlock),
});
export type InfernalCardSet = typeof InfernalCardSet.Type;

/**
 * A card whose infernal tier has lines of its own (pets, drones, arch blocks) instead of a
 * stronger polychrome line. Each line holds the base bonus the category multiplier scales.
 */
export const CardInfernalEffects = Schema.Struct({
  card: EntityId,
  effects: Schema.NonEmptyArray(
    Schema.Struct({
      effect: WikiEffect,
      /** As on `CardEffect`: the data page's `op=mul` on a `%` line. */
      stacking: Schema.optionalKey(Stacking),
    }),
  ),
});
export type CardInfernalEffects = typeof CardInfernalEffects.Type;
