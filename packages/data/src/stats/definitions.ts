import { exportStatTable } from './export-stats';
import { manualStatTable } from './manual-stats';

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
  'Misc',
] as const;

export type StatCategory = (typeof statCategories)[number];
export type StatKind = 'number' | 'integer' | 'boolean';
/** `export`: read from the stats export. `manual`: shown in-game but missing from the export. */
export type StatSource = 'export' | 'manual';

export interface StatDefinition {
  /** Stable lowercase snake_case id; equals the export key for export stats. */
  readonly id: string;
  readonly label: string;
  readonly category: StatCategory;
  readonly kind: StatKind;
  readonly min?: number;
  readonly max?: number;
  readonly source: StatSource;
  readonly exportKey?: string;
  readonly description?: string;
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

const toDefinitions = (
  table: StatTable,
  source: StatSource,
): StatDefinition[] =>
  statCategories.flatMap((category) =>
    Object.entries(table[category] ?? {}).map(([id, entry]) => {
      const [label, options] = typeof entry === 'string' ? [entry, {}] : entry;
      return {
        id,
        label,
        category,
        source,
        ...(source === 'export' ? { exportKey: id } : {}),
        ...options,
        kind: options.kind ?? 'number',
      };
    }),
  );

export const exportStatDefinitions: readonly StatDefinition[] = toDefinitions(
  exportStatTable,
  'export',
);
export const manualStatDefinitions: readonly StatDefinition[] = toDefinitions(
  manualStatTable,
  'manual',
);
export const statDefinitions: readonly StatDefinition[] = [
  ...exportStatDefinitions,
  ...manualStatDefinitions,
];
