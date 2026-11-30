import { itemData, type LootbugBuff, lootbugData } from '@aiom/data';
import {
  type FreebieStats,
  gemsPerFreebieCooldown,
  gemsPerFreebieCooldownFits,
} from './lootbugs';

/** The buffs a lootbug offers for gems (Lootbugs rev 31651, Gem Buffs), in the page's order. */
const gemBuffs = lootbugData.lootbugBuffs.filter((b) => b.kind === 'gem');

const gemBuff = (id: string): LootbugBuff => {
  const buff = gemBuffs.find((b) => b.id === id);
  if (buff === undefined) throw new Error(`Lootbug data has no gem buff ${id}`);
  return buff;
};

const baseCost = (buff: LootbugBuff): number => {
  if (buff.gemCost === undefined) {
    throw new Error(`Lootbug data has no gem cost for ${buff.id}`);
  }
  return buff.gemCost;
};

/** The cheapest gem buff's cost, 15: a Lootbug Gem Cost Reduction must stay below it. */
export const lowestLootbugGemCost = Math.min(...gemBuffs.map(baseCost));

const SPEED_ID = 'gem_2x_game_speed';
const ITEM_CHESTS_ID = 'gem_item_chest';

/** The 2x Game Speed gem buff's 600 s, before the Lootbug Loot Multiplier. */
const SPEED_SECONDS = (() => {
  const reward = gemBuff(SPEED_ID).reward;
  if (reward.kind !== 'buff') throw new Error(`${SPEED_ID} is not a buff`);
  return reward.duration;
})();

/** The Item Chests gem buff's 3 chests, before the Lootbug Loot Multiplier. */
const ITEM_CHESTS = (() => {
  const reward = gemBuff(ITEM_CHESTS_ID).reward;
  if (reward.kind !== 'resource' || reward.amount === undefined) {
    throw new Error(`${ITEM_CHESTS_ID} gives no amount`);
  }
  return reward.amount;
})();

/**
 * Blue Cow, the one Item Chest item whose effect brings gems through freebies: 2x Game Speed for
 * 10:00 before Item Duration Multiplier, at 0.2% per item (Items rev 32059).
 */
const BLUE_COW = (() => {
  const cow = itemData.items.find((item) => item.id === 'blue_cow');
  const speed = cow?.effects.find(
    (e) => e.effect.stat === 'Game Speed Multiplier',
  )?.effect;
  if (
    cow?.chestChance === undefined ||
    cow.duration === null ||
    speed?.operation !== 'multiply' ||
    speed.gain !== 1
  ) {
    throw new Error('Item data has no 2x Game Speed Blue Cow in Item Chests');
  }
  return { chance: cow.chestChance / 100, seconds: cow.duration };
})();

/**
 * Why a gem buff has no expected gem value:
 * - `bomb-shots`: it brings gems only through extra bomb shots (10x Bomb Recharge, Cherry Charges):
 *   a Gem Bomb's gems, or for a Founder a Founders Bomb's 2x Game Speed (Bombs rev 32863). The
 *   export has no Gem Bomb Gem Chance, and the wiki doesn't say how the extra recharge or charges
 *   turn into shots of either bomb.
 * - `no-gems`: it gives something other than gems (chests of relics, ore, veins, stars,
 *   Archaeology seconds, Fishing Ticks), and the wiki gives no gem value for it.
 */
export type LootbugNotComputed = 'bomb-shots' | 'no-gems';

/** The gem buffs without an expected gem value, by `lootbugBuffs` id. */
const notComputed: ReadonlyMap<string, LootbugNotComputed> = new Map([
  ['gem_relic_chest', 'no-gems'],
  ['gem_cherry_bomb', 'bomb-shots'],
  ['gem_2x_ore_income', 'no-gems'],
  ['gem_3x_vein_spawn_rate', 'no-gems'],
  ['gem_10x_bomb_recharge', 'bomb-shots'],
  ['gem_2x_star_spawn_rate', 'no-gems'],
  ['gem_100_percent_auto_catch', 'no-gems'],
  ['gem_archaeology_banked_seconds', 'no-gems'],
  ['gem_fishing_ticks', 'no-gems'],
]);

/** The stats the 2x Game Speed estimate reads. */
export interface LootbugSpeedStats extends FreebieStats {
  /** Lootbug Loot Multiplier (1 = base). */
  readonly lootbugLootMulti: number;
}

