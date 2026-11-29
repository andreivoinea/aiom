import { Schema } from 'effect';

/**
 * How a bonus combines, from the `+` / `×` / `?` markers of the Stats pages. A menu without a
 * marker is `multiply`: different menus multiply unless noted (Stats rev 32987).
 */
export const Stacking = Schema.Literals(['add', 'multiply', 'unknown']);
export type Stacking = typeof Stacking.Type;

/** One source named under a menu. `stacking` is set only where the source has its own marker. */
export const StatMenuSource = Schema.Struct({
  name: Schema.NonEmptyString,
  stacking: Schema.optionalKey(Stacking),
});

export const StatMenu = Schema.Struct({
  menu: Schema.NonEmptyString,
  /** How this menu's bonus combines with the other menus. */
  stacking: Stacking,
  sources: Schema.Array(StatMenuSource),
});

/** One `{{Stat}}` source list of a Stats/* page: which menus feed a stat, and how. */
export const StatMenuEntry = Schema.Struct({
  /** The stat's name as the Stats page titles it. */
  stat: Schema.NonEmptyString,
  /** The `Base` row, where the page gives one. */
  base: Schema.optionalKey(Schema.Finite),
  menus: Schema.Array(StatMenu),
});
export type StatMenuEntry = typeof StatMenuEntry.Type;
