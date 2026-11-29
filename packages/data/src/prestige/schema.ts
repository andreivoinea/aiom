import { Schema } from 'effect';
import { CostSpecShape } from '../schema/cost';
import { EntityId } from '../schema/id';
import { StatEffect } from '../schema/stat';

export const ArtifactTier = Schema.Literals([1, 2, 3, 4]);
export type ArtifactTier = typeof ArtifactTier.Type;

/** One Prestige artifact. Effects are per level; levels cost Prestige Points. */
export const Artifact = Schema.Struct({
  /** `t<tier>_<name>`, from the Prestige anchor `Artifacts_T<tier>_<Name>`. */
  id: EntityId.check(Schema.isPattern(/^t[1-4]_/)),
  tier: ArtifactTier,
  name: Schema.NonEmptyString,
  /** Max level before any Artifact (Tier 4) Cap Increase. */
  baseMaxLevel: Schema.Int.check(Schema.isGreaterThanOrEqualTo(1)),
  effects: Schema.NonEmptyArray(StatEffect),
  /**
   * The effects scale with this count too (Module:StatSource `per`): Tier 4 "per Statue
   * Owned" counts a gilded statue as 2 and a platinized one as 3.
   */
  per: Schema.optionalKey(Schema.Literal('Statue Owned')),
  /** Prestige/Costs table; its `maxLevel` is the wiki's rendered cap, see `artifactCapIncrease`. */
  cost: CostSpecShape,
});
export type Artifact = typeof Artifact.Type;

const Increase = Schema.Int.check(Schema.isGreaterThanOrEqualTo(0));

/** Artifact cap increases: `all` applies to every tier, `tier4` to Tier 4 on top. */
export const ArtifactCapIncrease = Schema.Struct({
  all: Increase,
  tier4: Increase,
});
export type ArtifactCapIncrease = typeof ArtifactCapIncrease.Type;
