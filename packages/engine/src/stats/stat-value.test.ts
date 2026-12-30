import {
  bombStatListings,
  challengeRewards,
  contractUpgrades,
  exportArrayLengths,
  legendaryFish,
  pets,
  skills,
  stars,
  type StatEffect,
  type StatScope,
  statues,
  tributes,
  type WikiEffect,
  workshopUpgrades,
} from '@aiom/data';
import { Effect, Schema } from 'effect';
import { describe, expect, it } from 'vitest';
import { resolveStat } from '../core/stat-key';
import { ExportStats, parseExport } from '../profile/export';
import ownerExport from '../profile/fixtures/owner-v2.2.52.json' with { type: 'json' };
import { sourceLines } from './sources';
import {
  evaluateStat,
  lineKindsOf,
  lineValue,
  uncovered,
  unlisted,
} from './stat-value';

const owner = Effect.runSync(parseExport(JSON.stringify(ownerExport))).stats;
const valueOf = (key: string, stats: ExportStats) => {
  const result = evaluateStat(key, stats);
  return 'value' in result ? result.value : result.unresolved;
};

type ArrayField = keyof typeof exportArrayLengths;
const index = (
  list: readonly { id: string; jsonIndex: number }[],
  id: string,
) => list.find((entry) => entry.id === id)?.jsonIndex ?? -1;
const exportKey = (id: string) =>
  statues.find((statue) => statue.id === id)?.exportKey ?? '';
/** A state with the given array entries (the rest 0) and scalar fields. */
const state = (
  arrays: Partial<Record<ArrayField, Record<number, number>>>,
  scalars: Record<string, number> = {},
): ExportStats =>
  Schema.decodeUnknownSync(ExportStats)({
    ...Object.fromEntries(
      Object.entries(arrays).map(([field, set]) => [
        field,
        Array.from(
          { length: exportArrayLengths[field as ArrayField] },
          (_, i) => set[i] ?? 0,
        ),
      ]),
    ),
    ...scalars,
  });

describe("the owner's v2.2.52 export", () => {
  const keys = [
    'bar_upgrade_cost_reduction',
    'bomb_cherry3x_chance',
    'ores_per_screen',
    'bomb_workshop_cap_increase',
    'bomb_trans_apply_bop_chance',
  ] as const satisfies readonly (keyof ExportStats)[];
  it.each(keys)('reproduces %s', (key) => {
    // 0.425 (Challenges 3 × Contracts 10), 10.5, 12, 11 and 27 in the fixture.
    expect(owner[key]).toBeTypeOf('number');
    expect(valueOf(key, owner)).toBeCloseTo(owner[key] ?? NaN, 12);
  });

  it('counts only World 1: Megabomb Damage toward Megabomb Damage: 1 + 5 × 21 = 106', () => {
    // Stats/Bombs-Unlisted rev 31416 lists World 1 only; Stats/Bombs rev 30608 lists World 2:
    // Megabomb Damage Mark (the owner's at 14) under Additional Bomb Multiplier.
    expect(evaluateStat('megabomb_damage_multi', owner)).toMatchObject({
      value: 106,
      toBase: [{ label: 'w1_mega_bomb_damage', as: 'add', value: 105 }],
    });
  });

  it('breaks Workshop Upgrade Cap Increase down by menu', () => {
    const result = evaluateStat('bomb_workshop_cap_increase', owner);
    expect(result).toMatchObject({
      value: 11,
      menus: [
        { label: 'Skill-Tree', as: 'add', value: 1 },
        { label: 'Pets', as: 'add', value: 1 },
        {
          label: 'Construct',
          as: 'add',
          value: 4,
          terms: [{ label: 'statue_of_hygiene', as: 'add', value: 4 }],
        },
        { label: 'Stargazing', as: 'add', value: 5 },
      ],
    });
  });
});

