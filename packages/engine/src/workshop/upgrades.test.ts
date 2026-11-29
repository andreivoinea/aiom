import {
  type WorkshopUpgrade,
  workshopCapIncrease,
  workshopUpgrades,
} from '@aiom/data';
import { Schema } from 'effect';
import { describe, expect, it } from 'vitest';
import { CostSpec, costAt } from '../core/cost';
import { effectAt, statTotal } from '../core/stat';
import { workshopMaxLevel } from './upgrades';

// Workshop/Costs rev 27521: bar costs per level as Module:CostTable rev 30599 renders them
// (first, middle and last level; levels capped at the Workshop rev 31670 max level).
const RENDERED: Record<string, Record<number, readonly number[]>> = {
  w1_bomb_of_plenty_unlocked: { 1: [50, 50, 50] },
  w1_basic_and_chain_damage: {
    1: [50, 40, 30],
    15: [1968, 1574, 1181],
    30: [100769, 80615, 60461],
  },
  w1_experience_bomb_unlocked: { 1: [175, 150, 125] },
  w1_chain_bomb_amount: {
    1: [125, 100, 75],
    13: [2912, 2329, 1747],
    26: [88205, 70564, 52923],
  },
  w1_infinity_bomb_unlocked: { 1: [350, 300, 250] },
  w1_bomb_of_plenty_ore_multi: {
    1: [300, 250, 200],
    13: [6989, 5824, 4659],
    25: [162840, 135700, 108560],
  },
  w1_cherry_bomb_unlocked: { 1: [600, 500, 400] },
  w1_pickaxe_damage: {
    1: [60, 50, 40],
    21: [11402, 9502, 7601],
    42: [2817271, 2347726, 1878180],
  },
  w1_d20_bomb_unlocked: { 1: [850, 750, 650] },
  w1_exp_bomb_bonus: {
    1: [1000, 400, 300],
    14: [30287, 12115, 9086],
    28: [1192533, 477013, 357759],
  },
  w1_mega_bomb_damage: {
    1: [1000, 900, 800],
    16: [51185, 46067, 40948],
    32: [3405994, 3065394, 2724795],
  },
  w1_d20_max_charges: {
    1: [800, 500, 150],
    21: [152039, 95024, 28507],
    42: [37563619, 23477262, 7043178],
  },
  w1_chance_for_3x_charges: {
    1: [9750, 5750, 4750],
    16: [499062, 294318, 243132],
    32: [33208444, 19584467, 16178473],
  },
  w1_infinity_scaling: {
    1: [13000, 9750, 7500],
    16: [665416, 499062, 383894],
    32: [44277926, 33208444, 25544957],
  },
  w1_transmuter_bar_multi: {
    1: [450000, 350000, 250000],
    14: [22261350, 17314383, 12367416],
    27: [1101261596, 856536797, 611811998],
  },
  w2_bomb_damage: {
    1: [100000, 80000, 60000],
    21: [19004963, 15203971, 11402978],
    42: [4695452425, 3756361940, 2817271455],
  },
  w2_megabomb_damage_mark: {
    1: [2000000, 1900000, 1800000],
    13: [46596170, 44266361, 41936553],
    25: [1085601540, 1031321463, 977041386],
  },
  w2_transmuter_gives_bop_chance: { 1: [44440000, 22220000, 11110000] },
  w3_bomb_damage: {
    1: [75000000000, 75000000000, 75000000000],
    21: [14253722831160, 14253722831160, 14253722831160],
    42: [3521589318824187, 3521589318824187, 3521589318824187],
  },
  w3_morph_chance: {
    1: [2100000000000, 3100000000000, 4100000000000],
    24: [139119482605933, 205366855275426, 271614227944918],
    47: [9216300209782258, 13605014595392860, 17993728981003464],
  },
  w3_pickaxe_damage: {
    1: [5100000000000, 4100000000000, 3100000000000],
    24: [337861600614411, 271614227944918, 205366855275426],
    47: [22382443366614056, 17993728981003464, 13605014595392860],
  },
  w3_turns_ores_gold: {
    1: [8100000000000, 7100000000000, 6100000000000],
    24: [536603718622887, 470356345953395, 404108973283903],
    47: [35548586523445856, 31159872137835248, 26771157752224660],
  },
  w3_hamburger_bonus: {
    1: [40100000000000, 30100000000000, 20100000000000],
    24: [2656519644046642, 1994045917351719, 1331572190656796],
    47: [175987446862984992, 132100303006879008, 88213159150773056],
  },
  w3_bomb_of_plenty_multi: {
    1: [280100000000000, 270100000000000, 260100000000000],
    24: [18555889084724804, 17893415358029884, 17230941631334958],
    47: [1229278899409529088, 1185391755553423360, 1141504611697316480],
  },
  w3_sushi_fishing_ticks: {
    1: [38200000000000000, 35200000000000000, 32200000000000000],
    21: [127024807089042604032, 117049036898803712000, 107073266708564738048],
    42: [6.335851419898621e23, 5.8382714654563265e23, 5.340691511014026e23],
  },
  w3_fishing_drone_power: {
    1: [40200000000000000000, 30200000000000000000, 20200000000000000000],
    26: [1.808951591395103e23, 1.3589636333366194e23, 9.089756752781363e22],
    52: [1.139609005973936e27, 8.561241786172355e26, 5.7263935126053486e26],
  },
  w4_pickaxe_and_bomb_damage: {
    1: [1e27, 9e26, 8e26],
    26: [1.081932223924177e31, 9.737390015317589e30, 8.655457791393414e30],
    52: [1.6973371388899963e35, 1.5276034250009964e35, 1.3578697111119975e35],
  },
  w4_star_fruit_all_star_multi: {
    1: [1.4e27, 1.3e27, 1.2e27],
    26: [1.5147051134938476e31, 1.4065118911014296e31, 1.2983186687090119e31],
    52: [2.3762719944459955e35, 2.2065382805569955e35, 2.036804566667995e35],
  },
  w4_bomb_of_plenty_multi: {
    1: [2e27, 1.9e27, 1.8e27],
    26: [2.163864447848354e31, 2.055671225455936e31, 1.9474780030635177e31],
    52: [3.394674277779993e35, 3.2249405638909927e35, 3.0552068500019927e35],
  },
  w4_bomb_recharge_rate: {
    1: [3.2e27, 2.9e27, 2.5e27],
    26: [3.4621831165573658e31, 3.137603449380113e31, 2.704830559810441e31],
    52: [5.43147884444799e35, 4.922277702780989e35, 4.24334284722499e35],
  },
  w4_lootfrog_loot_multi: {
    1: [5e27, 4.5e27, 4e27],
    26: [5.409661119620882e31, 4.868695007658795e31, 4.327728895696708e31],
    52: [8.48668569444998e35, 7.638017125004983e35, 6.789348555559985e35],
  },
  w4_wizard_loot_multi: {
    1: [1.0025e41, 9.515e40, 9.015e40],
    16: [2.6400029661459887e43, 2.5056985758482874e43, 2.3740276049681885e43],
    32: [1.0080740856684732e46, 9.567905162229951e45, 9.065125069627222e45],
  },
  w4_veinseeker_drone_grade_cap: {
    1: [1e41, 1.85e39, 1.65e39],
    16: [2.6334194176019833e43, 4.871825922563669e41, 4.345142039043275e41],
    32: [1.0055601852054595e46, 1.8602863426300995e44, 1.6591743055890087e44],
  },
  w4_transmuter_bar_multi: {
    1: [4.25e39, 3.55e39, 2.75e39],
    16: [1.1192032524808432e42, 9.348638932487044e41, 7.241903398405455e41],
    32: [4.2736307871232044e44, 3.569738657479382e44, 2.7652905093150147e44],
  },
  w4_golden_void_portal_chance: {
    1: [1.01e40, 8.75e39, 6.55e39],
    21: [1.7048313323270872e43, 1.47695783741208e43, 1.1056084382913287e43],
    42: [4.1726260534079386e46, 3.6148988086454885e46, 2.706009965328909e46],
  },
  w4_rainbow_road_spell: { 1: [1.25e44, 1.15e44, 1.05e44] },
  w4_spell_level_up_chance: {
    1: [2.05001e45, 1.85e45, 1.6e45],
    21: [3.896036578814342e47, 3.51591829835295e47, 3.040794203980929e47],
    42: [9.62572442597703e49, 8.686586986432996e49, 7.512723880158262e49],
  },
};