/** The stats the Item Chests estimate reads on top of `LootbugSpeedStats`. */
export interface LootbugChestStats {
  /** Items Contained In Chests: items an Item Chest holds. */
  readonly itemsPerChest: number;
  /** Item Duration Multiplier (1 = base). */
  readonly itemDurationMulti: number;
}

/** The gem buffs whose gems back are estimated from the player's stats. */
export type LootbugEstimate = 'speed' | 'itemChests';

/**
 * The player's stats a lootbug advice reads (`readLootbugAdvisorInputs`). Prices need only the
 * reduction. Leave out a group the player has no usable stats for: its estimate is then left out.
 */
export interface LootbugAdvisorInputs {
  /** Lootbug Gem Cost Reduction: gems off a gem buff's cost, less than `lowestLootbugGemCost`. */
  readonly gemCostReduction: number;
  /** Omit to leave out the 2x Game Speed and Item Chests estimates. */
  readonly speed?: LootbugSpeedStats | undefined;
  /** Omit to leave out the Item Chests estimate. Counted only together with `speed`. */
  readonly itemChests?: LootbugChestStats | undefined;
}

/**
 * What a lootbug advice assumes where the wiki states nothing and no in-game check has settled it:
 * - `reduction-on-every-cost`: Lootbug Gem Cost Reduction comes off every gem buff's cost, the 25
 *   and 35 gem ones too. The wiki's example is the 15 gem buff.
 * - `rates-as-given`: the freebie stats hold as they are: an export may count a buff, such as a 2x
 *   Game Speed, that was running at export time.
 * - `game-time-timers`: a 2x Game Speed's timer, a lootbug's or a Blue Cow's, runs in game time,
 *   as item and buff timers do (Options rev 32985, the true-timer option), but its own 2x doesn't
 *   speed it up, as the wiki says of the Elixir's 2x Game Speed (Drones rev 32997). Then a buff of
 *   D game-seconds adds D game-seconds whatever the player's game speed. The freebie cooldown is
 *   in game seconds too, so Game Speed Multiplier cancels out and isn't read.
 * - `freebies-only`: 2x Game Speed brings gems only through extra freebies, as
 *   Calculator:LootbugSpeed counts them. Left out: faster Gem and Cherry Bomb shots; the extra
 *   lootbugs that spawn meanwhile, each with its gem roll (Lootbugs rev 31651); each extra
 *   freebie's own Item Chest with its Blue Cows, and Stonks' Item Chests (Store rev 31921).
 * - `one-speed-buff`: each 2x Game Speed, from the lootbug or a Blue Cow, runs while no other one
 *   does. The wiki doesn't say whether two stack or wait for each other.
 * - `stonks-as-calculator`: Stonks counts as Calculator:LootbugSpeed counts it, 200 gems × Stonks
 *   Multiplier, at the player's Stonks Chance. Super and Ultra Stonks are left out.
 * - `blue-cow-duration`: a Blue Cow's 2x Game Speed lasts 10:00 × Item Duration Multiplier. Items
 *   gives the 10:00 before the multiplier, but not how the multiplier applies.
 * - `items-per-chest`: an Item Chest holds the export's Chest Items Bonus of items: the whole count,
 *   Items Contained In Chests (Stats/Chests rev 30618), not that many on top of the 1 a player
 *   starts with. The wiki's example export has 18 (Guides/Working With ExportStats/example.json rev
 *   26131), the most Chests rev 32677 gives, which fits this reading.
 * - `chest-chance-rounded`: Blue Cow comes in 0.2% of items. The wiki rounds chest chances up, so
 *   the real chance may be a little lower.
 * - `loot-rounding`: a chest count that multiplies to a non-integer averages to that value. The
 *   wiki says the integer on either side is picked at random, not with which chance.
 */
export type LootbugAdvisorAssumption =
  | 'reduction-on-every-cost'
  | 'rates-as-given'
  | 'game-time-timers'
  | 'freebies-only'
  | 'one-speed-buff'
  | 'stonks-as-calculator'
  | 'blue-cow-duration'
  | 'items-per-chest'
  | 'chest-chance-rounded'
  | 'loot-rounding';

/**
 * Expected gems back per purchase and the net (back − price); or `unestimated`, the estimate whose
 * stats the inputs left out; or why the wiki gives no way to count them.
 */
export type LootbugOptionGems =
  | { readonly back: number; readonly net: number }
  | { readonly unestimated: LootbugEstimate }
  | { readonly notComputed: LootbugNotComputed };

