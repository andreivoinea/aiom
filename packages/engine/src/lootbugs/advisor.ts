import { itemData, type LootbugBuff, lootbugData } from '@aiom/data';
import type { TimedBuff } from '../buffs/buffs';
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

/** True when gem buff `id` gives a timed buff, false when it gives a resource (chests, charges…). */
export const lootbugBuffIsTimed = (id: string): boolean =>
  gemBuff(id).reward.kind === 'buff';

/** True when gem buff `id`'s gems back count only its Blue Cows: Item Chests (D48). */
export const lootbugBuffCountsBlueCowsOnly = (id: string): boolean =>
  id === ITEM_CHESTS_ID;

/** The cheapest gem buff's cost, 15: a Lootbug Gem Cost Reduction must stay below it. */
export const lowestLootbugGemCost = Math.min(...gemBuffs.map(baseCost));

const SPEED_ID = 'gem_2x_game_speed';
const ITEM_CHESTS_ID = 'gem_item_chest';
const BLUE_COW_ID = 'blue_cow';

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
  const cow = itemData.items.find((item) => item.id === BLUE_COW_ID);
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

/**
 * Why a gem buff brings nothing through a timed buff the player marked as always running
 * (`permanent_<id>`, D49): its timer keeps growing, so a purchase adds time the player never
 * reaches.
 * - `buff`: the gem buff's own timed buff (`TimedBuff.lootbugBuffs`).
 * - `blue-cows`: the 2x Game Speed the Item Chests' Blue Cows add to (`TimedBuff.items`): a Blue
 *   Cow's 2x Game Speed adds to the same timer (in-game check, 2026-11-30).
 */
export type LootbugPermanent = 'buff' | 'blue-cows';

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
  /** The timed buffs the player marked as always running (`permanentBuffs`). Omit for none. */
  readonly permanent?: readonly TimedBuff[] | undefined;
}

/**
 * What a lootbug advice assumes where the wiki states nothing and no in-game check has settled it:
 * - `rates-as-given`: the freebie stats hold as they are: an export may count a buff that was
 *   running at export time. A 2x Game Speed isn't one: the cooldown is in game seconds.
 * - `freebies-only`: 2x Game Speed brings gems only through extra freebies, as
 *   Calculator:LootbugSpeed counts them. Left out: faster Gem and Cherry Bomb shots; the extra
 *   lootbugs that spawn meanwhile, each with its gem roll (Lootbugs rev 31651); each extra
 *   freebie's own Item Chest with its Blue Cows, and Stonks' Item Chests (Store rev 31921).
 * - `stonks-as-calculator`: Stonks counts as Calculator:LootbugSpeed counts it, 200 gems × Stonks
 *   Multiplier, at the player's Stonks Chance. Super and Ultra Stonks are left out.
 * - `blue-cow-duration`: a Blue Cow's 2x Game Speed lasts 10:00 × Item Duration Multiplier. Items
 *   gives the 10:00 before the multiplier, but not how the multiplier applies.
 * - `chest-chance-rounded`: Blue Cow comes in 0.2% of items. The wiki rounds chest chances up, so
 *   the real chance may be a little lower.
 * - `loot-rounding`: a chest count that multiplies to a non-integer averages to that value.
 *   Stats/Lootbugs rev 30615 says the integer on either side is picked at random, not with which
 *   chance. Owner check [72] counts more purchases.
 */
export type LootbugAdvisorAssumption =
  | 'rates-as-given'
  | 'freebies-only'
  | 'stonks-as-calculator'
  | 'blue-cow-duration'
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
  /** Present when what it gives adds to a timed buff that always runs. */
  readonly permanent?: LootbugPermanent;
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
  /**
   * Gems per freebie cooldown (`gemsPerFreebieCooldown`); absent without `inputs.speed`, or when
   * both estimates are absent.
   */
  readonly gemsPerFreebieCooldown?: number;
  /** The 2x Game Speed estimate; absent without `inputs.speed`, or while it always runs. */
  readonly speed?: LootbugSpeedEstimate;
  /**
   * The Item Chests estimate; absent without both `inputs.speed` and `inputs.itemChests`, or while
   * the Blue Cows' 2x Game Speed always runs.
   */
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
  return fits(counted(steps(inputs), permanence(inputs.permanent ?? [])));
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
 *   − 1). It comes off every gem buff's cost: 12, 22 and 32 gems at a reduction of 3 (in-game
 *   check, 2026-11-30).
 * - 2x Game Speed: 600 s × Lootbug Loot Multiplier per freebie cooldown × `gemsPerFreebieCooldown`
 *   (Calculator:LootbugSpeed rev 30835). Its timer runs in game time at the speed without its
 *   own 2x (Options rev 32985; Drones rev 32997, the Elixir's; in-game check, 2026-11-30: the
 *   timer read 64d09h with True Timers off and 31d18h with them on, × 2.03 at 4.05x with the
 *   buff), and the freebie cooldown is in game seconds. So the buff adds its own length in game
 *   time, and Game Speed Multiplier cancels out and isn't read. A purchase adds its time to a
 *   running 2x Game Speed (in-game check, 2026-11-30). Assumptions `rates-as-given`,
 *   `freebies-only`, `stonks-as-calculator`.
 * - Item Chests: 3 × Lootbug Loot Multiplier chests (Lootbugs: rewards are multiplied by it). A
 *   count that isn't whole gives the integer on either side at random (Stats/Lootbugs rev 30615),
 *   so the estimate counts the average, 5.75 at a multiplier of 1.92; one in-game purchase gave 5,
 *   which fits. Each holds Items Contained In Chests items (Stats/Chests rev 30618): the export's
 *   Chest Items Bonus is the whole count, not items on top of the 1 a player starts with (in-game
 *   check, 2026-11-30: 15 Items in Chests, and 15 in the export). No Item Chest item gives gems
 *   (Items rev 32059); a Blue Cow's 2x Game Speed brings freebies, so the gems back are the Blue
 *   Cows × the gems of 10:00 × Item Duration Multiplier of 2x Game Speed, counted as above: a Blue
 *   Cow's 2x Game Speed adds its time to the same timer as the lootbug's (in-game check,
 *   2026-11-30). Charge Magnets and Chaos Totems bring gems only through extra bomb shots and are
 *   left out (`bomb-shots`). Assumptions as for 2x Game Speed, plus `blue-cow-duration`,
 *   `chest-chance-rounded`, `loot-rounding`.
 * - The rest: `LootbugNotComputed`.
 * - Permanent buffs (`inputs.permanent`, D49): while a timed buff never runs out, the time a
 *   purchase adds is never reached. A gem buff that adds to one says so in `permanent`; if its
 *   gems are estimated, they are 0 (a net of −price), its estimate is left out and so are the
 *   assumptions only it rests on. The export can't show this; the player's flags do.
 */
