import {
  type StatCheck,
  statDefinitions,
  statMenus,
  statTabKeys,
} from '@aiom/engine';
import { describe, expect, it } from 'vitest';
import {
  byCategory,
  checkBadge,
  checkCounts,
  findStatMenu,
  statMenuTiles,
} from './statMenus';

describe('statMenuTiles', () => {
  it("has the game's menus in its order, then pets, skill tree and the unplaced stats", () => {
    expect(statMenuTiles.map((menu) => menu.title)).toEqual([
      ...statMenus,
      'Pets',
      'Skill tree',
      'Other',
    ]);
    expect(new Set(statMenuTiles.map((menu) => menu.slug)).size).toBe(
      statMenuTiles.length,
    );
  });

  it('shows every stat once', () => {
    const shown = statMenuTiles.flatMap((menu) =>
      menu.stats.map((stat) => stat.id),
    );
    expect(shown.toSorted()).toEqual(
      statDefinitions.map((stat) => stat.id).toSorted(),
    );
  });

  it("lists a tab's stats in its page's order", () => {
    expect(findStatMenu('pickaxe')?.stats.map((stat) => stat.id)).toEqual(
      statTabKeys.Pickaxe,
    );
    expect(findStatMenu('skill-tree')?.array).toBe('skill_tree_nodes_array');
    expect(findStatMenu('Pickaxe')).toBeUndefined();
  });
});

describe('byCategory', () => {
  it('groups the summary under its categories, in data order', () => {
    const summary = findStatMenu('summary')?.stats ?? [];
    const groups = byCategory(summary);
    expect(groups[0]?.category).toBe('Progress');
    expect(groups.flatMap((group) => group.stats)).toHaveLength(summary.length);
  });
});

describe('checkCounts', () => {
  it("counts the menu's stats by check, ignoring other menus' stats", () => {
    const menu = findStatMenu('pickaxe');
    if (menu === undefined) throw new Error('no Pickaxe tile');
    const [a, b, c] = menu.stats;
    if (a === undefined || b === undefined || c === undefined)
      throw new Error('Pickaxe has fewer than 3 stats');
    const checks = new Map<string, StatCheck>([
      [a.id, { status: 'verified' }],
      [b.id, { status: 'mismatch', ratio: 2 }],
      [c.id, { status: 'partial' }],
      ['bomb_damage', { status: 'verified' }],
    ]);
    expect(checkCounts(menu, checks)).toEqual({
      verified: 1,
      mismatch: 1,
      partial: 1,
    });
  });
});

describe('checkBadge', () => {
  it('shows the ratio of a mismatch and nothing for an unknown check', () => {
    expect(checkBadge({ status: 'mismatch', ratio: 1.1234 })).toBe('Off ×1.12');
    // The sources give 0: no ratio.
    expect(checkBadge({ status: 'mismatch' })).toBe('Mismatch');
    expect(checkBadge({ status: 'verified' })).toBe('Verified');
    expect(checkBadge({ status: 'unknown' })).toBeUndefined();
  });
});
