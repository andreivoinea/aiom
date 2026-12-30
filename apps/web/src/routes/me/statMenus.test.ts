import { statCategories, type StatCheck, statDefinitions } from '@aiom/engine';
import { describe, expect, it } from 'vitest';
import {
  checkBadge,
  checkCounts,
  findStatMenu,
  skillTreeMenu,
  statMenuGroups,
} from './statMenus';

const tiles = statMenuGroups.flatMap((group) => group.menus);

describe('statMenuGroups', () => {
  it('has a tile for every category with stats, once, and the skill tree', () => {
    const titles = tiles.map((menu) => menu.title);
    const withStats = statCategories.filter((category) =>
      statDefinitions.some((stat) => stat.category === category),
    );
    expect(titles.filter((title) => title !== 'Skill tree').sort()).toEqual(
      [...new Set([...withStats, 'Pets'])].sort(),
    );
    expect(new Set(tiles.map((menu) => menu.slug)).size).toBe(tiles.length);
    expect(tiles.flatMap((menu) => menu.stats)).toHaveLength(
      statDefinitions.length,
    );
  });

  it('finds a tile by its slug', () => {
    expect(findStatMenu('skill-tree')).toBe(skillTreeMenu);
    expect(findStatMenu('progress')?.stats.map((stat) => stat.id)).toContain(
      'player_level',
    );
    expect(findStatMenu('Progress')).toBeUndefined();
  });
});

describe('checkCounts', () => {
  it("counts the menu's stats by check, ignoring other menus' stats", () => {
    const menu = findStatMenu('progress');
    if (menu === undefined) throw new Error('no Progress tile');
    const [a, b, c] = menu.stats;
    if (a === undefined || b === undefined || c === undefined)
      throw new Error('Progress has fewer than 3 stats');
    const checks = new Map<string, StatCheck>([
      [a.id, { status: 'verified' }],
      [b.id, { status: 'mismatch', ratio: 2 }],
      [c.id, { status: 'partial' }],
      ['not_a_progress_stat', { status: 'verified' }],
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
    expect(checkBadge({ status: 'verified' })).toBe('Verified');
    expect(checkBadge({ status: 'unknown' })).toBeUndefined();
  });
});
