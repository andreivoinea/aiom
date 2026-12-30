import {
  formatNumber,
  type StatCategory,
  type StatCheck,
  statDefinitions,
  type StatDefinition,
} from '@aiom/engine';

/** A tile of the stats grid: a stat category, or the skill tree (no stats, its own view). */
export interface StatMenu {
  /** URL segment of `/me/stats/:menu`. */
  readonly slug: string;
  readonly title: string;
  /** The category's stats, in data order; none for the skill tree. */
  readonly stats: readonly StatDefinition[];
}

const gameplay: readonly StatCategory[] = [
  'Progress',
  'Pickaxe',
  'Bombs',
  'Ore',
  'Veins',
  'Crafting',
  'Chests',
  'Lootbugs',
  'Lootfrogs',
  'Items',
  'Buffs',
  'Obelisk',
];

const menus: readonly StatCategory[] = [
  'Workshop',
  'Contracts',
  'Prestige',
  'Construct',
  'Drones',
  'Fishing',
  'Stargazing',
  'Pets',
  'Cards',
  'Archaeology',
  'Arcanist',
  'Misc',
];

const slugOf = (title: string) => title.toLowerCase().replaceAll(' ', '-');

const menuOf = (category: StatCategory): StatMenu => ({
  slug: slugOf(category),
  title: category,
  stats: statDefinitions.filter((stat) => stat.category === category),
});

/** Pets keeps its tile without stats: the pets' levels live there. */
const listed = (categories: readonly StatCategory[]) =>
  categories
    .map(menuOf)
    .filter((menu) => menu.stats.length > 0 || menu.title === 'Pets');

export const skillTreeMenu: StatMenu = {
  slug: 'skill-tree',
  title: 'Skill tree',
  stats: [],
};

/** The grid's two groups of tiles, in order. */
export const statMenuGroups: readonly {
  readonly title: string;
  readonly menus: readonly StatMenu[];
}[] = [
  { title: 'Gameplay', menus: listed(gameplay) },
  { title: 'Menus', menus: [...listed(menus), skillTreeMenu] },
];

const bySlug = new Map(
  statMenuGroups.flatMap((group) => group.menus.map((m) => [m.slug, m])),
);

export const findStatMenu = (slug: string): StatMenu | undefined =>
  bySlug.get(slug);

/** How many of `menu`'s stats each check gives, from the explained stats by key. */
export interface CheckCounts {
  readonly verified: number;
  readonly mismatch: number;
  readonly partial: number;
}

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

/** A check as a short badge; nothing for `unknown`, which most stats are. */
export const checkBadge = (check: StatCheck): string | undefined => {
  switch (check.status) {
    case 'verified':
      return 'Verified';
    case 'mismatch':
      return `Off ×${formatNumber(check.ratio, 'suffix', 3)}`;
    case 'partial':
      return 'Partial';
    case 'derived':
      return 'Derived';
    case 'unknown':
      return undefined;
  }
};
