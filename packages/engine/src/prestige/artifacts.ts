import type { Artifact, ArtifactCapIncrease } from '@aiom/data';

/**
 * An artifact's max level: its base max level plus the Artifact Cap Increase, plus the Artifact
 * Tier 4 Cap Increase for Tier 4 (Template:GetArtifactCap rev 8823, GetTier4ArtifactCap
 * rev 8826). Pass the player's increases, or `@aiom/data`'s `artifactCapIncrease` for the cap
 * the wiki renders.
 */
export function artifactMaxLevel(
  artifact: Pick<Artifact, 'tier' | 'baseMaxLevel'>,
  increase: ArtifactCapIncrease,
): number {
  return (
    artifact.baseMaxLevel +
    increase.all +
    (artifact.tier === 4 ? increase.tier4 : 0)
  );
}
