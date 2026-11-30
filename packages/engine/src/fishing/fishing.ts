function checkNonNegative(name: string, value: number): void {
  if (!Number.isFinite(value) || value < 0) {
    throw new RangeError(
      `${name} ${String(value)} must be a finite number ≥ 0`,
    );
  }
}

/**
 * Catch chance in percent: 100 × dock power ÷ the fish's power rating, at most 999 (Fishing).
 * Above 100 every full 100 is a sure catch and the rest a chance at one more: 342 gives 3
 * catches and a 42% chance of a fourth.
 */
export function catchChance(dockPower: number, fishPower: number): number {
  checkNonNegative('dockPower', dockPower);
  if (!Number.isFinite(fishPower) || fishPower <= 0) {
    throw new RangeError(
      `fishPower ${String(fishPower)} must be finite and above 0`,
    );
  }
  return Math.min(999, (100 * dockPower) / fishPower);
}

/**
 * Chance per filled dock bar to catch the dock's legendary fish, as a fraction: 1 ÷ `denominator`
 * per full 100% catch chance on the dock's last fish, at most 9 (Fishing). The denominator is
 * 150k, lowered by a fueled Angler Drone down to 81k.
 */
export function legendaryCatchChance(
  lastFishCatchChance: number,
  denominator = 150_000,
): number {
  checkNonNegative('lastFishCatchChance', lastFishCatchChance);
  if (!Number.isFinite(denominator) || denominator <= 0) {
    throw new RangeError(
      `denominator ${String(denominator)} must be finite and above 0`,
    );
  }
  return Math.min(Math.floor(lastFishCatchChance / 100), 9) / denominator;
}

const CAP_STEP = { 1: 20_000, 2: 50_000 } as const;

/**
 * Factor on a notice difficulty's base cost cap after `completed` notices of that tier:
 * (1 + ⌊completed ÷ step⌋) × max(1, ⌊completed ÷ 1m⌋), step 20k for tier 1 and 50k for tier 2
 * (Fishing, Notice Cost Caps).
 */
export function noticeCostCapMultiplier(
  tier: 1 | 2,
  completed: number,
): number {
  checkNonNegative('completed', completed);
  return (
    (1 + Math.floor(completed / CAP_STEP[tier])) *
    Math.max(1, Math.floor(completed / 1_000_000))
  );
}

export interface NoticeRareItemChances {
  /** R = min(⌊completed ÷ 1750⌋, 100). */
  readonly rarity: number;
  /** The first roll, 1 ÷ (10 + R). */
  readonly sushiRoll: number;
  /** The second roll, 1 ÷ (20 + R); it wins over the sushi roll. */
  readonly pizzaOrLollipopRoll: number;
  /** Chances of each outcome once the second roll's priority is applied. */
  readonly sushi: number;
  readonly pizza: number;
  readonly lollipop: number;
}

/**
 * Chances that a notice's tier 2 item becomes Sushi, Pizza or Lollipop after `completed` notices
 * (all tiers since 2.2.20). A won Pizza/Lollipop roll is Pizza 1/3, Lollipop 2/3 (Fishing).
 */
export function noticeRareItemChances(
  completed: number,
): NoticeRareItemChances {
  checkNonNegative('completed', completed);
  const rarity = Math.min(Math.floor(completed / 1750), 100);
  const sushiRoll = 1 / (10 + rarity);
  const pizzaOrLollipopRoll = 1 / (20 + rarity);
  return {
    rarity,
    sushiRoll,
    pizzaOrLollipopRoll,
    sushi: sushiRoll * (1 - pizzaOrLollipopRoll),
    pizza: pizzaOrLollipopRoll / 3,
    lollipop: (pizzaOrLollipopRoll * 2) / 3,
  };
}
