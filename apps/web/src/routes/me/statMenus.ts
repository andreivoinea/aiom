import {
  type EditableArray,
  formatNumber,
  type StatCheck,
  statDefinitions,
  type StatDefinition,
  statTabKeys,
  statTabs,
} from '@aiom/engine';

/**
 * A tile of the stats grid: a menu of the in-game Stats menu (`statMenus`), an editable export
 * array (pets, skill tree), or the stats no menu lists.
 */
export interface StatMenu {
  /** URL segment of `/me/stats/:menu`. */
  readonly slug: string;
  readonly title: string;
  /** A tab's in its page's order, else in data order. */
  readonly stats: readonly StatDefinition[];
  /** Its stats come from many systems: list them under their categories. */
  readonly grouped: boolean;
  /** The export array it shows, with steppers. */
  readonly array?: EditableArray;
}

const slugOf = (title: string) => title.toLowerCase().replaceAll(' ', '-');
const byId = new Map(statDefinitions.map((stat) => [stat.id, stat]));

/** A tab's stats in its page's order; keys without a definition are not shown. */
const tabStats = (keys: readonly string[]) =>
  keys.flatMap((key) => {
    const stat = byId.get(key);
    return stat === undefined ? [] : [stat];
  });

/** Every tile, in the grid's order: the summary, the game's tabs, then ours. */
export const statMenuTiles: readonly StatMenu[] = [
  {
    slug: 'summary',
    title: 'Summary',
    stats: statDefinitions.filter((stat) => stat.menu === 'Summary'),
    grouped: true,
  },
  ...statTabs.map((tab) => ({
    slug: slugOf(tab),
    title: tab,
    stats: tabStats(statTabKeys[tab]),
    grouped: false,
  })),
  {
    slug: 'pets',
    title: 'Pets',
    stats: [],
    grouped: false,
    array: 'pet_array',
  },
  {
    slug: 'skill-tree',
    title: 'Skill tree',
    stats: [],
    grouped: false,
    array: 'skill_tree_nodes_array',
  },
  {
    slug: 'other',
    title: 'Other',
    stats: statDefinitions.filter((stat) => stat.menu === undefined),
    grouped: true,
  },
];

const bySlug = new Map(statMenuTiles.map((menu) => [menu.slug, menu]));

export const findStatMenu = (slug: string): StatMenu | undefined =>
  bySlug.get(slug);

/** `stats` under their categories, in data order: how a `grouped` menu lists them. */
export const byCategory = (
  stats: readonly StatDefinition[],
): readonly {
  readonly category: string;
  readonly stats: readonly StatDefinition[];
}[] =>
  [...Map.groupBy(stats, (stat) => stat.category)].map(
    ([category, grouped]) => ({ category, stats: grouped }),
  );

/** How many of a menu's stats each check gives. */
export interface CheckCounts {
  readonly verified: number;
  readonly mismatch: number;
  readonly partial: number;
}

/** `menu`'s check counts, from the explained stats' checks by key. */
export const checkCounts = (
  menu: StatMenu,
  checks: ReadonlyMap<string, StatCheck>,
): CheckCounts => {
  const count = (status: StatCheck['status']) =>
    menu.stats.filter((stat) => checks.get(stat.id)?.status === status).length;
  return {
    verified: count('verified'),
    mismatch: count('mismatch'),
    partial: count('partial'),
  };
};

/**
 * A check as a short badge; nothing for `unknown`, which most stats are. A mismatch has no ratio
 * when the sources give 0.
 */
export const checkBadge = (check: StatCheck): string | undefined => {
  switch (check.status) {
    case 'verified':
      return 'Verified';
    case 'mismatch':
      return check.ratio === undefined
        ? 'Mismatch'
        : `Off ×${formatNumber(check.ratio, 'suffix', 3)}`;
    case 'partial':
      return 'Partial';
    case 'derived':
      return 'Derived';
    case 'unknown':
      return undefined;
  }
};