// Guides/Working With ExportStats/example.json rev 26131 (v2.2.20): the levels each stat reads.
describe('the example export’s levels', () => {
  it('gives Bar Upgrade Cost 0.85 × 0.40 = 0.34', () => {
    const stats = state({
      challenge_upgrades_array: {
        [index(challengeRewards, 'regular_bar_upgrade_costs')]: 3,
      },
      contracts_array: { [index(contractUpgrades, 'w1_upgrade_bar_cost')]: 12 },
    });
    expect(valueOf('bar_upgrade_cost_reduction', stats)).toBeCloseTo(
      0.3399999999999999,
      12,
    );
  });

  it('gives Bar Upgrade Cost 1 with no source: a multiplier with nothing to multiply', () => {
    // Stats/Crafting rev 30815: the multiplier applied to bar upgrade costs. 0 would make every
    // bar upgrade free.
    const fresh = state({ challenge_upgrades_array: {}, contracts_array: {} });
    expect(valueOf('bar_upgrade_cost_reduction', fresh)).toBe(1);
  });

  const workshopCap = (slug: number) =>
    state(
      {
        skill_tree_nodes_array: {
          [index(skills, 'do_these_upgrades_ever_end')]: 1,
          [index(skills, 'idle_obelisk_mincer')]: 1,
        },
        pet_skin_set_a_array: { [index(pets, 'crab')]: 1 },
        pet_skin_set_b_array: {},
        pet_array: {},
        pet_quest_array: {},
        stars_star_level_array: { [index(stars, 'leo')]: 5 },
        fishing_legendary_tribute_levels_array: {
          [index(legendaryFish, 'radioactive_slug')]: slug,
        },
      },
      {
        [exportKey('statue_of_hygiene')]: 3,
        [exportKey('statue_of_propulsion')]: 3,
        [exportKey('statue_of_nature')]: 1,
      },
    );

  it('gives Workshop Upgrade Cap Increase 22, the platinized statues’ bonuses only', () => {
    // Skills 1 + 1, Hygiene 4 + Propulsion 3 + Nature 4, Crab skin 1, Leo 5, Radioactive Slug 3.
    expect(valueOf('bomb_workshop_cap_increase', workshopCap(3))).toBe(22);
    // Caught but no tribute (1): the first tribute's +3 is not done.
    expect(valueOf('bomb_workshop_cap_increase', workshopCap(1))).toBe(19);
  });

  it('counts an owned pet skin once, whatever its flag: Workshop Upgrade Cap Increase 22', () => {
    // parseExport accepts a skin flag of 2 (a newer game's, D23). The Crab skin's +1 counts once,
    // as a quest skin and a tribute do.
    const flagged = Schema.decodeUnknownSync(ExportStats)({
      ...workshopCap(3),
      ...state({ pet_skin_set_a_array: { [index(pets, 'crab')]: 2 } }),
    });
    expect(valueOf('bomb_workshop_cap_increase', flagged)).toBe(22);
  });

  it('gives Transmuter BoP Chance (25 + 2 × 12) × 2 = 98', () => {
    const leprechaun = index(pets, 'leprechaun');
    const stats = state(
      {
        workshop_array: {
          [index(workshopUpgrades, 'w2_transmuter_gives_bop_chance')]: 1,
        },
        pet_skin_set_b_array: { [leprechaun]: 1 },
        pet_quest_array: { [leprechaun]: 11 },
      },
      { [exportKey('statue_of_ignition')]: 3 },
    );
    expect(valueOf('bomb_trans_apply_bop_chance', stats)).toBe(98);
  });

  it('factors All Stonks Multi into Ultra Stonks Multiplier: 25 × 1.15 × 1.10 = 31.625', () => {
    // Stats/Chests rev 30618: the All Stonks Multi is factored into the displayed amount. The
    // example's Divine All Stonks Multiplier reward (1.15x) and normal Statue of Combat (1.10x);
    // its ultra_stonks_multi is 31.624999999999996.
    const stats = state(
      {
        challenge_upgrades_array: {
          [index(challengeRewards, 'divine_all_stonks_multiplier')]: 1,
        },
      },
      { [exportKey('statue_of_combat')]: 1 },
    );
    expect(valueOf('ultra_stonks_multi', stats)).toBeCloseTo(
      31.624999999999996,
      12,
    );
    // Without a source of All Stonks Multi it is 1, so the base alone: 25.
    const none = state(
      { challenge_upgrades_array: {} },
      { [exportKey('statue_of_combat')]: 0 },
    );
    expect(valueOf('ultra_stonks_multi', none)).toBe(25);
  });

  it('gives the Duck a level cap of 10 + 4 + 1 + 4 + 1 = 20', () => {
    // Pets rev 32896 (D32): Construct 4 (Slaying 1, Feline 3), Challenges 1, Pisces 4, Dino skin 1,
    // all Pet Level Cap bonuses. The example's Duck is at level 20.
    const stats = state(
      {
        challenge_upgrades_array: {
          [index(challengeRewards, 'extreme_pet_level_cap')]: 1,
        },
        stars_star_level_array: { [index(stars, 'pisces')]: 4 },
        pet_skin_set_a_array: { [index(pets, 'dino')]: 1 },
        pet_skin_set_b_array: {},
        pet_array: {},
        pet_quest_array: {},
      },
      {
        [exportKey('statue_of_slaying')]: 3,
        [exportKey('statue_of_feline')]: 3,
      },
    );
    expect(valueOf('duck_pet_cap', stats)).toBe(20);
  });
});

