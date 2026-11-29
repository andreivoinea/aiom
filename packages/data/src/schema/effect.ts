import { Schema } from 'effect';
import { itemUpgrade } from './item-upgrade';

/** The leading number of a ` per <thing>` suffix, as Module:StatSource `parse` reads `per_amt`. */
function leadingAmount(per: string): number | undefined {
  const first = per.split(' ')[0] ?? '';
  return /^\d+(?:\.\d+)?$/.test(first) ? Number(first) : undefined;
}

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
   * The ` per <thing>` suffix as written: the line counts once per `perAmount` of that thing the
   * player has. On idols it names the item that carries the bonus (Athena: `Apple`,
   * Module:Archaeology).
   */
  per: Schema.optionalKey(Schema.NonEmptyString),
  /**
   * The divisor `per_amt`: the leading number of `per`, required when `per` starts with one
   * (`+1% per 250 Relics Opened` → 250, the line counts quantity / 250 times). Absent means 1.
   */
  perAmount: Schema.optionalKey(Schema.Finite.check(Schema.isGreaterThan(0))),
  itemUpgrade,
}).check(
  Schema.makeFilter((line) => {
    if (line.per === undefined) {
      return line.perAmount === undefined
        ? undefined
        : 'perAmount needs a per suffix';
    }
    const amount = leadingAmount(line.per);
    return amount === line.perAmount
      ? undefined
      : `perAmount must be the leading number of per (${String(amount ?? 'none')})`;
  }),
);
export type WikiEffect = typeof WikiEffect.Type;