export function lootbugAdvice(inputs: LootbugAdvisorInputs): LootbugAdvice {
  const all = steps(inputs);
  const permanent = permanence(inputs.permanent ?? []);
  const computed = counted(all, permanent);
  if (!fits(computed)) {
    throw new RangeError(
      'The lootbug gems are too large to count; check lootbugAdviceFits first',
    );
  }
  const estimates = new Map([
    [SPEED_ID, ['speed', all.speed?.gems] as const],
    [ITEM_CHESTS_ID, ['itemChests', all.itemChests?.gems] as const],
  ]);
  const options = gemBuffs.map((buff): LootbugOption => {
    const runs = permanent.get(buff.id);
    const option = {
      id: buff.id,
      name: buff.name,
      price: baseCost(buff) - inputs.gemCostReduction,
      ...(runs === undefined ? {} : { permanent: runs }),
    };
    const estimate = estimates.get(buff.id);
    if (estimate !== undefined) {
      const [name, estimated] = estimate;
      const gems = runs === undefined ? estimated : 0;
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
  const freebies = computed.gemsPerFreebieCooldown !== undefined;
  const chests = computed.itemChests;
  const used: readonly (readonly [LootbugAdvisorAssumption, boolean])[] = [
    ['rates-as-given', freebies],
    ['freebies-only', freebies],
    [
      'stonks-as-calculator',
      freebies && inputs.speed?.stonksMulti !== undefined,
    ],
    ['blue-cow-duration', chests !== undefined],
    ['chest-chance-rounded', chests !== undefined],
    ['loot-rounding', chests !== undefined && !Number.isInteger(chests.chests)],
  ];
  return {
    ...computed,
    options,
    assumptions: used.filter(([, applies]) => applies).map(([id]) => id),
  };
}

/** The gem buffs that add to one of these always running buffs, by `lootbugBuffs` id. */
function permanence(
  buffs: readonly TimedBuff[],
): ReadonlyMap<string, LootbugPermanent> {
  const runs = new Map<string, LootbugPermanent>();
  for (const buff of buffs) {
    for (const id of buff.lootbugBuffs) runs.set(id, 'buff');
    if (buff.items.includes(BLUE_COW_ID)) runs.set(ITEM_CHESTS_ID, 'blue-cows');
  }
  return runs;
}

/**
 * Which estimates these always running buffs settle at 0 gems back, so their stats aren't needed:
 * 2x Game Speed's, and Item Chests' when their Blue Cows add to one.
 */
export function settledByPermanentBuffs(buffs: readonly TimedBuff[]): {
  readonly speed: boolean;
  readonly itemChests: boolean;
} {
  const runs = permanence(buffs);
  return { speed: runs.has(SPEED_ID), itemChests: runs.has(ITEM_CHESTS_ID) };
}

/** The steps without the estimates of gem buffs that add to an always running buff. */
function counted(
  all: Steps,
  permanent: ReadonlyMap<string, LootbugPermanent>,
): Steps {
  const { gemsPerFreebieCooldown: perCooldown, speed, itemChests } = all;
  const kept: Steps = {
    ...(speed === undefined || permanent.has(SPEED_ID) ? {} : { speed }),
    ...(itemChests === undefined || permanent.has(ITEM_CHESTS_ID)
      ? {}
      : { itemChests }),
  };
  const used = kept.speed !== undefined || kept.itemChests !== undefined;
  return perCooldown === undefined || !used
    ? kept
    : { gemsPerFreebieCooldown: perCooldown, ...kept };
}
