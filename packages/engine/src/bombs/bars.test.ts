import { describe, expect, it } from 'vitest';
import { barsPerMarkedRock } from './bars';

/** No crafting bonus, no golden ore: a rock's ores are its bar cost's share of a bar. */
const plain = {
  bomb_of_plenty_multi: 2,
  bomb_of_plenty_make_gold_chance: 0,
  bomb_transmuter_multi: 1,
  bomb_trans_apply_bop_chance: 0,
  bar_craft_cost_multi: 1,
  free_craft_chance: 0,
  double_craft_chance: 0,
  triple_craft_chance: 0,
  craft_5x_chance: 0,
  craft_10x_chance: 0,
  craft_20x_chance: 0,
  craft_100x_chance: 0,
  golden_ore_chance: 0,
  golden_ore_multi: 5,
  rainbow_ore_chance: 0,
  rainbow_ore_multi: 3,
};

describe('barsPerMarkedRock', () => {
  it('crafts the ores either bomb leaves', () => {
    // Craft rev 29052: 5 Tin a bar. Workshop rev 31670: Bomb of Plenty starts at 2x ores. The
    // Transmuter's rock keeps its ores (Ores rev 32641).
    expect(barsPerMarkedRock(5, plain)).toEqual({
      plenty: 2 / 5,
      transmuter: 1 / 5 + 1,
    });
    // Every craft at 2 × 3 × 5 × 10 × 20 × 100 bars, half of them free, at half the cost.
    const crafty = barsPerMarkedRock(5, {
      ...plain,
      bar_craft_cost_multi: 0.5,
      free_craft_chance: 50,
      double_craft_chance: 100,
      triple_craft_chance: 100,
      craft_5x_chance: 100,
      craft_10x_chance: 100,
      craft_20x_chance: 100,
      craft_100x_chance: 100,
    });
    expect(crafty.plenty).toBeCloseTo((2 * 600_000 * 2) / 2.5);
    expect(crafty.transmuter).toBeCloseTo((600_000 * 2) / 2.5 + 1);
  });

  it('multiplies the Transmuter bars too when it applies Bomb of Plenty', () => {
    // Obelisk:FAQ rev 30750: the Transmuter's bars are multiplied by the Bomb of Plenty multiplier.
    const at = (chance: number) =>
      barsPerMarkedRock(5, { ...plain, bomb_trans_apply_bop_chance: chance })
        .transmuter;
    expect(at(100)).toBeCloseTo(2 * 1.2);
    expect(at(25)).toBeCloseTo(0.75 * 1.2 + 0.25 * 2 * 1.2);
    expect(at(140)).toBe(at(100));
  });

  it('turns only the ores that are not golden yet golden', () => {
    // Half golden already, half of the rest turned: 3/4 at 5x. All of those rainbow: 15x.
    const golden = {
      ...plain,
      golden_ore_chance: 50,
      bomb_of_plenty_make_gold_chance: 50,
    };
    expect(barsPerMarkedRock(5, golden)).toEqual({
      plenty: (2 * (0.75 * 5 + 0.25)) / 5,
      transmuter: (0.5 * 5 + 0.5) * 1.2,
    });
    expect(
      barsPerMarkedRock(5, { ...golden, rainbow_ore_chance: 100 }).plenty,
    ).toBeCloseTo((2 * (0.75 * 15 + 0.25)) / 5);
    // Chances over 100% count as 100%.
    const over = {
      ...golden,
      golden_ore_chance: 150,
      bomb_of_plenty_make_gold_chance: 150,
    };
    expect(barsPerMarkedRock(5, over).plenty).toBeCloseTo((2 * 5) / 5);
    // The Transmuter's Bomb of Plenty rolls the golden chance as well (Stats/Bombs-Unlisted).
    expect(
      barsPerMarkedRock(5, { ...golden, bomb_trans_apply_bop_chance: 100 })
        .transmuter,
    ).toBeCloseTo(2 * 4 * 1.2);
  });
});
