import type { LootbugBuff } from '@aiom/data';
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

export interface LootbugSpeedInput {
  /** Gems per freebie. */
  readonly freebieGems: number;
  /** Freebie cooldown in seconds, without a game-speed buff. */
  readonly freebieCooldown: number;
  readonly lootbugLootMulti: number;
  /** Freebie jackpot (5x) chance, percent. */
  readonly jackpotChance: number;
  /** Freebie instant refresh chance, percent. */
  readonly refreshChance: number;
  /** Stonks multiplier; omit while Stonks is locked. */
  readonly stonksMulti?: number;
}

/**
 * Extra gems from the freebies a 2x Game Speed lootbug buff adds: its 600 s base duration times
 * the Lootbug Loot Multiplier, per freebie cooldown, times the expected gems per freebie (a
 * jackpot pays 4 freebies more; Stonks adds 1 % × 200 × its multiplier), divided by
 * 1 − refresh chance (Calculator:LootbugSpeed).
 */
export function lootbugSpeedGems(input: LootbugSpeedInput): number {
  const freebies = (600 * input.lootbugLootMulti) / input.freebieCooldown;
  const stonks =
    input.stonksMulti === undefined ? 0 : 0.01 * 200 * input.stonksMulti;
  const perFreebie =
    input.freebieGems +
    (input.jackpotChance / 100) * input.freebieGems * 4 +
    stonks;
  return (freebies * perFreebie) / (1 - input.refreshChance / 100);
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
