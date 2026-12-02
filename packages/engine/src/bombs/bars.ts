import { chainedMultiplier } from '../floors/layers';
import { expectedBarsPerCraft } from '../ores/craft';

/** Export stats that set how many bars the two bombs and the ores' crafting give. */
export const barBombStats = [
  'bomb_of_plenty_multi',
  'bomb_of_plenty_make_gold_chance',
  'bomb_transmuter_multi',
  'bomb_trans_apply_bop_chance',
  'bar_craft_cost_multi',
  'free_craft_chance',
  'double_craft_chance',
  'triple_craft_chance',
  'craft_5x_chance',
  'craft_10x_chance',
  'craft_20x_chance',
  'craft_100x_chance',
] as const;

export type BarBombStats = Readonly<
  Record<
    | (typeof barBombStats)[number]
    | 'golden_ore_chance'
    | 'golden_ore_multi'
    | 'rainbow_ore_chance'
    | 'rainbow_ore_multi',
    number
  >
>;

/** The probability of a chance in percentage points. */
const probability = (chance: number) => Math.min(chance / 100, 1);

/**
 * Average bars of its own kind a marked rock gives with each bomb, its ores crafted, per ore the
 * plain rock yields. `barCost` is the ore's, before Bar Craft Cost. Bomb of Plenty multiplies the
 * ores and can turn them golden; the Transmuter adds bars for each ore and keeps the ores, and can
 * apply Bomb of Plenty, which then multiplies its bars too (Bombs, Ores "Ore marks", Obelisk:FAQ
 * rev 30750). Ore income, Bar Output and cards count for both, so they cancel out.
 * Assumption `turned-rainbow`: an ore Bomb of Plenty turns golden rolls rainbow like any golden one.
 */
export function barsPerMarkedRock(
  barCost: number,
  stats: BarBombStats,
): { readonly plenty: number; readonly transmuter: number } {
  const crafted =
    expectedBarsPerCraft(
      {
        double: stats.double_craft_chance,
        triple: stats.triple_craft_chance,
        x5: stats.craft_5x_chance,
        x10: stats.craft_10x_chance,
        x20: stats.craft_20x_chance,
        x100: stats.craft_100x_chance,
      },
      stats.free_craft_chance,
    ) /
    (barCost * stats.bar_craft_cost_multi);
  const golden = probability(stats.golden_ore_chance);
  const turned = probability(stats.bomb_of_plenty_make_gold_chance);
  const ores = (goldenProbability: number) =>
    chainedMultiplier([
      { chance: goldenProbability * 100, multiplier: stats.golden_ore_multi },
      {
        chance: stats.rainbow_ore_chance,
        multiplier: stats.rainbow_ore_multi,
      },
    ]);
  const plentyOres =
    stats.bomb_of_plenty_multi * ores(golden + (1 - golden) * turned);
  const applied = probability(stats.bomb_trans_apply_bop_chance);
  return {
    plenty: plentyOres * crafted,
    transmuter:
      ((1 - applied) * ores(golden) + applied * plentyOres) *
      (crafted + stats.bomb_transmuter_multi),
  };
}
