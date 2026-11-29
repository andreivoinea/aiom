import type {
  FounderTier,
  GiftMultiplier,
  GiftStackableRoll,
  SupplyDrop,
} from '@aiom/data';
import { founderData, storeData } from '@aiom/data';
import { roundHalfUp } from '../core/round';

const { freebieConstants, giftStackableRolls } = storeData;
const { founderTiers, highestWorldMultiplier } = founderData;

/**
 * A gift drop's multiplier at `obeliskLevel`: the base (1 + 0.08 × Obelisk level, Ascension
 * level + 1, or 1) times each bonus factor whose Obelisk level is reached (Store rev 31921).
 * The page lists the 60/64/70 bonuses in columns; reading them as cumulative is our assumption.
 */
export function giftDropMultiplier(
  row: GiftMultiplier,
  obeliskLevel: number,
  ascensionLevel = 0,
): number {
  const base =
    row.base === 'obelisk'
      ? 1 + obeliskLevel * 0.08
      : row.base === 'ascension'
        ? ascensionLevel + 1
        : 1;
  return row.bonuses.reduce(
    (m, b) => (obeliskLevel >= b.obeliskLevel ? m * b.factor : m),
    base,
  );
}

/**
 * A stacking roll's chance; the sticker roll is 0.5 % per sticker, counting at most 150.
 * `matchingStickers` counts only the stickers of the drop's type: each sticker raises its own
 * `10x … from Gifts Chance` (the Gem Sticker for Gems, the Relic Sticker for Relic Chests; Stickers
 * rev 31650, Stats/Stickers-Unlisted rev 28486). A drop with no sticker (Item Chests, Tier 2
 * Items, Idol Tokens, Gifts) passes 0, never the total sticker count.
 */
export function giftRollChance(
  roll: GiftStackableRoll,
  matchingStickers = 0,
): number {
  if (roll.chance !== undefined) return roll.chance;
  const counted = Math.min(matchingStickers, roll.maxStickers ?? Infinity);
  return counted * (roll.chancePerSticker ?? 0);
}

/**
 * Loot multiplier of a gift whose stacking rolls `hit` (ids): the product of their
 * multipliers, at most 1500x (Store rev 31921).
 */
export function giftLootMultiplier(hit: readonly string[]): number {
  const product = giftStackableRolls
    .filter((r) => hit.includes(r.id))
    .reduce((m, r) => m * r.multiplier, 1);
  return Math.min(product, freebieConstants.maxGiftLootMultiplier);
}

/**
 * Expected loot multiplier of a drop with `matchingStickers` stickers of its type (see
 * `giftRollChance`): the rolls are independent, so it is the product of 1 + p(m − 1). Every roll
 * hitting gives exactly the 1500x cap, so the cap never cuts.
 */
export function giftExpectedLootMultiplier(matchingStickers = 0): number {
  return giftStackableRolls.reduce(
    (m, r) =>
      m * (1 + giftRollChance(r, matchingStickers) * (r.multiplier - 1)),
    1,
  );
}

/** Drone Fuel from a gift: 41 + round((Obelisk − 18) × 2) ± 10, at least 30 (Store rev 31921). */
export function giftFuelRange(obeliskLevel: number): {
  readonly min: number;
  readonly max: number;
} {
  const mid = 41 + roundHalfUp((obeliskLevel - 18) * 2);
  return { min: Math.max(30, mid - 10), max: Math.max(30, mid + 10) };
}

/** Cherry charges from a gift: (Obelisk − 36) / 6 × roll + round(Bomb Cap / 100) (Store). */
export function giftCherryCharges(
  obeliskLevel: number,
  roll: number,
  bombCap: number,
): number {
  return ((obeliskLevel - 36) / 6) * roll + roundHalfUp(bombCap / 100);
}

function hwm(highestWorld: number): number {
  const value = highestWorldMultiplier[highestWorld - 1];
  if (value === undefined) {
    throw new RangeError(
      `no Highest World Multiplier for world ${String(highestWorld)}`,
    );
  }
  return value;
}

/** Gem jackpot (1 in 100): (3 at OB 70+, else 1) × HWM × (Obelisk × 10 + 50) (Founder rev 32612). */
export function founderJackpotGems(
  obeliskLevel: number,
  highestWorld: number,
): number {
  return (
    (obeliskLevel >= 70 ? 3 : 1) * hwm(highestWorld) * (obeliskLevel * 10 + 50)
  );
}

/** Relic Chest jackpot (1 in 500): HWM × (Obelisk × 3 + 10) (Founder rev 32612). */
export function founderJackpotRelicChests(
  obeliskLevel: number,
  highestWorld: number,
): number {
  return hwm(highestWorld) * (obeliskLevel * 3 + 10);
}

/**
 * A VIP tier effect at Founder tier `founderTier`: 0 before the tier is reached, then its base
 * plus `perTier` for each tier after it (Founder rev 32612).
 */
export function founderTierEffect(
  row: FounderTier,
  founderTier: number,
): number {
  if (founderTier < row.tier) return 0;
  return row.base + (row.perTier ?? 0) * (founderTier - row.tier);
}

function tierEffect(tier: number, founderTier: number): number {
  const row = founderTiers.find((t) => t.tier === tier);
  if (row === undefined) throw new Error(`no founder tier ${String(tier)}`);
  return founderTierEffect(row, founderTier);
}

/**
 * Supply drop loot per hour relative to tier 1: (60 / drop interval) × (1 + double chance) ×
 * (1 + 2 × triple chance) × (1 + 4 × golden chance), chances from tiers 2, 7 and 11. Our reading
 * of the Founder "Drops Per Hour" column; it reproduces all 13 stated values.
 */
export function founderDropsPerHourMultiplier(founderTier: number): number {
  const interval = tierEffect(1, founderTier);
  if (interval <= 0) throw new RangeError('founderTier must be at least 1');
  const double = tierEffect(2, founderTier) / 100;
  const triple = tierEffect(7, founderTier) / 100;
  const golden = tierEffect(11, founderTier) / 100;
  return (60 / interval) * (1 + double) * (1 + 2 * triple) * (1 + 4 * golden);
}

export interface SupplyDropContext {
  readonly worldsUnlocked: number;
  readonly obeliskLevel?: number;
  readonly highestStage?: number;
  /** Seconds per fishing tick (60 minus tick reduction). */
  readonly fishingTickSeconds?: number;
}

/**
 * One crate's amount (resources) or buff minutes: per world unlocked; Cherry Charges also per
 * Obelisk level with a floor; Archaeology seconds per Highest Stage; fishing ticks are 150 s of
 * ticks per world (Founder rev 32612).
 */
export function supplyDropAmount(
  drop: SupplyDrop,
  ctx: SupplyDropContext,
): number {
  const a = drop.amount;
  switch (a.kind) {
    case 'per_world':
      return ctx.worldsUnlocked * a.amount;
    case 'buff_per_world':
      return ctx.worldsUnlocked * a.minutes;
    case 'per_world_obelisk':
      return Math.max(
        a.min,
        ctx.worldsUnlocked * (ctx.obeliskLevel ?? 0) * a.amount,
      );
    case 'per_highest_stage':
      return (ctx.highestStage ?? 0) * a.perStage + a.amount;
    case 'per_world_tick':
      return (ctx.worldsUnlocked * a.seconds) / (ctx.fishingTickSeconds ?? 60);
  }
}
