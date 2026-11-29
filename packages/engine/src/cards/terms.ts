import type {
  Card,
  CardCategoryTerms,
  CardTermsOverride,
  Piecewise,
} from '@aiom/data';
import { piecewiseAt } from '../core/piecewise';

/** One card's gilding cost and `1 in N` drop odds per tier; a key is absent where none applies. */
export interface CardTerms {
  readonly gildingGold?: number;
  readonly gildingPrestigePoints?: number;
  readonly gildingGems?: number;
  readonly standardOdds?: number;
  readonly polychromeOdds?: number;
  readonly infernalOdds?: number;
  /** Standard and polychrome odds roll once every this many seconds, before game speed. */
  readonly rollSeconds?: number;
  /** Only 1 in this many actions can give the infernal shard, at `infernalOdds`. */
  readonly infernalQualifierOdds?: number;
}

const KEYS = [
  'gildingGold',
  'gildingPrestigePoints',
  'gildingGems',
  'standardOdds',
  'polychromeOdds',
  'infernalOdds',
] as const;

function valueAt(
  encoding: Piecewise | undefined,
  card: Card,
  key: string,
): number | undefined {
  if (encoding === undefined) return undefined;
  if (card.index !== undefined) return piecewiseAt(encoding, card.index);
  const [only, ...rest] = encoding;
  if (rest.length > 0 || only.kind === 'linear' || only.kind === 'geometric') {
    throw new Error(`card ${card.id} has no index to read its ${key} at`);
  }
  return piecewiseAt(encoding, 0);
}

/**
 * A card's gilding cost and drop odds (Module:Cards): its own override, else its category's
 * encoding at the card's `index`, plus the override's roll qualifiers. An override's `null`
 * leaves the key absent (unknown). A card without an index reads a single constant or `none`
 * segment only. Fish odds are not rounded: the wiki shows them rounded down (Stonescale Carp
 * 1,477,459.9 → 1,477,459) as display only.
 */
export function cardTerms(
  card: Card,
  category: CardCategoryTerms,
  override?: CardTermsOverride,
): CardTerms {
  if (category.category !== card.category) {
    throw new Error(
      `card ${card.id} is ${card.category}, not ${category.category}`,
    );
  }
  if (override !== undefined && override.card !== card.id) {
    throw new Error(`override for ${override.card} given for card ${card.id}`);
  }
  const terms: { -readonly [K in keyof CardTerms]: CardTerms[K] } = {};
  for (const key of KEYS) {
    const own = override?.[key];
    const value =
      own === null ? undefined : (own ?? valueAt(category[key], card, key));
    if (value !== undefined) terms[key] = value;
  }
  if (override?.rollSeconds !== undefined) {
    terms.rollSeconds = override.rollSeconds;
  }
  if (override?.infernalQualifierOdds !== undefined) {
    terms.infernalQualifierOdds = override.infernalQualifierOdds;
  }
  return terms;
}

/**
 * Chance (0–1) to get a pet's standard card when it reaches `newLevel`: 1/(12 − newLevel), so
 * 10% at level 2 and certain at level 11 (Cards, Pet card odds; Pets rev 32896). Level 1 is
 * bought, not a level-up, so it has no roll. A pet held at its level cap keeps rolling at the
 * chance of the level above the cap.
 */
export function petCardChance(newLevel: number): number {
  if (!Number.isInteger(newLevel) || newLevel < 2 || newLevel > 11) {
    throw new RangeError(
      `newLevel ${String(newLevel)} must be an integer from 2 to 11`,
    );
  }
  return 1 / (12 - newLevel);
}
