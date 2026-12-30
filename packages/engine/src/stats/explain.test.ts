import { Effect, Schema } from 'effect';
import { describe, expect, it } from 'vitest';
import { ExportStats, parseExport } from '../profile/export';
import ownerExport from '../profile/fixtures/owner-v2.2.52.json' with { type: 'json' };
import {
  explainStat,
  explainStats,
  menuOf,
  openMenus,
  type StatExplanation,
  staleInputs,
} from './explain';
import { evaluateStat } from './stat-value';

const owner = Effect.runSync(parseExport(JSON.stringify(ownerExport))).stats;
const withStats = (changes: Record<string, unknown>): ExportStats =>
  Schema.decodeUnknownSync(ExportStats)({ ...owner, ...changes });
const without = (...keys: string[]): ExportStats =>
  Schema.decodeUnknownSync(ExportStats)(
    Object.fromEntries(
      Object.entries(owner).filter(([key]) => !keys.includes(key)),
    ),
  );
const menu = (key: string, name: string, stats = owner) =>
  explainStat(key, stats).menus.find((m) => m.menu === name);

describe('explainStat', () => {
  it('verifies a stat whose every menu is known: Challenges 0.85 × Contracts 0.50 = 0.425', () => {
    const node = explainStat('bar_upgrade_cost_reduction', owner);
    expect(node.check).toEqual({ status: 'verified' });
    expect(node.known).toBeCloseTo(0.425, 12);
    expect(node.menus.map((m) => [m.menu, m.part?.value])).toEqual([
      ['Challenges', 0.85],
      ['Contracts', 0.5],
    ]);
  });

  it('reports a mismatch with the ratio the sources miss by', () => {
    const node = explainStat(
      'bar_upgrade_cost_reduction',
      withStats({ bar_upgrade_cost_reduction: 0.85 }),
    );
    expect(node.check).toMatchObject({ status: 'mismatch' });
    expect(node.check.status === 'mismatch' && node.check.ratio).toBeCloseTo(
      2,
      12,
    );
  });

  it('keeps the known menus of a stat with an unknown one: Relics must add 100 to 5', () => {
    // bomb_crit_chance 105 in the fixture; Skill-Tree's All-Round Bomber gives 5 at level 1
    // (Skill-Tree rev 32714). Without relics_array the Relics menu is unknown.
    const noRelics = without('relics_array');
    const node = explainStat('bomb_crit_chance', noRelics);
    expect(menu('bomb_crit_chance', 'Skill-Tree', noRelics)?.part?.value).toBe(
      5,
    );
    expect(menu('bomb_crit_chance', 'Relics', noRelics)?.unknown).toEqual([
      "common_relic_bomb_crit_chance: the player's state has no level for it",
    ]);
    expect(node.check).toEqual({
      status: 'partial',
      residual: { amount: 100 },
    });
    // evaluateStat still refuses the whole stat.
    expect('unresolved' in evaluateStat('bomb_crit_chance', noRelics)).toBe(
      true,
    );
  });

  it('gives a factor residual when every unknown menu multiplies', () => {
    // bomb_super_crit_damage 2 in the fixture, base 1, its one Fishing menu unread.
    expect(explainStat('bomb_super_crit_damage', owner).check).toEqual({
      status: 'partial',
      residual: { factor: 2 },
    });
  });

  it('gives no residual when unknown menus add and known ones multiply', () => {
    // Banked Lootbug Cap: flat, its Skins menu multiplies and the Store menu adds.
    expect(explainStat('lootbug_bank_cap', owner).check).toEqual({
      status: 'partial',
    });
  });

  it('keeps known factors of a flat stat whose base is still unknown', () => {
    // Pickaxe Damage (Stats/Pickaxe rev 29802) has no Base entry and only × menus; its flat base
    // comes from menus not read yet. World 1 Pickaxe Damage is ×(1 + 3% × level) (Workshop rev
    // in packages/data/src/workshop): at level 10 its menu gives 1.3; the known parts are the
    // product of the known menus, and the unknown parts (base included) must give the rest.
    const workshop = [...(owner.workshop_array ?? [])];
    workshop[7] = 10;
    workshop[19] = 0;
    const stats = withStats({ workshop_array: workshop });
    const node = explainStat('pickaxe_damage', stats);
    expect(node.blocked).toEqual([]);
    expect(node.knownAs).toBe('factors');
    expect(node.menus.find((m) => m.menu === 'Workshop')?.part?.value).toBe(
      1.3,
    );
    const product = node.menus.reduce((v, m) => v * (m.part?.value ?? 1), 1);
    expect(node.known).toBeCloseTo(product, 12);
    expect(node.check).toEqual({
      status: 'partial',
      residual: { factor: (owner.pickaxe_damage ?? NaN) / (node.known ?? NaN) },
    });
  });

  it('counts a factored-in stat at its exported value, so a gap stays in its own node', () => {
    // Stats/Ore rev 32127: Galactic Floor Multiplier is its listing × All Floor Multi, which the
    // export has. Doubling the exported All Floor Multi halves the residual left for the rest.
    const node = explainStat('galactic_floor_multi', owner);
    expect(node.links).toEqual([
      {
        key: 'all_floor_multipliers',
        value: owner.all_floor_multipliers,
        from: 'export',
      },
    ]);
    const doubled = explainStat(
      'galactic_floor_multi',
      withStats({
        all_floor_multipliers: 2 * (owner.all_floor_multipliers ?? NaN),
      }),
    );
    const factor = (check: typeof node.check) =>
      check.status === 'partial' &&
      check.residual !== undefined &&
      'factor' in check.residual
        ? check.residual.factor
        : NaN;
    expect(factor(doubled.check)).toBeCloseTo(factor(node.check) / 2, 12);
  });

  it('gives no factor residual when an unknown menu can also add to the base', () => {
    // Golden Ore Multiplier, base 5x (Stats/Ore rev 32127): its unread Stargazing menu has a
    // +0.06x-per-level line that adds to the base, so the unknown menus are no single factor.
    expect(explainStat('golden_ore_multi', owner).check).toEqual({
      status: 'partial',
    });
  });

  it('files an unread sticker under the Stickers menu, not the whole stat', () => {
    // Banked Freebie Cap's Stickers menu names the Freebie Sticker, whose data is in Items. The
    // sticker reader reads it from stickers_array, so the export goes without one.
    const node = explainStat('freebie_bank_cap', without('stickers_array'));
    expect(node.blocked).toEqual([]);
    expect(
      node.menus.find((m) => m.menu === 'Stickers')?.unknown,
    ).toBeDefined();
    expect(node.check.status).toBe('partial');
  });

  it("keeps a package's unread lines off a menu its reader fills", () => {
    // Items feeds Items and Stickers. Lootbug Bank Cap's unread Items lines stay on Items; the
    // sticker reader reads the Lootbug Sticker (level 8), so Stickers is known.
    const stickers = menu('lootbug_bank_cap', 'Stickers');
    expect(stickers?.unknown).toBeUndefined();
    expect(stickers?.part?.value).toBe(8);
    expect(menu('lootbug_bank_cap', 'Items')?.unknown).toBeDefined();
  });

  it('keeps a reason about a menu the listing lacks with the whole stat', () => {
    // The Crab pet's "Bomb Capacity +%" line is in Pets; Bomb Capacity's listing has no Pets menu.
    const node = explainStat('bomb_capacity', owner);
    expect(node.blocked).toContain(
      'crab: "Bomb Capacity" is a % line on a flat stat',
    );
    expect(node.check).toEqual({ status: 'unknown' });
  });

  it("shows a statue at its active state's level", () => {
    // Statue of Appetite gives Banked Freebie Cap from one state; its other states are level 0.
    const statue = menu('freebie_bank_cap', 'Construct')?.sources.find(
      (s) => s.id === 'statue_of_appetite',
    );
    expect(statue?.level).toBe(1);
  });

  it('never verifies an overflow', () => {
    const huge = (array: readonly number[] | undefined) =>
      (array ?? []).map(() => 1e200);
    const node = explainStat(
      'bar_upgrade_cost_reduction',
      withStats({
        challenge_upgrades_array: huge(owner.challenge_upgrades_array),
        contracts_array: huge(owner.contracts_array),
      }),
    );
    expect(node.check).toEqual({ status: 'unknown' });
  });

  it('gives no residual while an unknown menu has marked lines', () => {
    // Pickaxe Crit Chance › Upgrades: `Copper + Tin Upgrade × +2%` lines multiply by their marker
    // (Stats/Pickaxe rev 29802), so the unknown menus are no single amount.
    expect(explainStat('pickaxe_crit_chance', owner).check).toEqual({
      status: 'partial',
    });
  });

  it("gives no factor residual where an open menu's package adds to a multiplier's base", () => {
    // Transmuter Bomb Multi: Store, Construct and Archaeology are open, and those packages hold
    // base adds; no menu needs line links here.
    expect(explainStat('bomb_transmuter_multi', owner).check).toEqual({
      status: 'partial',
    });
  });

  it("gives no amount residual where an open menu's package holds factors", () => {
    // Coal Generation Seconds: the open Drones menu's package has factor lines for it.
    expect(explainStat('coal_generation_seconds', owner).check).toEqual({
      status: 'partial',
    });
  });

  it('gives no factor residual the doubles overflow', () => {
    // Bar Craft Cost: ours is below 1, so 1e308 over it is past the largest double.
    const node = explainStat(
      'bar_craft_cost_multi',
      withStats({ bar_craft_cost_multi: 1e308 }),
    );
    expect(node.check).toEqual({ status: 'partial' });
  });

  it('reports a mismatch without a ratio the doubles overflow', () => {
    // Ours is 0.425; 1e308 / 0.425 is past the largest double.
    const node = explainStat(
      'bar_upgrade_cost_reduction',
      withStats({ bar_upgrade_cost_reduction: 1e308 }),
    );
    expect(node.check).toEqual({ status: 'mismatch' });
  });

  it('reports a mismatch without a ratio when the known parts give 0', () => {
    // Bomb Cherry 3x Chance 10.5 comes from the Workshop; with every Workshop level 0 ours is 0.
    const node = explainStat(
      'bomb_cherry3x_chance',
      withStats({
        workshop_array: (owner.workshop_array ?? []).map(() => 0),
      }),
    );
    expect(node.known).toBe(0);
    expect(node.check).toEqual({ status: 'mismatch' });
  });

  it('shows a menu whose lines add to the base as an added part', () => {
    // World 1: Megabomb Damage gives +5 per level to a multiplier: 1 + 5 × 21 (fixture level).
    expect(menu('megabomb_damage_multi', 'Workshop')?.part).toMatchObject({
      as: 'add',
      value: 105,
    });
  });

  it('blocks a stat with no listing, keeping its exported value', () => {
    expect(explainStat('current_floor', owner)).toEqual({
      key: 'current_floor',
      menus: [],
      links: [],
      blocked: ['no Stats listing names current_floor'],
      exported: owner.current_floor,
      check: { status: 'unknown' },
    });
  });

  it('blocks a stat on a source whose menu the listing lacks, level known or not', () => {
    // Store rev 31921: the Omniportal Bundle gives Galactic Portal Chance +2%; Stats/Drones
    // rev 31215 lists Galactic Void Portal Chance without a Store menu.
    const node = explainStat('galactic_void_portal_chance', owner);
    expect(node.blocked).toContain(
      "omniportal_bundle: the player's state has no level for it",
    );
    expect(node.check).toEqual({ status: 'unknown' });
  });

  it('lists every source of a menu with its level, those at level 0 too', () => {
    expect(menu('lootbug_bank_cap', 'Skill-Tree')?.sources).toEqual([
      { id: 'saving_for_a_rainy_day', level: 1 },
      { id: 'anyone_up_lootin_they_bugs', level: 0 },
    ]);
  });
});

