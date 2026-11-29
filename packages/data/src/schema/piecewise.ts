import { Schema } from 'effect';

const End = Schema.Int.check(Schema.isGreaterThanOrEqualTo(0));

/**
 * One segment of the wiki's `i:…` encoding, covering indices from the previous segment's
 * `end + 1` (0 for the first) to `end`. `x` is the index relative to that start.
 * - `i:v` constant v · `i:a:b` linear a + b·x · `i:a:r:o` geometric a·r^(x + o)
 * - `i:` none: no value (e.g. the item cannot be gilded)
 *
 * This follows the rendered tables, not Module:StatSource/doc (rev 29859), which gives linear
 * a + id·b and geometric a·r^(id − o) on the absolute index. The doc's geometric form gives
 * Stonescale Carp 150,000 odds where Cards (rev 32773) renders 1,477,459; `x + o` matches every
 * rendered fish row. Sell rev 27371 settles the relative index: the ore sell multiplier
 * (`ores/values.ts`) is a linear segment starting at index 26, and only the relative reading gives
 * the rendered prices (Lapis ×1.3 → 5.30; the absolute reading gives ×6.5).
 */
export const PiecewiseSegment = Schema.Union([
  Schema.Struct({
    kind: Schema.Literal('constant'),
    end: End,
    value: Schema.Finite,
  }),
  Schema.Struct({
    kind: Schema.Literal('linear'),
    end: End,
    base: Schema.Finite,
    step: Schema.Finite,
  }),
  Schema.Struct({
    kind: Schema.Literal('geometric'),
    end: End,
    base: Schema.Finite,
    ratio: Schema.Finite,
    offset: Schema.Finite,
  }),
  Schema.Struct({ kind: Schema.Literal('none'), end: End }),
]);
export type PiecewiseSegment = typeof PiecewiseSegment.Type;

/** Segments in index order. The last one also covers every index after its `end`. */
export const Piecewise = Schema.NonEmptyArray(PiecewiseSegment).check(
  Schema.makeFilter((segments) =>
    segments.every((s, i) => i === 0 || s.end > (segments[i - 1]?.end ?? -1))
      ? undefined
      : 'segment ends must increase',
  ),
);
export type Piecewise = typeof Piecewise.Type;