describe("the owner's in-game answers", () => {
  it('counts a pet quest at rank 0 once its skin is owned: Transmuter BoP Chance 25 + 2 = 27', () => {
    // Owner in-game, 2026-11-29: a pet quest at rank 0 already gives its bonus.
    const leprechaun = index(pets, 'leprechaun');
    const bop = (skin: number) =>
      valueOf(
        'bomb_trans_apply_bop_chance',
        state(
          {
            workshop_array: {
              [index(workshopUpgrades, 'w2_transmuter_gives_bop_chance')]: 1,
            },
            pet_skin_set_b_array: { [leprechaun]: skin },
            pet_quest_array: { [leprechaun]: 0 },
          },
          { [exportKey('statue_of_ignition')]: 0 },
        ),
      );
    expect(bop(1)).toBe(27);
    expect(bop(0)).toBe(25);
  });

  it('counts a quest without its skin as nothing, rank or not: Transmuter BoP Chance 25', () => {
    // Pets rev 32896: a quest's bonus needs its quest skin, so an unowned skin settles the quest
    // without `pet_quest_array`. An owned skin still needs the rank.
    const leprechaun = index(pets, 'leprechaun');
    const bop = (skin: number) =>
      valueOf(
        'bomb_trans_apply_bop_chance',
        state(
          {
            workshop_array: {
              [index(workshopUpgrades, 'w2_transmuter_gives_bop_chance')]: 1,
            },
            pet_skin_set_b_array: { [leprechaun]: skin },
          },
          { [exportKey('statue_of_ignition')]: 0 },
        ),
      );
    expect(bop(0)).toBe(25);
    expect(bop(1)).toEqual([
      "leprechaun_quest: the player's state has no level for it",
    ]);
  });
});

describe('unresolved stats', () => {
  it('leaves Banked Lootbug Cap open: the export lacks Store purchases, items and more', () => {
    // The example export's lootbug_bank_cap 205 needs these too.
    const reasons = valueOf('lootbug_bank_cap', owner);
    expect(reasons).toEqual(
      expect.arrayContaining([
        // Store purchases are manual stats: without them a pack has no level.
        "three_quarter_bundle: the player's state has no level for it",
        expect.stringMatching(/^items: /),
        expect.stringMatching(/^arcanist: /),
        'Stargazing: its marked or grouped lines need line links',
      ]),
    );
  });

  it('refuses a listed source that no data line names', () => {
    // Stats/Bombs rev 30608: Bomb Super Crit Damage › Fishing, Radioactive Slug's first tribute,
    // whose line names `All Bomb Crit Multipliers`, a group key with no members yet. Counting
    // nothing would give 1; the owner's export has 2.
    expect(valueOf('bomb_super_crit_damage', owner)).toEqual([
      'Fishing: no data line of its sources names bomb_super_crit_damage',
    ]);
  });

  it('leaves only the stats a statue feeds unresolved when its export value is unknown', () => {
    // parseExport accepts statue_0_set1: 4 with a warning (D23); statueState knows 0 to 3.
    const newer = Schema.decodeUnknownSync(ExportStats)({
      ...owner,
      [exportKey('statue_of_rhythm')]: 4,
    });
    expect(valueOf('bomb_cherry3x_chance', newer)).toBe(10.5);
    expect(valueOf('vein_income_multi', newer)).toEqual(
      expect.arrayContaining([
        "statue_of_rhythm: the player's state has no level for it",
      ]),
    );
  });

  it('refuses a menu that the listing splits in two', () => {
    // Stats/Bombs-Unlisted rev 31416, Transmuter Bomb Multi: the generator moves the Golden
    // Transmuter to a second Construct menu that doubles the sum. Both would get every Construct
    // data line.
    expect(valueOf('bomb_transmuter_multi', owner)).toEqual(
      expect.arrayContaining([
        'Construct: the listing has 2 Construct menus, whose lines need line links',
      ]),
    );
  });

  it('leaves a stat unresolved while a stat factored into it is', () => {
    // Ultra Stonks Multiplier's own listing is its base 25 (Stats/Chests rev 30618), but without
    // the challenge levels All Stonks Multi has no value.
    const older = Schema.decodeUnknownSync(ExportStats)(
      Object.fromEntries(
        Object.entries(owner).filter(
          ([field]) => field !== 'challenge_upgrades_array',
        ),
      ),
    );
    expect(valueOf('ultra_stonks_multi', older)).toEqual([
      "all_stonks_multi: divine_all_stonks_multiplier: the player's state has no level for it",
    ]);
  });

  it('refuses a source whose menu the listing lacks', () => {
    // Stats/Pickaxe rev 29802 heads the skills `Skills`, not `Skill-Tree` (open question).
    expect(valueOf('pickaxe_super_crit_chance', owner)).toEqual(
      expect.arrayContaining([
        'wait_my_crits_can_crit: the listing has no Skill-Tree menu',
      ]),
    );
  });

  it('compares each package’s lines for the key with the lines its sources read', () => {
    const counted = new Map<StatScope, number>([['bombs', 2]]);
    expect(uncovered(counted, new Map([['bombs', 2]]))).toEqual([]);
    expect(uncovered(counted, new Map([['bombs', 1]]))).toEqual([
      'bombs: 1 line(s) have no source yet',
    ]);
    expect(uncovered(counted, new Map([['bombs', 3]]))).toEqual([
      'bombs: 1 line(s) read more than once',
    ]);
    expect(uncovered(new Map(), new Map([['pets', 1]]))).toEqual([
      'pets: 1 line(s) read more than once',
    ]);
  });

  it('needs a listing and every level the stat reads', () => {
    expect(valueOf('game_speed_multi', owner)).toEqual([
      'no Stats listing names game_speed_multi',
    ]);
    const older = Schema.decodeUnknownSync(ExportStats)(
      Object.fromEntries(
        Object.entries(owner).filter(([field]) => field !== 'workshop_array'),
      ),
    );
    expect(valueOf('bomb_cherry3x_chance', older)).toEqual([
      "w1_chance_for_3x_charges: the player's state has no level for it",
    ]);
  });
});