describe('workshop costs', () => {
  it('decodes every cost table with the engine CostSpec and renders its rows', () => {
    expect(Object.keys(RENDERED)).toEqual(workshopUpgrades.map((u) => u.id));
    for (const upgrade of workshopUpgrades) {
      const spec = Schema.decodeUnknownSync(CostSpec)(upgrade.cost);
      for (const [level, amounts] of Object.entries(
        RENDERED[upgrade.id] ?? {},
      )) {
        expect(costAt(spec, Number(level)).map((c) => c.amount)).toEqual(
          amounts,
        );
      }
    }
  });
});

describe('workshop max level', () => {
  const byId = new Map(workshopUpgrades.map((u) => [u.id, u] as const));

  it('adds the Workshop Upgrade Cap increase (GetWorkshopCap 8 → 30)', () => {
    const damage = byId.get('w1_basic_and_chain_damage');
    expect(damage && workshopMaxLevel(damage, workshopCapIncrease)).toBe(30);
    for (const u of workshopUpgrades) {
      expect(workshopMaxLevel(u, workshopCapIncrease)).toBe(u.cost.maxLevel);
    }
  });

  it('keeps one-time purchases at level 1', () => {
    const bomb = byId.get('w1_bomb_of_plenty_unlocked');
    expect(bomb && workshopMaxLevel(bomb, 100)).toBe(1);
  });

  it('rejects a negative increase', () => {
    const damage = byId.get('w1_pickaxe_damage');
    expect(() => damage && workshopMaxLevel(damage, -1)).toThrow(RangeError);
  });
});

describe('workshop damage stacking', () => {
  const all: readonly WorkshopUpgrade[] = workshopUpgrades;
  const atLevel1 = (ids: readonly string[]) =>
    all
      .filter((u) => ids.includes(u.id))
      .flatMap((u) => u.effects)
      .flatMap((e) => effectAt(e, 1) ?? []);

  it('multiplies the W2, W3 and W4 Bomb Damage upgrades (Stats/Bombs rev 30608)', () => {
    // `W2× W3× W4` at level 1: 100 × 1.35 × 1.15 × 1.1.
    const sources = atLevel1([
      'w2_bomb_damage',
      'w3_bomb_damage',
      'w4_pickaxe_and_bomb_damage',
    ]);
    expect(statTotal('Bomb Damage', 100, sources)).toBeCloseTo(170.775, 9);
  });

  it('multiplies the +Nx Pickaxe Damage upgrades (User:Painezor/sandbox rev 24515)', () => {
    // (1 + 0.03·W1)(1 + 0.08·W3)(1 + 0.10·W4) at level 1, on base 100.
    const sources = atLevel1([
      'w1_pickaxe_damage',
      'w3_pickaxe_damage',
      'w4_pickaxe_and_bomb_damage',
    ]);
    expect(statTotal('Pickaxe Damage', 100, sources)).toBeCloseTo(122.364, 9);
  });
});