describe('explainStats and openMenus', () => {
  const all = explainStats(owner);

  it('has a node for every numeric export stat', () => {
    const keys = new Set(all.map((node) => node.key));
    for (const [key, value] of Object.entries(owner)) {
      if (typeof value === 'number') expect(keys).toContain(key);
    }
  });

  it('leaves out manual inputs that no listing names', () => {
    // challenges_completed is a manual stat the player enters (manual-stats.ts).
    const entered = withStats({ challenges_completed: 40 });
    expect(entered.challenges_completed).toBe(40);
    expect(explainStats(entered).map((node) => node.key)).not.toContain(
      'challenges_completed',
    );
  });

  it('verifies at least the stats evaluateStat reproduces', () => {
    for (const { key, check } of all) {
      const evaluated = evaluateStat(key, owner);
      if ('value' in evaluated && key in owner) {
        expect([key, check.status]).toEqual([key, 'verified']);
      }
    }
  });

  it("files a package's reasons under the menu named for it, never the whole stat", () => {
    // Relics hold Chests lines, Stickers Items lines, Lootfrogs Lootbugs lines.
    const named: Readonly<Record<string, string>> = {
      Relics: 'chests',
      Stickers: 'items',
      Lootfrogs: 'lootbugs',
    };
    for (const node of all) {
      for (const { menu } of node.menus) {
        const scope = named[menu];
        if (scope === undefined) continue;
        expect([
          node.key,
          node.blocked.filter((r) => r.startsWith(`${scope}:`)),
        ]).toEqual([node.key, []]);
      }
    }
  });

  it('ranks the open menus by how many stats they leave open', () => {
    const open = openMenus(all);
    const sizes = open.map((m) => m.keys.length);
    expect(sizes).toEqual([...sizes].sort((a, b) => b - a));
    expect(open.find((m) => m.menu === 'Store')?.keys).toContain(
      'lootbug_bank_cap',
    );
  });
});