describe('lines counted per something', () => {
  /** The levels `sourceLines` gives the lines of `source` for `stat`. */
  const levels = (stats: ExportStats, source: string, stat: string) =>
    sourceLines(stats)
      .filter((line) => line.source === source && line.effect.stat === stat)
      .map((line) => line.level);
  /** The entries of `list` whose effects scale with a count, with their scope and level array. */
  const holders = (
    scope: StatScope,
    field: ArrayField,
    list: readonly {
      id: string;
      jsonIndex: number;
      effects: readonly StatEffect[];
      per?: string;
    }[],
  ) =>
    list.flatMap(({ id, jsonIndex, effects, per }) =>
      per === undefined ? [] : [{ id, jsonIndex, effects, per, scope, field }],
    );
  const perHolders = [
    ...holders('challenges', 'challenge_upgrades_array', challengeRewards),
    ...holders('contracts', 'contracts_array', contractUpgrades),
  ];

  it('finds the five challenge rewards and contract upgrades that scale with a count', () => {
    // Challenges rev 32089, Contracts rev 30728: the `per` holders the cases below cover.
    expect(perHolders.map(({ id, per }) => `${id} per ${per}`)).toEqual([
      'regular_pickaxe_damage_per_challenge_complete per Challenge Complete',
      'regular_pickaxe_damage_per_skill_tree_node_unlocked per Skill-Tree Node Unlocked',
      'extreme_pickaxe_damage_per_obelisk_level per Obelisk Level',
      'w1_pickaxe_damage_per_contract_complete per Contract Complete',
      'w2_bomb_damage_per_contract_complete per Contract Complete',
    ]);
  });

  it.each(perHolders.filter(({ per }) => per !== 'Obelisk Level'))(
    'leaves the stat of $id unresolved once bought without a $per count',
    ({ id, jsonIndex, effects, scope, field }) => {
      const key = resolveStat(effects[0]?.stat ?? '', scope)?.key ?? '';
      const reason = `${id}: the player's state has no level for it`;
      expect(valueOf(key, state({ [field]: { [jsonIndex]: 1 } }))).toEqual(
        expect.arrayContaining([reason]),
      );
      // Not bought, it counts nothing, count or not.
      expect(valueOf(key, state({ [field]: {} }))).not.toEqual(
        expect.arrayContaining([reason]),
      );
    },
  );

  it('counts Pickaxe Damage per Obelisk Level at its level times the export’s obelisk level', () => {
    // Module:StatSource rev 32016 `Source:resolve`: a `per` line's level × the count. At level 3
    // and obelisk level 50 (the owner's): 150. Without `obelisk_level` it has no level.
    const reward = 'extreme_pickaxe_damage_per_obelisk_level';
    const bought = {
      challenge_upgrades_array: { [index(challengeRewards, reward)]: 3 },
    };
    expect(
      levels(state(bought, { obelisk_level: 50 }), reward, 'Pickaxe Damage'),
    ).toEqual([150]);
    expect(levels(state(bought), reward, 'Pickaxe Damage')).toEqual([
      undefined,
    ]);
  });

  it('counts Pickaxe Damage per Skill-Tree Node Unlocked once per node bought, not per level', () => {
    // The owner's skill_tree_nodes_array has 47 nodes above 0 (0–42, 44, 46, 47 and 55; node 42
    // is at level 3, so 49 levels), and the reward is at level 3: 3 × 47 = 141.
    expect(
      levels(
        owner,
        'regular_pickaxe_damage_per_skill_tree_node_unlocked',
        'Pickaxe Damage',
      ),
    ).toEqual([141]);
  });

  it('counts a skill-tree node only from level 1, so a fractional level below 1 is not a node', () => {
    // D47: a node counts once it is at level 1 or more. Levels [0, 0.5, 1, 3] are 2 nodes; at
    // reward level 3 that is 3 × 2 = 6 (counting anything above 0 would give 9).
    const reward = 'regular_pickaxe_damage_per_skill_tree_node_unlocked';
    const bought = {
      challenge_upgrades_array: { [index(challengeRewards, reward)]: 3 },
      skill_tree_nodes_array: { 1: 0.5, 2: 1, 3: 3 },
    };
    expect(levels(state(bought), reward, 'Pickaxe Damage')).toEqual([6]);
  });

  it.each(
    perHolders.filter(
      ({ per }) => per === 'Challenge Complete' || per === 'Contract Complete',
    ),
  )(
    'counts $id at its level times the manual $per count',
    ({ id, jsonIndex, effects, per, field }) => {
      const stats = state(
        { [field]: { [jsonIndex]: 2 } },
        { challenges_completed: 60, contracts_completed: 400 },
      );
      expect(levels(stats, id, effects[0]?.stat ?? '')).toEqual([
        per === 'Challenge Complete' ? 120 : 800,
      ]);
    },
  );

  it('gives a built statue’s per-statue bonus no level, and 0 in a state it is not', () => {
    // Construct rev 32710, Statue of Nature: Gem Bomb Gem Chance per W4 Statue, normal and gilded.
    const nature = (value: number) =>
      levels(
        state({}, { [exportKey('statue_of_nature')]: value }),
        'statue_of_nature',
        'Gem Bomb Gem Chance',
      );
    expect(nature(1)).toEqual([undefined, 0]);
    expect(nature(0)).toEqual([0, 0]);
  });

  it('gives a done tribute’s per lines no level, and 0 before it is done', () => {
    // Fishing rev 32306, the Glimmering Geoduck's first tribute: Fragment Gain per Mythic Chests
    // Owned. 2 = caught with its first tribute, 1 = caught only.
    const geoduck = (reached: number) =>
      levels(
        state({
          fishing_legendary_tribute_levels_array: {
            [index(legendaryFish, 'glimmering_geoduck')]: reached,
          },
        }),
        'd7_t1',
        'Fragment Gain',
      );
    expect(geoduck(2)).toEqual([undefined]);
    expect(geoduck(1)).toEqual([0]);
  });
});

