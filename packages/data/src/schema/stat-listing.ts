import { Schema } from 'effect';

/** A `+` or `×` stacking marker as a `Stats/*` page writes it. */
const Marker = Schema.Literals(['+', 'x']);

/**
 * One `{{Stat}}` entry of a `Stats/*` page: the stat's base and the menus that change it, with the
 * page's stacking markers kept as written. Stats rev 32987: different menus usually multiply and
 * one menu's bonuses usually add; a `+` or `×` marks an exception. A marker after a menu name
 * applies to that menu, a marker after a source line to that source. Turning markers into
 * `StatSource` groups is left to the stat aggregation that uses them.
 */
export const StatListing = Schema.Struct({
  /** The stat as the page names it. */
  stat: Schema.NonEmptyString,
  /** The `Base` entry, e.g. `5x` → value 5, unit `x`. */
  base: Schema.optionalKey(
    Schema.Struct({ value: Schema.Finite, unit: Schema.Literals(['', 'x']) }),
  ),
  menus: Schema.Array(
    Schema.Struct({
      menu: Schema.NonEmptyString,
      marker: Schema.optionalKey(Marker),
      /** Each source line: the `Page#anchor` links it cites, and its own marker. */
      sources: Schema.Array(
        Schema.Struct({
          refs: Schema.NonEmptyArray(Schema.NonEmptyString),
          marker: Schema.optionalKey(Marker),
        }),
      ),
    }),
  ),
});
export type StatListing = typeof StatListing.Type;