describe('staleInputs', () => {
  const node = (
    key: string,
    status: 'mismatch' | 'verified',
    manual: readonly (string | undefined)[],
  ): StatExplanation => ({
    key,
    menus: [
      {
        menu: 'Cards',
        joins: 'multiply',
        sources: manual.map((m, i) => ({
          id: `card_${String(i)}`,
          level: 1,
          ...(m === undefined ? {} : { manual: m }),
        })),
      },
    ],
    links: [],
    blocked: [],
    check: status === 'mismatch' ? { status, ratio: 1.2 } : { status },
  });

  it('flags the manual inputs of mismatched stats, once per input', () => {
    expect(
      staleInputs(
        [
          node('a', 'mismatch', ['card_x', 'card_x', undefined]),
          node('b', 'mismatch', ['card_x', 'card_y']),
          node('c', 'verified', ['card_z']),
        ],
        new Set(['card_x', 'card_y', 'card_z']),
      ),
    ).toEqual([
      { manual: 'card_x', keys: ['a', 'b'] },
      { manual: 'card_y', keys: ['b'] },
    ]);
  });

  it('flags nothing for a mismatch without manual sources: that gap is ours', () => {
    expect(
      staleInputs([node('a', 'mismatch', [undefined])], new Set()),
    ).toEqual([]);
  });

  it('carries the completion counts a per-completion reward reads, built from player stats', () => {
    // Pickaxe Damage Per Challenge Complete (Challenges rev 32089) and +1% per contract completed
    // read the manual counts (D47); a mismatch on the stat must be able to flag them.
    const stats = withStats({
      challenges_completed: 40,
      contracts_completed: 12,
    });
    const manual = explainStat('pickaxe_damage', stats).menus.flatMap((m) =>
      m.sources.flatMap((s) => (s.manual === undefined ? [] : [s.manual])),
    );
    expect(new Set(manual)).toEqual(
      new Set(['challenges_completed', 'contracts_completed']),
    );
  });

  it('flags only inputs the player entered, not ones the export supplies', () => {
    // D15: an exported value wins over an entry; it is the game's, not a stale input.
    const nodes = [node('a', 'mismatch', ['card_x', 'card_y'])];
    expect(staleInputs(nodes, new Set(['card_y']))).toEqual([
      { manual: 'card_y', keys: ['a'] },
    ]);
  });

  it('passes on the inputs of a factored-in stat we evaluated', () => {
    const entered = new Set(['challenges_completed']);
    const linked: StatExplanation = {
      ...node('all_stonks_multi', 'verified', ['challenges_completed']),
    };
    const top: StatExplanation = {
      ...node('ultra_stonks_multi', 'mismatch', []),
      links: [{ key: 'all_stonks_multi', value: 1, from: 'evaluated' }],
    };
    expect(staleInputs([top, linked], entered)).toEqual([
      { manual: 'challenges_completed', keys: ['ultra_stonks_multi'] },
    ]);
    // An exported link is the game's value: its inputs aren't ours to blame.
    expect(
      staleInputs(
        [
          {
            ...top,
            links: [{ key: 'all_stonks_multi', value: 1, from: 'export' }],
          },
          linked,
        ],
        entered,
      ),
    ).toEqual([]);
  });

  it('passes on inputs through a chain of evaluated links, and stops at a cycle', () => {
    const grandchild = node('c', 'verified', ['contracts_completed']);
    const child: StatExplanation = {
      ...node('b', 'verified', []),
      links: [
        { key: 'c', value: 1, from: 'evaluated' },
        { key: 'a', value: 1, from: 'evaluated' },
      ],
    };
    const top: StatExplanation = {
      ...node('a', 'mismatch', []),
      links: [{ key: 'b', value: 1, from: 'evaluated' }],
    };
    expect(
      staleInputs([top, child, grandchild], new Set(['contracts_completed'])),
    ).toEqual([{ manual: 'contracts_completed', keys: ['a'] }]);
  });
});

