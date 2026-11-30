import { type LootbugBuff, storeData } from '@aiom/data';
import { requirementMet } from '../core/requirement';

type ValueOf = (criteriaId: string, criteriaMenu?: string) => number;

/** Chance of one option in a weighted roll: weight / Σ weights (Lootbugs rev 31651). */
export function weightChance(
  weight: number,
  weights: readonly number[],
): number {
  const total = weights.reduce((sum, w) => sum + w, 0);
  if (!(total > 0)) throw new RangeError('weights must sum to more than 0');
  return weight / total;
}

export interface LootbugWeightOptions {
  /**
   * Use a buff's `laterWeight` (Cherry Charges `20-0`). The page gives no trigger for it, so
   * the caller picks the scenario. Default `false`: the first weight.
   */
  readonly laterWeight?: boolean;
}

/**
 * A buff's weight for the player `valueOf` describes: 0 while its requirement is unmet,
 * otherwise its `laterWeight` when `options.laterWeight` asks for it, else the weight of its
 * first met weight change, else its base weight.
 */
export function lootbugBuffWeight(
  buff: LootbugBuff,
  valueOf: ValueOf,
  options: LootbugWeightOptions = {},
): number {
  if (buff.requirement && !requirementMet(buff.requirement, valueOf)) return 0;
  if (options.laterWeight === true && buff.laterWeight !== undefined)
    return buff.laterWeight;
  const change = buff.weightChanges?.find((c) =>
    requirementMet(c.requirement, valueOf),
  );
  return change?.weight ?? buff.weight;
}

/** Chance of each buff of `kind` (by id) when one is rolled for that player. */
export function lootbugBuffChances(
  buffs: readonly LootbugBuff[],
  kind: LootbugBuff['kind'],
  valueOf: ValueOf,
  options: LootbugWeightOptions = {},
): ReadonlyMap<string, number> {
  const pool = buffs
    .filter((b) => b.kind === kind)
    .map((b) => [b.id, lootbugBuffWeight(b, valueOf, options)] as const);
  const weights = pool.map(([, w]) => w);
  return new Map(pool.map(([id, w]) => [id, weightChance(w, weights)]));
}

/** The freebie stats Calculator:LootbugSpeed reads. */
export interface FreebieStats {
  /** Gems per freebie. */
  readonly freebieGems: number;
  /**
   * Freebie cooldown in game seconds, as the export gives it. Its timer runs at the full game speed,
   * a running 2x Game Speed included: the freebie timer read 414 s and 102 s with True Timers
   * toggled, × 4.06 at 4.05x (in-game check, 2026-11-30).
   */
  readonly freebieCooldown: number;
  /** Freebie jackpot (5x) chance, percent. */
  readonly jackpotChance: number;
  /** Freebie instant refresh chance, percent. */
  readonly refreshChance: number;
  /** Stonks multiplier; omit while Stonks is locked. */
  readonly stonksMulti?: number | undefined;
  /**
   * Stonks Chance, percent: each Stonks reward's chance, the gems' too (Stats/Chests rev 30618).
   * Omit for the base chance; it counts only with `stonksMulti`.
   */
  readonly stonksChance?: number | undefined;
}

function checkFreebie(freebie: FreebieStats): void {
  const values: readonly (readonly [string, number | undefined])[] = [
    ['freebieGems', freebie.freebieGems],
    ['freebieCooldown', freebie.freebieCooldown],
    ['jackpotChance', freebie.jackpotChance],
    ['refreshChance', freebie.refreshChance],
    ['stonksMulti', freebie.stonksMulti],
    ['stonksChance', freebie.stonksChance],
  ];
  for (const [name, value] of values) {
    if (value !== undefined && !(Number.isFinite(value) && value >= 0)) {
      throw new RangeError(
        `${name} ${String(value)} must be a finite number ≥ 0`,
      );
    }
  }
  if (freebie.freebieCooldown === 0) {
    throw new RangeError('freebieCooldown must be more than 0');
  }
  if (freebie.jackpotChance > 100) {
    throw new RangeError('jackpotChance must be at most 100');
  }
  if (freebie.refreshChance >= 100) {
    throw new RangeError('refreshChance must be less than 100');
  }
  if (freebie.stonksChance !== undefined && freebie.stonksChance > 100) {
    throw new RangeError('stonksChance must be at most 100');
  }
}

const {
  jackpotRolls,
  stonksChance: baseStonksChance,
  stonksGems,
} = storeData.freebieConstants;

/** Expected gems per freebie cooldown, unchecked: see `gemsPerFreebieCooldown`. */
function perCooldown(freebie: FreebieStats): number {
  const stonks =
    freebie.stonksMulti === undefined
      ? 0
      : ((freebie.stonksChance ?? baseStonksChance) / 100) *
        stonksGems *
        freebie.stonksMulti;
  const perFreebie =
    freebie.freebieGems +
    (freebie.jackpotChance / 100) * freebie.freebieGems * (jackpotRolls - 1) +
    stonks;
  return perFreebie / (1 - freebie.refreshChance / 100);
}

/**
 * Whether `gemsPerFreebieCooldown` can count these stats: false when the count passes the largest
 * number, e.g. 1e308 gems a freebie with every freebie a jackpot. Throws as it does for a stat it
 * refuses.
 */
export function gemsPerFreebieCooldownFits(freebie: FreebieStats): boolean {
  checkFreebie(freebie);
  return Number.isFinite(perCooldown(freebie));
}

/**
 * Expected gems per freebie cooldown (Calculator:LootbugSpeed rev 30835): the gems per freebie,
 * plus a jackpot's extra rolls (it rolls 5 times, Store rev 31921) at the jackpot chance, plus
 * Stonks' 200 gems × its multiplier at the Stonks Chance (1 % base), divided by 1 − instant
 * refresh chance. Throws a RangeError for a value that isn't a finite number ≥ 0, a cooldown of 0,
 * a jackpot or Stonks chance above 100, a refresh chance of 100 or more, or stats that don't
 * `gemsPerFreebieCooldownFits`.
 */
export function gemsPerFreebieCooldown(freebie: FreebieStats): number {
  if (!gemsPerFreebieCooldownFits(freebie)) {
    throw new RangeError(
      'The gems per freebie cooldown are too large to count; check gemsPerFreebieCooldownFits first',
    );
  }
  return perCooldown(freebie);
}

/**
 * A Lootfrog reward after multipliers: base × the product of the frog's multipliers (loot,
 * golden, big or massive), but at most `cap` (Lootfrogs rev 32881).
 */
export function lootfrogRewardAmount(
  base: number,
  multiplier: number,
  cap = Infinity,
): number {
  return Math.min(base * multiplier, cap);
}
