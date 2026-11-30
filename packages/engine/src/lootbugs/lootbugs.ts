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

/** The freebie stats Calculator:LootbugSpeed reads. */
export interface FreebieStats {
  /** Gems per freebie. */
  readonly freebieGems: number;
  /** Freebie cooldown in seconds, without a game-speed buff. */
  readonly freebieCooldown: number;
  /** Freebie jackpot (5x) chance, percent. */
  readonly jackpotChance: number;
  /** Freebie instant refresh chance, percent. */
  readonly refreshChance: number;
  /** Stonks multiplier; omit while Stonks is locked. */
  readonly stonksMulti?: number | undefined;
}

export interface LootbugSpeedInput extends FreebieStats {
  readonly lootbugLootMulti: number;
}

function checkFreebie(freebie: FreebieStats): void {
  const values: readonly (readonly [string, number | undefined])[] = [
    ['freebieGems', freebie.freebieGems],
    ['freebieCooldown', freebie.freebieCooldown],
    ['jackpotChance', freebie.jackpotChance],
    ['refreshChance', freebie.refreshChance],
    ['stonksMulti', freebie.stonksMulti],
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
}

/**
 * Expected gems per freebie cooldown (Calculator:LootbugSpeed rev 30835): the gems per freebie,
 * plus a jackpot's 4 freebies more at the jackpot chance, plus Stonks' 1 % × 200 × its
 * multiplier, divided by 1 − instant refresh chance. Throws a RangeError for a value that isn't a
 * finite number ≥ 0, a cooldown of 0, a jackpot chance above 100 or a refresh chance of 100 or
 * more.
 */
export function gemsPerFreebieCooldown(freebie: FreebieStats): number {
  checkFreebie(freebie);
  const stonks =
    freebie.stonksMulti === undefined ? 0 : 0.01 * 200 * freebie.stonksMulti;
  const perFreebie =
    freebie.freebieGems +
    (freebie.jackpotChance / 100) * freebie.freebieGems * 4 +
    stonks;
  return perFreebie / (1 - freebie.refreshChance / 100);
}

/**
 * Extra gems from the freebies a 2x Game Speed lootbug buff adds: its 600 s base duration times
 * the Lootbug Loot Multiplier, per freebie cooldown, times `gemsPerFreebieCooldown`
 * (Calculator:LootbugSpeed).
 */
export function lootbugSpeedGems(input: LootbugSpeedInput): number {
  const perCooldown = gemsPerFreebieCooldown(input);
  return ((600 * input.lootbugLootMulti) / input.freebieCooldown) * perCooldown;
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
