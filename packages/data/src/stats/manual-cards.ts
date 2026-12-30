import { cards } from '../cards/cards';
import { infernalCardSets } from '../cards/infernal';
import type { Card, CardCategory } from '../cards/schema';
import type { StatOptions, StatTable } from './definitions';

/*
 * Card tiers the player enters by hand: one integer per card, 0 not owned, 1 standard, 2 gilded,
 * 3 polychrome, 4 infernal, the encoding the export uses for its fish card arrays
 * (`fishing_regular_card_array`, `fishing_legendary_card_levels_array`; "Guides/Working With
 * ExportStats" rev 32685, https://shminer.miraheze.org/w/index.php?oldid=32685, fetched
 * 2026-11-28). Card lists and the categories with an infernal tier: `cards` and
 * `infernalCardSets` (their sources there).
 *
 * Only the categories whose lines name whole stats (`Freebie Gems +1`, `Bar Craft Cost -3%`): the
 * Stats-page listings read those. Ore, bar, vein, star, bomb, arch, spell and orb cards name
 * their own entity's stat (`Tin Ore Gain`), fish and legendary fish cards are in the export.
 */
export const manualCardCategories: readonly CardCategory[] = [
  'pet',
  'drone',
  'misc',
  'essence',
  'rune',
];

/** The manual stat that holds a card's tier: `card_<card id>`. */
export const cardTierStat = (card: Pick<Card, 'id'>): string =>
  `card_${card.id}`;

const infernal = new Set(infernalCardSets.map((set) => set.category));

const tierOptions = (card: Card): StatOptions => {
  const max = infernal.has(card.category) ? 4 : 3;
  return {
    kind: 'integer',
    min: 0,
    max,
    description: `Card tier: 0 not owned, 1 standard, 2 gilded, 3 polychrome${max === 4 ? ', 4 infernal' : ''}.`,
  };
};

/** The cards whose tier is a manual stat, in `cards` order. */
export const manualCards: readonly Card[] = cards.filter((card) =>
  manualCardCategories.includes(card.category),
);

export const manualCardStatTable: StatTable = {
  Cards: Object.fromEntries(
    manualCards.map((card) => [
      cardTierStat(card),
      [card.sourceId, tierOptions(card)],
    ]),
  ),
};
