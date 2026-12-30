import {
  type Card,
  type CardCategory,
  type CardEffect,
  cardInfernalEffects,
  cards,
  cardTierStat,
  manualCardCategories,
  type WikiEffect,
} from '@aiom/data';
import type { ExportStats } from '../profile/export';
import type { SourceLine } from './sources';

/**
 * A card tier as the export writes its fish cards (Guides/Working With ExportStats rev 32685) and
 * the card manual stats take it: 0 not owned, 1 standard, 2 gilded, 3 polychrome, 4 infernal.
 */
const isTier = (value: unknown): value is number =>
  typeof value === 'number' &&
  Number.isInteger(value) &&
  value >= 0 &&
  value <= 4;

/**
 * Categories whose polychrome value another stat may raise: Polychrome Rune Card Multi raises rune
 * cards' (Stats/Cards-Unlisted rev 28838, from the Arcanist menu). Polychrome Fish Card Multi
 * (same page) may raise legendary fish cards' too: unproven either way, so theirs is unknown.
 */
const raisedPolychrome: ReadonlySet<CardCategory> = new Set([
  'rune',
  'legendary_fish',
]);

/** The Cards page's anchors per category: `Cards#CardEffects_Pets_Axolotl`. */
const anchors: Partial<Record<CardCategory, string>> = {
  pet: 'Pets',
  drone: 'Drones',
  misc: 'Misc',
  legendary_fish: 'LegFish',
};

/** What listings call a card: `Whale Pet Card`, `Whale Pet`, `Whale Card`, its infernal tier. */
const cardNames = (card: Card): string[] => {
  const anchor = anchors[card.category];
  return [
    card.sourceId,
    card.sourceId.replace(/ Card$/, ''),
    `${card.name} Card`,
    `Infernal ${card.sourceId}`,
    ...(anchor === undefined ? [] : [`CardEffects_${anchor}_${card.name}`]),
  ];
};

/** Why an infernal card's lines have no value yet. */
const INFERNAL =
  'its infernal tier scales with every infernal card owned, not read yet';

/**
 * A card line at `tier`: the tier's own value, counted once (a gilded or polychrome card replaces
 * the standard line's value, Cards rev 32773). Unknown at the infernal tier, whose multiplier
 * counts every infernal card the player owns (`infernalCategoryMultiplier`), at a polychrome
 * tier another stat may raise, and for a line the data marks `multiply` (Lute's `Rainbow Floor
 * Multi +3%`): whether it is a factor of its own or adds within the menu is unproven (D64), and
 * the listing would fold it as added.
 */
function tierLine(
  card: Card,
  line: CardEffect,
  tier: number | undefined,
): { effect: WikiEffect; level: number | undefined; unknown?: string } {
  const { effect } = line;
  const unknown = (why: string) => ({ effect, level: undefined, unknown: why });
  if (tier === undefined) return { effect, level: undefined };
  if (tier === 4) return unknown(INFERNAL);
  if (tier === 0) return { effect, level: 0 };
  if (line.stacking === 'multiply') {
    return unknown(
      `"${effect.stat}" is marked multiply: whether it adds within its menu is unproven (D64)`,
    );
  }
  if (tier === 3 && raisedPolychrome.has(card.category)) {
    return unknown('its polychrome value may be raised by a stat not read yet');
  }
  const value =
    tier === 1 ? effect.value : tier === 2 ? line.gilded : line.polychrome;
  return { effect: { ...effect, value }, level: 1 };
}

/** A card's tier, and the manual stat it comes from where the player enters it. */
function tierOf(
  card: Card,
  stats: ExportStats,
): { tier: number | undefined; manual?: string } | undefined {
  if (card.category === 'legendary_fish') {
    const value =
      card.index === undefined
        ? undefined
        : stats.fishing_legendary_card_levels_array?.[card.index];
    return { tier: isTier(value) ? value : undefined };
  }
  if (!manualCardCategories.includes(card.category)) return undefined;
  const manual = cardTierStat(card);
  const value = (stats as Readonly<Record<string, unknown>>)[manual];
  // A tier not entered is no input that can be out of date.
  return isTier(value) ? { tier: value, manual } : { tier: undefined };
}

/**
 * The Cards menu's lines whose stat is a whole stat: legendary fish cards from the export, pet,
 * drone, misc, essence and rune cards from their tier manual stats (`manualCards`). A card's own
 * infernal lines (`cardInfernalEffects`) count nothing below the infernal tier and are unknown at
 * it. Cards of other categories name their entity's stat only and are not read.
 */
export function cardLines(stats: ExportStats): SourceLine[] {
  const infernalLines = new Map(
    cardInfernalEffects.map((entry) => [entry.card, entry.effects]),
  );
  return cards.flatMap((card) => {
    const state = tierOf(card, stats);
    if (state === undefined) return [];
    const { tier, manual } = state;
    const line = (
      effect: WikiEffect,
      level: number | undefined,
      unknown?: string,
    ) => ({
      scope: 'cards' as const,
      menu: 'Cards',
      source: card.id,
      names: cardNames(card),
      effect,
      level,
      ...(unknown === undefined ? {} : { unknown }),
      ...(manual === undefined ? {} : { manual }),
    });
    return [
      ...card.effects.map((effect) => {
        const at = tierLine(card, effect, tier);
        return line(at.effect, at.level, at.unknown);
      }),
      ...(infernalLines.get(card.id) ?? []).map(({ effect }) =>
        tier === 4
          ? line(effect, undefined, INFERNAL)
          : line(effect, tier === undefined ? undefined : 0),
      ),
    ];
  });
}
