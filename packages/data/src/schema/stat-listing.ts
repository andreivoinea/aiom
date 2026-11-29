import { Schema } from 'effect';

/**
 * How a bonus combines, from the markers of a `Stats/*` page: `+` add, `×` multiply, `?` unknown.
 * Stats rev 32987: different menus multiply and one menu's bonuses add unless a marker says
 * otherwise.
 */
export const Stacking = Schema.Literals(['add', 'multiply', 'unknown']);
export type Stacking = typeof Stacking.Type;

/**
 * One source line under a menu, named by its visible label (`name`), by the `Page#anchor` links it
 * cites (`refs`), or both. `stacking` is set only where the line has its own marker; without one
 * it adds within its menu.
 */
const StatListingSource = Schema.Struct({
  name: Schema.optionalKey(Schema.NonEmptyString),
  refs: Schema.optionalKey(Schema.NonEmptyArray(Schema.NonEmptyString)),
  stacking: Schema.optionalKey(Stacking),
}).check(
  Schema.makeFilter((source) =>
    source.name === undefined && source.refs === undefined
      ? 'a source needs a name or refs'
      : undefined,
  ),
);

const StatListingMenu = Schema.Struct({
  menu: Schema.NonEmptyString,
  /** How this menu's bonus combines with the other menus: the menu's marker, else `multiply`. */
  stacking: Stacking,
  sources: Schema.Array(StatListingSource),
});

/**
 * One `{{Stat}}` entry of a `Stats/*` page: the stat's base and the menus that change it. Turning
 * the stacking into `StatSource` groups is left to the stat aggregation that uses it.
 */
export const StatListing = Schema.Struct({
  /** The stat as the page names it. */
  stat: Schema.NonEmptyString,
  /**
   * The `Base` entry, e.g. `5x` → value 5, unit `x`. `unit` is left out where the page writes a
   * word unit (`90 Seconds`) or the extraction kept only the number.
   */
  base: Schema.optionalKey(
    Schema.Struct({
      value: Schema.Finite,
      unit: Schema.optionalKey(Schema.Literals(['', 'x'])),
    }),
  ),
  menus: Schema.Array(StatListingMenu),
});
export type StatListing = typeof StatListing.Type;
