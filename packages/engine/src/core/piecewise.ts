import { Piecewise, PiecewiseSegment } from '@aiom/data';
import { Schema } from 'effect';
import { parseNumber } from './notation';

export { Piecewise, PiecewiseSegment };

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