describe('line values', () => {
  /** The value of `effects[at]` of the entity `id` at `level`, in its stat's units. */
  const valueOf = (
    scope: StatScope,
    list: readonly {
      id: string;
      effects: readonly (StatEffect | WikiEffect)[];
    }[],
    id: string,
    at: number,
    level: number,
  ) => {
    const effect = list.find((entry) => entry.id === id)?.effects[at];
    const stat = effect && resolveStat(effect.stat, scope);
    return stat && lineValue(effect, level, stat.format, stat.transform);
  };

  it('reads +Nx as a factor of 1 + N × level on a stat that is not a multiplier', () => {
    // Pets rev 32896: the Dino's Pickaxe Damage +0.2x at level 1 is ×1.2, not ×0.2. The Rabbit's
    // Contract Upgrade Cost Reduction −0.03x per level is 0.52x at level 16 (owner, D38).
    expect(valueOf('pets', pets, 'dino', 0, 1)).toEqual({ factor: 1.2 });
    const rabbit = valueOf('pets', pets, 'rabbit', 0, 16);
    expect(
      typeof rabbit === 'object' && 'factor' in rabbit ? rabbit.factor : NaN,
    ).toBeCloseTo(0.52, 12);
  });

  it('adds a multiplier’s lines that are not % to its base, and reads % as N / 100', () => {
    // Workshop rev 31670: World 1: Megabomb Damage +5x per level, at 21 (the owner's).
    expect(
      valueOf('workshop', workshopUpgrades, 'w1_mega_bomb_damage', 0, 21),
    ).toEqual({ toBase: 105 });
    // Fishing rev 32306: the Glacial Shellstealer's second tribute, Gleaming Vein Multi +10x.
    expect(valueOf('fishing', tributes, 'd3_t2', 0, 1)).toEqual({ toBase: 10 });
    // Pets rev 32896: the Dino's Rainbow Floor Multi +2.5% per level, at 2: +5% of a multiplier.
    expect(valueOf('pets', pets, 'dino', 1, 2)).toEqual({ amount: 0.05 });
  });

  it('applies a label’s transform to a base add', () => {
    // No data line has the case yet: a `+2x` line at level 3 on a multiplier stat.
    const line: WikiEffect = {
      stat: 'Test',
      operator: '+',
      value: 2,
      unit: 'x',
    };
    expect(lineValue(line, 3, 'multiplier', 'negate')).toEqual({ toBase: -6 });
    expect(lineValue(line, 3, 'multiplier', 'minutes')).toEqual({
      toBase: 360,
    });
  });
});

