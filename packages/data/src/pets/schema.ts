import { Schema } from 'effect';
import { WikiEffect } from '../schema/effect';
import { EntityId } from '../schema/id';
import { Requirement } from '../schema/requirement';

const Count = Schema.Int.check(Schema.isGreaterThanOrEqualTo(0));
const Level = Schema.Int.check(Schema.isGreaterThanOrEqualTo(1));
const Positive = Schema.Finite.check(Schema.isGreaterThan(0));

/**
 * A pet. Level 1 is bought with gems; each trigger after that rolls a level-up at 1 in
 * (current level × `levelUpOdds`) (Module:PetLevelChance, engine `petLevelUpOdds`). `effects`
 * count once per pet level.
 */
export const Pet = Schema.Struct({
  /** `sourceId`, snake_case: `happy_bot`, `mr_nibbles`. */
  id: EntityId,
  /** User:Painezor/Pets/Data `source_id`, the pet's name. */
  sourceId: Schema.NonEmptyString,
  /** Index in the export's pet arrays (`pet_array`). */
  jsonIndex: Count,
  costGems: Positive,
  /** Obelisk level and total level of the pets owned. */
  unlock: Requirement,
  levelUpOdds: Positive,
  /** Level cap before any cap increase, and the highest cap the increases reach (Level Caps). */
  baseLevelCap: Level,
  maxLevel: Level,
  effects: Schema.Array(WikiEffect),
});
export type Pet = typeof Pet.Type;

/**
 * A pet skin: the regular skin (pet level 5) with a one-time bonus, or the quest skin (pet level
 * 10 and the regular skin), which unlocks the pet's quest and has no bonus of its own.
 */
export const PetSkin = Schema.Struct({
  /** `sourceId`, snake_case: `crab_skin`, `crab_quest_skin`. */
  id: EntityId,
  sourceId: Schema.NonEmptyString,
  pet: EntityId,
  /** The skin's in-game name, e.g. `Sizzle McSnaps`. */
  name: Schema.NonEmptyString,
  quest: Schema.Boolean,
  costGems: Positive,
  /**
   * The pet's level (`criteriaId` = the pet's `sourceId`); the quest skin also needs the regular
   * skin (its `sourceId` ≥ 1).
   */
  unlock: Requirement,
  effects: Schema.Array(WikiEffect),
});
export type PetSkin = typeof PetSkin.Type;

/**
 * A pet quest. The article's rank-r XP row (Pets rev 32896) is the XP to reach rank r, so a quest
 * at rank r needs row r + 1 to rank up (owner in-game, D38/D40: Crab rank 8 needs 6,145 XP and
 * Dwarf rank 4 needs 3,525, rows 9 and 5 less a −4% Pet Quest Req card): engine `petQuestRankXp`
 * from `xpBase` and `xpScaling`. The rows stop at `maxRank`, which has no rank-up. `effects` count
 * rank + 1 times once `skin` is owned, and not at all before: rank 0 already gives the bonus (owner
 * in-game, D40). Ranks stop at `baseRankCap` until a cap increase, at most `maxRank`.
 */
export const PetQuest = Schema.Struct({
  /** `<pet>_quest`. */
  id: EntityId,
  /** User:Painezor/Pets/Data `pet_quests` `source_id` (the quest skin's). */
  sourceId: Schema.NonEmptyString,
  pet: EntityId,
  /** The quest skin that unlocks it. */
  skin: EntityId,
  xpBase: Positive,
  xpScaling: Positive,
  baseRankCap: Level,
  maxRank: Level,
  effects: Schema.Array(WikiEffect),
});
export type PetQuest = typeof PetQuest.Type;
