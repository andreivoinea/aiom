import { Schema } from 'effect';

/**
 * One effect line in the wiki's grammar, as Module:StatSource `parse` (rev 32016) reads it:
 * `<stat> <operator><value><unit>[ per <thing>]`, e.g. `Experience Gain +1%` or
 * `Fragment Gain 1.25x`. Per level of the thing that grants it:
 * - `+`: adds `value` (a `-1s` line is `+` with value −1).
 * - `=`: sets the stat to `value`.
 * - `x`: a factor of value·level.
 * - none: with unit `x` a factor of 1 + (value − 1)·level, otherwise adds `value`.
 *
 * Kept unresolved on purpose: whether a `%` line adds percentage points or multiplies its menu
 * group depends on the target stat's format, which only the stat registry knows (Module:StatSource
 * `Source:resolve`). Turn a line into a `StatEffect` once the stat is known.
 */
export const WikiEffect = Schema.Struct({
  stat: Schema.NonEmptyString,
  operator: Schema.Literals(['+', '=', 'x', '']),
  value: Schema.Finite,
  unit: Schema.Literals(['', '%', 'x', 's', 'p/s']),
  /**
   * The ` per <thing>` suffix: the line counts once per `per` the player has. On idols it names
   * the item that carries the bonus (Athena: `Apple`, Module:Archaeology).
   */
  per: Schema.optionalKey(Schema.NonEmptyString),
});
export type WikiEffect = typeof WikiEffect.Type;
