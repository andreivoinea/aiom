import {
  type FounderTier,
  founderData,
  type StoreEffect,
  storeData,
  type WikiEffect,
} from '@aiom/data';
import type { ExportStats } from '../profile/export';
import type { SourceLine } from './sources';

/**
 * `gem_upgrades_array` indices of each gem upgrade. The wiki doesn't state the order; exports fix
 * most of it. An entry is at most its base cap (Store rev 31921) + `gem_upgrade_cap_increase`:
 * the owner's [19, 14, 14, 11, 19, 11] at +9 (fixture v2.2.52) fits only base caps 10, 5, 5, 2,
 * 10, 2. Of the base 5 ones, [1] is Chest Meter Fill Rate and [2] Items Contained In Chests: the
 * example export in Calculators:Max rev 38855 has [12, 10, 6, 3, 4, 3] with chest_items_bonus
 * 7 = 6 + 1 and chest_meter_multi 4833984375 = 5^10 × 495, as the owner's 14 gives 15 and
 * 5^14 × 495. Which of [0] and [4], and of [3] and [5], is which no export tells yet: such an
 * upgrade has a level only while both of its candidates agree.
 */
const gemUpgradeIndices: Readonly<Record<string, readonly number[]>> = {
  pickaxe_damage: [0, 4],
  bomb_damage_and_bomb_capacity: [0, 4],
  banked_freebie_cap: [3, 5],
  chest_meter_fill_rate: [1],
  items_contained_in_chests: [2],
  ore_sell_price: [3, 5],
};

/** The one value all `indices` of `array` hold; undefined when any is missing or they differ. */
function agreed(
  array: readonly number[] | undefined,
  indices: readonly number[],
): number | undefined {
  const values = new Set(indices.map((i) => array?.[i]));
  const [value] = values;
  return values.size === 1 ? value : undefined;
}

/**
 * A Store line at `level`: a compounding line (`StoreEffect.compounds`) is value^level, counted
 * once, as the grammar can't say it (Chest Meter Fill Rate 5x per level: 5^5 at level 5).
 */
function storeLine(
  base: Omit<SourceLine, 'effect' | 'level'>,
  { compounds, ...effect }: StoreEffect,
  level: number | undefined,
): SourceLine {
  if (compounds !== true || level === undefined || level <= 0) {
    return { ...base, effect, level };
  }
  return {
    ...base,
    effect: { ...effect, value: effect.value ** level },
    level: 1,
  };
}

/** A manual flag as a level: 1 bought, 0 not, undefined not entered. */
const flag = (value: boolean | undefined) =>
  value === undefined ? undefined : value ? 1 : 0;

const founderUnits: Readonly<Record<FounderTier['unit'], WikiEffect['unit']>> =
  { '%': '%', x: 'x', min: '', '': '' };

/** The highest VIP tier (Founder rev 32612). */
const topTier = Math.max(...founderData.founderTiers.map((tier) => tier.tier));

/**
 * A Founder perk at `reached` VIP tiers: `base` from its tier on, plus `perTier` for every later
 * tier (Founder rev 32612). Every perk adds, `x` to the stat's multiplier; the supply drop's
 * minutes set its interval. Unknown when a later tier is reached and the page has no `perTier`,
 * and for a tier below 0 or above the top one: no state the page knows.
 */
function founderLine(tier: FounderTier, reached: number | undefined) {
  const later =
    reached === undefined || reached < 0 || reached > topTier
      ? undefined
      : reached - tier.tier;
  const value =
    later === undefined || later <= 0
      ? tier.base
      : tier.perTier === null
        ? undefined
        : tier.base + tier.perTier * later;
  const effect: WikiEffect = {
    stat: tier.effect,
    operator: tier.unit === 'min' ? '=' : '+',
    value: value ?? tier.base,
    unit: founderUnits[tier.unit],
  };
  const level =
    later === undefined || value === undefined ? undefined : later < 0 ? 0 : 1;
  return { effect, level };
}

/** `manual` set to `id` only when the player entered it: a level the state lacks has no input. */
const enteredAs = (id: string, value: unknown) =>
  value === undefined ? {} : { manual: id };

/**
 * The Store menu's lines: gem upgrades from `gem_upgrades_array` (`gemUpgradeIndices`), and the
 * purchases the export lacks from their manual stats: value packs and perks by id, the Founders
 * Bundle and the Founder perks by `founder_tier`. A purchase carries `manual` once entered. Gift
 * and supply drop buffs are timed, so no state says whether they run: they stay unread.
 */
export function storeLines(stats: ExportStats): SourceLine[] {
  const entered = new Map<string, unknown>(Object.entries(stats));
  const menu = { scope: 'store', menu: 'Store' } as const;
  const purchase = (
    id: string,
    source: string,
    names: readonly string[],
    effects: readonly StoreEffect[],
  ) => {
    const value = entered.get(id);
    const bought = flag(typeof value === 'boolean' ? value : undefined);
    return effects.map((effect) =>
      storeLine(
        { ...menu, source, names, ...enteredAs(id, bought) },
        effect,
        bought,
      ),
    );
  };
  const gemUpgrades = storeData.gemUpgrades.flatMap((u) =>
    u.perLevel.map((effect) =>
      storeLine(
        {
          ...menu,
          source: `gem_upgrade_${u.id}`,
          names: [`${u.name} Gem Upgrade`, 'Gem Upgrade', 'Gem Upgrades'],
        },
        effect,
        agreed(stats.gem_upgrades_array, gemUpgradeIndices[u.id] ?? []),
      ),
    ),
  );
  const packs = storeData.valuePacks.flatMap((pack) =>
    purchase(pack.id, pack.id, [pack.name.replace(/!$/, '')], pack.effects),
  );
  const perks = storeData.perks.flatMap((perk) =>
    purchase(
      `perk_${perk.id}`,
      `perk_${perk.id}`,
      [perk.name, 'Perks', 'Perk Bundles'],
      perk.effects,
    ),
  );
  const founders = purchase(
    'founders_bundle',
    'founders_bundle',
    ['Founders Bundle'],
    storeData.foundersBundle.effects,
  );
  const tiers = founderData.founderTiers.map((tier) => ({
    ...menu,
    source: `founder_tier_${String(tier.tier)}`,
    names: [
      `Tier ${String(tier.tier)} Founder Perk`,
      `FounderT${String(tier.tier)}`,
      tier.effect,
    ],
    ...enteredAs('founder_tier', stats.founder_tier),
    ...founderLine(tier, stats.founder_tier),
  }));
  return [...gemUpgrades, ...packs, ...perks, ...founders, ...tiers];
}
