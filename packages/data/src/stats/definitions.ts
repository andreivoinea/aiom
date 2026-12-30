import { exportStatTable } from './export-stats';
import { manualCardStatTable } from './manual-cards';
import { manualStatTable } from './manual-stats';
import { type StatMenu, statSummaryKeys, statTabKeys, statTabs } from './menus';

export const statCategories = [
  'Progress',
  'Pickaxe',
  'Bombs',
  'Ore',
  'Veins',
  'Crafting',
  'Chests',
  'Contracts',
  'Workshop',
  'Prestige',
  'Obelisk',
  'Construct',
  'Drones',
  'Fishing',
  'Stargazing',
  'Lootbugs',
  'Lootfrogs',
  'Items',
  'Pets',
  'Cards',
  'Archaeology',
  'Arcanist',
  'Buffs',
  'Store',
  'Misc',
] as const;

export type StatCategory = (typeof statCategories)[number];
export type StatKind = 'number' | 'integer' | 'boolean';
/**
 * Where the v2.2.20 export has the stat: `export` (it has the key) or `manual` (entered by hand).
 * Per import, an export that has the key supplies the value either way; a manual value is used
 * only when it does not.
 */
export type StatOrigin = 'export' | 'manual';

export interface StatDefinition {
  /** Stable lowercase snake_case id; an export key equal to it supplies this stat. */
  readonly id: string;
  readonly label: string;
  readonly category: StatCategory;
  readonly kind: StatKind;
  readonly min?: number;
  readonly max?: number;
  readonly source: StatOrigin;
  readonly exportKey?: string;
  readonly description?: string;
  /** Where the in-game Stats menu shows it (`statTabKeys`, `statSummaryKeys`); none: no tab lists it. */
  readonly menu?: StatMenu;
}

export interface StatOptions {
  readonly kind?: StatKind;
  readonly min?: number;
  readonly max?: number;
  readonly description?: string;
}

/** A table row: just the label (a `number` stat), or the label plus options. */
export type StatEntry = string | readonly [label: string, options: StatOptions];
export type StatTable = Partial<
  Record<StatCategory, Readonly<Record<string, StatEntry>>>
>;

const menuOf = new Map<string, StatMenu>([
  ...statSummaryKeys.map((key): [string, StatMenu] => [key, 'Summary']),
  ...statTabs.flatMap((tab) =>
    statTabKeys[tab].map((key): [string, StatMenu] => [key, tab]),
  ),
]);

const toDefinitions = (
  table: StatTable,
  source: StatOrigin,
): StatDefinition[] =>
  statCategories.flatMap((category) =>
    Object.entries(table[category] ?? {}).map(([id, entry]) => {
      const [label, options] = typeof entry === 'string' ? [entry, {}] : entry;
      const menu = menuOf.get(id);
      return {
        id,
        label,
        category,
        source,
        ...(source === 'export' ? { exportKey: id } : {}),
        ...(menu === undefined ? {} : { menu }),
        ...options,
        kind: options.kind ?? 'number',
      };
    }),
  );

export const exportStatDefinitions: readonly StatDefinition[] = toDefinitions(
  exportStatTable,
  'export',
);
export const manualStatDefinitions: readonly StatDefinition[] = [
  ...toDefinitions(manualStatTable, 'manual'),
  ...toDefinitions(manualCardStatTable, 'manual'),
];
export const statDefinitions: readonly StatDefinition[] = [
  ...exportStatDefinitions,
  ...manualStatDefinitions,
];