describe('listed lines', () => {
  /** The `SourceLine` names of the things `ids`. */
  const things = (...ids: string[]) =>
    new Map(
      sourceLines(owner)
        .filter((line) => ids.includes(line.source))
        .map((line) => [line.source, line.names]),
    );
  const sources = (stat: string, menu: string) =>
    bombStatListings
      .find((listing) => listing.stat === stat)
      ?.menus.find((m) => m.menu === menu)?.sources ?? [];

  it('finds a data line that the listing does not list', () => {
    // Stats/Bombs-Unlisted rev 31416, Megabomb Damage › Workshop: World 1: Megabomb Damage only.
    const workshop = sources('Megabomb Damage', 'Workshop');
    expect(unlisted(workshop, things('w1_mega_bomb_damage'))).toEqual([]);
    expect(
      unlisted(
        workshop,
        things('w1_mega_bomb_damage', 'w2_megabomb_damage_mark'),
      ),
    ).toEqual(['w2_megabomb_damage_mark']);
  });

  it('lets a listing line that names no data line stand for one, not more', () => {
    // Stats/Bombs rev 30608, Workshop Upgrade Cap Increase › Construct: three section links
    // (World 1, 3 and 4 Bonuses) for the statues of Hygiene, Propulsion and Nature.
    const construct = sources('Workshop Upgrade Cap Increase', 'Construct');
    const statues = [
      'statue_of_hygiene',
      'statue_of_propulsion',
      'statue_of_nature',
    ];
    expect(unlisted(construct, things(...statues))).toEqual([]);
    expect(
      unlisted(construct, things(...statues, 'statue_of_rhythm')),
    ).toHaveLength(4);
  });
});

describe('manual inputs of a source', () => {
  it('reads at most one manual stat per source and menu', () => {
    // collectStat shows a source once, with one `manual`: a source reading two would hide one.
    const stats = Schema.decodeUnknownSync(ExportStats)({
      ...owner,
      challenges_completed: 40,
      contracts_completed: 12,
    });
    const tags = new Map<string, Set<string>>();
    for (const { menu, source, manual } of sourceLines(stats)) {
      if (manual === undefined) continue;
      const id = `${menu} › ${source}`;
      tags.set(id, (tags.get(id) ?? new Set()).add(manual));
    }
    expect(tags.size).toBeGreaterThan(0);
    expect([...tags].filter(([, of]) => of.size > 1)).toEqual([]);
  });
});

describe('line kinds', () => {
  it('classifies a per-count line by one count of it', () => {
    // Skill-Tree's per-count line adds to Ore Sell Price Multi's base; unclassified, an open
    // Skill-Tree menu would let a factor residual through.
    expect(lineKindsOf('ore_sell_price_multi').toBase).toContain('skill-tree');
  });
});
