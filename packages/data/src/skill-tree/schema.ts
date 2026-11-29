import { Schema } from 'effect';
import { CostSpecShape } from '../schema/cost';
import { WikiEffect } from '../schema/effect';
import { EntityId } from '../schema/id';
import { Requirement } from '../schema/requirement';

const Count = Schema.Int.check(Schema.isGreaterThanOrEqualTo(0));
const Cell = Schema.Int.check(Schema.isGreaterThanOrEqualTo(1));

/** One node of the skill tree. `effects` count once per skill level. */
export const Skill = Schema.Struct({
  /**
   * `sourceId` in snake_case without apostrophes or trailing coordinates:
   * `free_thats_a_great_price`, `i_buried_it_here`.
   */
  id: EntityId,
  /** The skill's name, Module:SkillTree's key: `Free? That's A Great Price!`. */
  sourceId: Schema.NonEmptyString,
  /**
   * Index in the export's `skill_tree_nodes_array`. Not tree order: Guides/Working With
   * ExportStats/SkillTreeMap.
   */
  jsonIndex: Count,
  /** Grid cell of the node in the tree (Module:SkillTree `column`, `row`). */
  position: Schema.Struct({ column: Cell, row: Cell }),
  /**
   * The parent skill owned (`criteriaId` = its `sourceId`, ≥ 1) and the Obelisk Level, as
   * Module:SkillTree saves them.
   */
  unlock: Requirement,
  /** Skill Points per level; `maxLevel` is the skill's level cap. */
  cost: CostSpecShape,
  effects: Schema.Array(WikiEffect),
  /** What the skill unlocks, as the wiki writes it (`Unlock Gem Bomb`). */
  unlocks: Schema.optionalKey(Schema.NonEmptyString),
  /** The unlock works only while the game runs, not offline (Auto-Prestige, spell auto-casting). */
  onlineOnly: Schema.optionalKey(Schema.Literal(true)),
  /**
   * The most of the `per` quantity that counts (Block Bonker: Highest Stage 100; Pond Yield: 5000
   * Golden Frogs).
   */
  perCap: Schema.optionalKey(Count.check(Schema.isGreaterThan(0))),
  /**
   * The game version that added the skill, newer than its page's `gameVersion` tag (Look Mom, No
   * Hands! since 2.2.50, D36).
   */
  since: Schema.optionalKey(
    Schema.String.check(Schema.isPattern(/^\d+\.\d+\.\d+$/)),
  ),
});
export type Skill = typeof Skill.Type;
