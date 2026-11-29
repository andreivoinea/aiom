import { Schema } from 'effect';

/**
 * How a bonus combines, from the markers of a `Stats/*` page: `+` add, `×` multiply, `?` unknown.
 * Stats rev 32987: different menus multiply and one menu's bonuses add unless a marker says
 * otherwise.
 */
export const Stacking = Schema.Literals(['add', 'multiply', 'unknown']);
export type Stacking = typeof Stacking.Type;

/** A group's own fields, rejected on a source line so a malformed term is never half-read. */
const notGroup = Schema.optionalKey(Schema.Never);

/**
 * One source line, named by its visible label (`name`), by the `Page#anchor` links it cites
 * (`refs`), or both. `stacking` is the marker written after the line, where it has one.
 */
const StatListingSource = Schema.Struct({
  name: Schema.optionalKey(Schema.NonEmptyString),
  refs: Schema.optionalKey(Schema.NonEmptyArray(Schema.NonEmptyString)),
  stacking: Schema.optionalKey(Stacking),
  group: notGroup,
}).check(
  Schema.makeFilter((source) =>
    source.name === undefined && source.refs === undefined
      ? 'a source needs a name or refs'
      : undefined,
  ),
);
export type StatListingSource = typeof StatListingSource.Type;

/**
 * A parenthesised group of two or more terms, which may hold groups themselves. `stacking` is
 * the marker written after the closing parenthesis. Stats/Bombs rev 30608, Bomb Damage ›
 * Upgrades: `(Gold Coin + VR-Tin + Lapis)× Cocore× …` is a group of three sources marked
 * `multiply`, then the other sources.
 */
export interface StatListingGroup {
  readonly group: readonly StatListingTerm[];
  readonly stacking?: Stacking;
  readonly name?: never;
  readonly refs?: never;
}
/** One entry of a menu's source list: a source line or a group. */
export type StatListingTerm = StatListingSource | StatListingGroup;

const StatListingGroup = Schema.Struct({
  group: Schema.Array(
    Schema.suspend((): Schema.Codec<StatListingTerm> => StatListingTerm),
  ).check(Schema.isMinLength(2)),
  stacking: Schema.optionalKey(Stacking),
  name: notGroup,
  refs: notGroup,
});

const StatListingTerm = Schema.Union([StatListingSource, StatListingGroup]);

const StatListingMenu = Schema.Struct({
  menu: Schema.NonEmptyString,
  /** How this menu's bonus combines with the other menus: the menu's marker, else `multiply`. */
  stacking: Stacking,
  sources: Schema.Array(StatListingTerm),
});

/**
 * One `{{Stat}}` entry of a `Stats/*` page: the stat's base and the menus that change it. Turning
 * the stacking into `StatSource` groups is left to the stat aggregation that uses it.
 */
export const StatListing = Schema.Struct({
  /** The stat as the page names it. */
  stat: Schema.NonEmptyString,
  /**
   * The `Base` entry, e.g. `5x` → value 5, unit `x`, or `0.10%` → value 0.1, unit `%`
   * (Stats/Arcanist). `unit` is left out where the page writes a word unit (`90 Seconds`) or the
   * extraction kept only the number.
   */
  base: Schema.optionalKey(
    Schema.Struct({
      value: Schema.Finite,
      unit: Schema.optionalKey(Schema.Literals(['', 'x', '%'])),
    }),
  ),
  menus: Schema.Array(StatListingMenu),
});
export type StatListing = typeof StatListing.Type;
