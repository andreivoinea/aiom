import type { CardCategory } from '../cards/schema';
import { statKeyTable } from './key-table';
import { cardTierStat, manualCards } from './manual-cards';
import { manualStatTable } from './manual-stats';

/**
 * How a stat's value reads (User:Painezor/Stats rev 32012 `format`): `percent` (`#.##%`), `chance`
 * (a percent stat named "… Chance"), `multiplier` (`##.##x`, base 1) or `flat` (`#`, `#.##`,
 * seconds `#.##s`, rate `#.##p/s`, flags). A key without a Painezor row has an inferred format.
 */
export const statFormats = ['percent', 'chance', 'multiplier', 'flat'] as const;
export type StatFormat = (typeof statFormats)[number];

/**
 * How a label's value maps onto its key, where the label carries a unit or direction (D34 (4)):
 * - `inverse`: the label is a speed or rate of a time stat, so its factor divides: Elixir's
 *   `3x Fishing Tick Speed` makes Tick Speed (seconds) ×1/3. Only a factor inverts: a `+N%` speed
 *   line (`Coal Production +9%`) gets a percent key of its own (`coal_production_bonus`).
 * - `minutes`: the label counts minutes of a seconds stat: `Freebie Pack Cooldown Minutes -1` is
 *   −60 s.
 * - `negate`: the label names the opposite direction: `Lootbug Gem Price -1` is Lootbug Gem Cost
 *   Reduction +1 (the example export stores the reduction, 4).
 */
export const statTransforms = ['inverse', 'minutes', 'negate'] as const;
export type StatTransform = (typeof statTransforms)[number];

/** The data packages whose labels an alias can be scoped to: `packages/data/src/<scope>`. */
export const statScopes = [
  'arcanist',
  'archaeology',
  'bombs',
  'cards',
  'challenges',
  'chests',
  'construct',
  'contracts',
  'drones',
  'events',
  'fishing',
  'floors',
  'items',
  'lootbugs',
  'obelisk',
  'ores',
  'pets',
  'prestige',
  'skill-tree',
  'stargazing',
  'store',
  'upgrades',
  'workshop',
] as const;
export type StatScope = (typeof statScopes)[number];

/**
 * Another label of a stat key. Labels match case-insensitively with whitespace collapsed (D30).
 * A `scope`d alias is valid only for labels of that package: the same generic label means
 * different stats in different systems (`Damage` in Archaeology, Events and ore modifiers, D34
 * (1)), and a scoped alias wins over a global one. `per` is the ` per <thing>` the label carries
 * (`Pickaxe Damage Per Card Owned`).
 */
export interface StatAlias {
  readonly label: string;
  readonly scope?: StatScope;
  readonly transform?: StatTransform;
  readonly per?: string;
}

/**
 * One stat of the shared registry (D30, D34). `key` is the PR #2 stat id where one exists, so
 * every `statDefinitions` id is a key; other keys are stats only effects target.
 */
export interface StatKey {
  readonly key: string;
  /** Canonical label: the User:Painezor/Stats name where it has one. */
  readonly label: string;
  readonly format: StatFormat;
  readonly aliases: readonly StatAlias[];
}

/** A table row: `[canonical label, format, ...aliases]`, a plain string being a global alias. */
export type StatKeyRow = readonly [
  label: string,
  format: StatFormat,
  ...aliases: (string | StatAlias)[],
];

/**
 * Labels `<entity> <suffix>` in `scope` that name one stat per entity: a card's bonus to its own
 * entity (`Copper Ore Gain 1.5x` on the Copper Ore card, `Manaflow Spell Effect`), or a pet
 * skin's bonus to its pet (`Duck Level Up Chance`). The entity is the part before the suffix.
 */
export interface StatKeyFamily {
  readonly key: string;
  readonly suffix: string;
  readonly format: StatFormat;
  readonly scope: StatScope;
  /**
   * The label is the suffix alone and names no entity: the entity is the `entity` of the card it
   * is on, a card of this category only. Each bomb card's `Bomb Recharge Bonus Chance` is for its
   * own bomb (Cards/Card Effects/Bombs rev 23919), each block card's `Health` for its own block
   * (Cards/Card Effects/Archaeology rev 26715); an ore card's `Health` is not a block's.
   */
  readonly unnamed?: CardCategory;
}

/**
 * The registry's rows, then one per Store manual stat (a purchase, the Founder tier, the skins
 * owned), named by its label (the generated table has no Store rows), then one per manual card
 * tier stat (`manualCards`), named as its card.
 */
const keyRows: readonly (readonly [string, StatKeyRow])[] = [
  ...Object.entries(statKeyTable),
  ...Object.entries(manualStatTable.Store).map(
    ([id, [label]]) => [id, [label, 'flat']] as const,
  ),
  ...manualCards.map(
    (card) => [cardTierStat(card), [card.sourceId, 'flat']] as const,
  ),
];

export const statKeys: readonly StatKey[] = keyRows.map(
  ([key, [label, format, ...aliases]]) => ({
    key,
    label,
    format,
    aliases: aliases.map((alias) =>
      typeof alias === 'string' ? { label: alias } : alias,
    ),
  }),
);

export {
  statKeyFamilies,
  statKeyGroups,
  statKeySources,
  statKeyUnknown,
} from './key-table';
