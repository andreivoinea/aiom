import { Schema } from 'effect';
import { parseNumber } from './notation';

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
 * rendered fish row. Relative vs absolute index is still open: in all current data `o` equals
 * the segment start and every linear segment starts at 0, so both readings give the same values.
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

function parseValue(text: string, source: string): number {
  const value = parseNumber(text);
  if (value === undefined)
    throw new Error(`invalid value "${text}" in "${source}"`);
  return value;
}

function parseSegment(part: string, source: string): PiecewiseSegment {
  const [endText = '', ...fields] = part.split(':').map((f) => f.trim());
  if (!/^\d+$/.test(endText))
    throw new Error(`invalid index "${endText}" in "${source}"`);
  const end = Number(endText);
  const [a = '', b = '', c = ''] = fields;
  switch (fields.length) {
    case 1:
      return a === ''
        ? { kind: 'none', end }
        : { kind: 'constant', end, value: parseValue(a, source) };
    case 2:
      return {
        kind: 'linear',
        end,
        base: parseValue(a, source),
        step: parseValue(b, source),
      };
    case 3:
      return {
        kind: 'geometric',
        end,
        base: parseValue(a, source),
        ratio: parseValue(b, source),
        offset: parseValue(c, source),
      };
    default:
      throw new Error(`invalid segment "${part}" in "${source}"`);
  }
}

/**
 * Parses e.g. `24:50:10,44:1500,67:`. A bare value (`250000`) is one constant for every index.
 * Throws on malformed input.
 */
export function parsePiecewise(text: string): Piecewise {
  const source = text.trim();
  const segments = source.includes(':')
    ? source.split(',').map((part) => parseSegment(part.trim(), source))
    : [{ kind: 'constant', end: 0, value: parseValue(source, source) }];
  return Schema.decodeUnknownSync(Piecewise)(segments);
}

/** Value at a non-negative integer index; `undefined` where a `none` segment applies. */
export function piecewiseAt(
  piecewise: Piecewise,
  index: number,
): number | undefined {
  if (!Number.isInteger(index) || index < 0) {
    throw new RangeError(
      `index ${String(index)} must be a non-negative integer`,
    );
  }
  const [head, ...tail] = piecewise;
  let segment = head;
  let start = 0;
  for (const next of tail) {
    if (index <= segment.end) break;
    start = segment.end + 1;
    segment = next;
  }
  const x = index - start;
  switch (segment.kind) {
    case 'constant':
      return segment.value;
    case 'linear':
      return segment.base + segment.step * x;
    case 'geometric':
      return segment.base * segment.ratio ** (x + segment.offset);
    case 'none':
      return undefined;
  }
}