export interface LootbugOption {
  /** `lootbugBuffs` id. */
  readonly id: string;
  readonly name: string;
  /** Gems one purchase costs. */
  readonly price: number;
  readonly gems: LootbugOptionGems;
}

/** 2x Game Speed: its seconds after the Lootbug Loot Multiplier, the freebies they add, gems. */
export interface LootbugSpeedEstimate {
  readonly seconds: number;
  readonly freebies: number;
  readonly gems: number;
}

/** Item Chests: chests and items per purchase, the Blue Cows among them, their gems. */
export interface LootbugChestsEstimate {
  readonly chests: number;
  readonly items: number;
  readonly blueCows: number;
  /** One Blue Cow's 2x Game Speed seconds, after Item Duration Multiplier. */
  readonly blueCowSeconds: number;
  readonly gemsPerBlueCow: number;
  readonly gems: number;
}

export interface LootbugAdvice {
  /** Every gem buff a lootbug can offer, in the Lootbugs page's order. */
  readonly options: readonly LootbugOption[];
  /** Gems per freebie cooldown (`gemsPerFreebieCooldown`); absent without `inputs.speed`. */
  readonly gemsPerFreebieCooldown?: number;
  /** The 2x Game Speed estimate; absent without `inputs.speed`. */
  readonly speed?: LootbugSpeedEstimate;
  /** The Item Chests estimate; absent without both `inputs.speed` and `inputs.itemChests`. */
  readonly itemChests?: LootbugChestsEstimate;
  /** The assumptions that change these numbers, in `LootbugAdvisorAssumption` order. */
  readonly assumptions: readonly LootbugAdvisorAssumption[];
}

function check({
  gemCostReduction,
  speed,
  itemChests,
}: LootbugAdvisorInputs): void {
  const values: readonly (readonly [string, number | undefined])[] = [
    ['gemCostReduction', gemCostReduction],
    ['lootbugLootMulti', speed?.lootbugLootMulti],
    ['itemsPerChest', itemChests?.itemsPerChest],
    ['itemDurationMulti', itemChests?.itemDurationMulti],
  ];
  for (const [name, value] of values) {
    if (value !== undefined && !(Number.isFinite(value) && value >= 0)) {
      throw new RangeError(
        `${name} ${String(value)} must be a finite number ≥ 0`,
      );
    }
  }
  if (gemCostReduction >= lowestLootbugGemCost) {
    throw new RangeError(
      `gemCostReduction must be less than ${String(lowestLootbugGemCost)}`,
    );
  }
}

type Steps = Pick<
  LootbugAdvice,
  'gemsPerFreebieCooldown' | 'speed' | 'itemChests'
>;

/** The 2x Game Speed and Item Chests steps of an advice, for the input groups it has. */
function steps(inputs: LootbugAdvisorInputs): Steps {
  check(inputs);
  const { speed, itemChests } = inputs;
  if (speed === undefined) return {};
  // Infinity, when the per-cooldown gems don't fit, makes the steps not fit either.
  const perCooldown = gemsPerFreebieCooldownFits(speed)
    ? gemsPerFreebieCooldown(speed)
    : Infinity;
  /** Gems from the extra freebies `seconds` of 2x Game Speed add (Calculator:LootbugSpeed). */
  const speedGems = (seconds: number) =>
    (seconds / speed.freebieCooldown) * perCooldown;
  const speedSeconds = SPEED_SECONDS * speed.lootbugLootMulti;
  const speedEstimate: LootbugSpeedEstimate = {
    seconds: speedSeconds,
    freebies: speedSeconds / speed.freebieCooldown,
    gems: speedGems(speedSeconds),
  };
  if (itemChests === undefined) {
    return { gemsPerFreebieCooldown: perCooldown, speed: speedEstimate };
  }
  const chests = ITEM_CHESTS * speed.lootbugLootMulti;
  const items = chests * itemChests.itemsPerChest;
  const blueCows = items * BLUE_COW.chance;
  const blueCowSeconds = BLUE_COW.seconds * itemChests.itemDurationMulti;
  const gemsPerBlueCow = speedGems(blueCowSeconds);
  return {
    gemsPerFreebieCooldown: perCooldown,
    speed: speedEstimate,
    itemChests: {
      chests,
      items,
      blueCows,
      blueCowSeconds,
      gemsPerBlueCow,
      gems: blueCows * gemsPerBlueCow,
    },
  };
}