describe('menuOf', () => {
  // Items data feeds the Items and Stickers menus (pageScopes).
  const reason = {
    scope: 'items',
    text: 'items: 1 line(s) have no source yet',
  } as const;
  const menus = [
    { menu: 'Items', sources: [{ name: 'Fuel Cell' }, { name: 'Battery' }] },
    { menu: 'Stickers', sources: [{ name: 'Lootbug Sticker' }] },
  ];
  const read = (items: number, stickers: number) =>
    new Map([
      [
        'Items',
        Array.from({ length: items }, (_, i) => ({
          id: `item${String(i)}`,
          level: 1,
        })),
      ],
      [
        'Stickers',
        Array.from({ length: stickers }, () => ({ id: 'lootbug', level: 1 })),
      ],
    ]);

  it('keeps unread lines off a menu whose listed sources are all read', () => {
    expect(menuOf(reason, menus, read(0, 1))).toEqual(['Items']);
  });

  it('keeps unread lines on a menu with only some listed sources read', () => {
    expect(menuOf(reason, menus, read(1, 0))).toEqual(['Items', 'Stickers']);
  });

  it('files them under every menu of the package when each looks filled', () => {
    expect(menuOf(reason, menus, read(2, 1))).toEqual(['Items', 'Stickers']);
  });
});