/** Whether every number of these steps is finite. */
const fits = ({ speed, itemChests }: Steps) =>
  [speed, itemChests].every(
    (estimate) =>
      estimate === undefined ||
      Object.values(estimate).every((n) => Number.isFinite(n)),
  );

/**
 * Whether `lootbugAdvice` can count these stats: false when a multiplier is so large that a count
 * passes the largest number, e.g. a Lootbug Loot Multiplier of 1e308.
 */
export function lootbugAdviceFits(inputs: LootbugAdvisorInputs): boolean {
  return fits(steps(inputs));
}

/**
 * What each gem buff a lootbug offers costs and, where the wiki gives enough, the gems it brings
 * back. Each estimate needs its input group; without it, its buff's gems are `unestimated`.
 * `assumptions` lists what the numbers rest on beyond the wiki. Throws a RangeError for an
 * input that isn't a finite number ≥ 0, a Lootbug Gem Cost Reduction of `lowestLootbugGemCost` or
 * more, freebie stats `gemsPerFreebieCooldown` refuses, or stats that don't `lootbugAdviceFits`.
 *
 * - Price: the buff's cost (Lootbugs rev 31651) − Lootbug Gem Cost Reduction, the amount the
 *   reduction takes off (Stats/Lootbugs rev 30615; Guides/Gem Spending Guide rev 32980: 15 − 2 − 1
 *   − 1). Assumption `reduction-on-every-cost`.
 * - 2x Game Speed: 600 s × Lootbug Loot Multiplier per freebie cooldown × `gemsPerFreebieCooldown`
 *   (Calculator:LootbugSpeed rev 30835). Assumptions `rates-as-given`, `game-time-timers`,
 *   `freebies-only`, `one-speed-buff`, `stonks-as-calculator`.
 * - Item Chests: 3 × Lootbug Loot Multiplier chests (Lootbugs: rewards are multiplied by it), each
 *   with Items Contained In Chests items (Stats/Chests rev 30618). No Item Chest item gives gems
 *   (Items rev 32059); a Blue Cow's 2x Game Speed brings freebies, so the gems back are the Blue
 *   Cows × the gems of 10:00 × Item Duration Multiplier of 2x Game Speed, counted as above. Charge
 *   Magnets and Chaos Totems bring gems only through extra bomb shots and are left out
 *   (`bomb-shots`). Assumptions as for 2x Game Speed, plus `blue-cow-duration`,
 *   `items-per-chest`, `chest-chance-rounded`, `loot-rounding`.
 * - The rest: `LootbugNotComputed`.
 */
export function lootbugAdvice(inputs: LootbugAdvisorInputs): LootbugAdvice {
  const computed = steps(inputs);
  if (!fits(computed)) {
    throw new RangeError(
      'The lootbug gems are too large to count; check lootbugAdviceFits first',
    );
  }
  const estimates = new Map([
    [SPEED_ID, ['speed', computed.speed?.gems] as const],
    [ITEM_CHESTS_ID, ['itemChests', computed.itemChests?.gems] as const],
  ]);
  const options = gemBuffs.map((buff): LootbugOption => {
    const option = {
      id: buff.id,
      name: buff.name,
      price: baseCost(buff) - inputs.gemCostReduction,
    };
    const estimate = estimates.get(buff.id);
    if (estimate !== undefined) {
      const [name, gems] = estimate;
      return {
        ...option,
        gems:
          gems === undefined
            ? { unestimated: name }
            : { back: gems, net: gems - option.price },
      };
    }
    const reason = notComputed.get(buff.id);
    if (reason === undefined) {
      throw new Error(`No gem value is set for lootbug buff ${buff.id}`);
    }
    return { ...option, gems: { notComputed: reason } };
  });
  const speed = computed.speed !== undefined;
  const chests = computed.itemChests;
  const used: readonly (readonly [LootbugAdvisorAssumption, boolean])[] = [
    ['reduction-on-every-cost', inputs.gemCostReduction > 0],
    ['rates-as-given', speed],
    ['game-time-timers', speed],
    ['freebies-only', speed],
    ['one-speed-buff', speed],
    ['stonks-as-calculator', inputs.speed?.stonksMulti !== undefined],
    ['blue-cow-duration', chests !== undefined],
    ['items-per-chest', chests !== undefined],
    ['chest-chance-rounded', chests !== undefined],
    ['loot-rounding', chests !== undefined && !Number.isInteger(chests.chests)],
  ];
  return {
    ...computed,
    options,
    assumptions: used.filter(([, applies]) => applies).map(([id]) => id),
  };
}
