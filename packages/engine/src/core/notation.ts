import { Schema } from 'effect';

/** How large numbers are shown: game suffixes (`1.5k`) or scientific (`1.5e3`). */
export const Notation = Schema.Literals(['suffix', 'scientific']);
export type Notation = typeof Notation.Type;

/** Game suffixes in order; suffix `i` stands for 1e(3·(i+1)). k = 1e3 … nvdc = 1e60. */
export const SUFFIXES = [
  'k',
  'm',
  'b',
  't',
  'q',
  'qi',
  'sx',
  'sp',
  'oc',
  'no',
  'dc',
  'udc',
  'ddc',
  'tdc',
  'qadc',
  'qidc',
  'sxdc',
  'spdc',
  'ocdc',
  'nvdc',
] as const;

const NUMBER_PATTERN =
  /^([+-]?(?:\d+(?:\.\d*)?|\.\d+))(?:e([+-]?\d+))?\s*([a-z]*)$/;

/**
 * Parses `1500`, `1.5k`, `25 m`, `2.026dc`, `1.5e3` (suffixes are case-insensitive).
 * Returns `undefined` for anything else: thousands separators, an unknown suffix, a suffix
 * combined with an exponent, or a value too large for a finite number (`1e309`).
 */
export function parseNumber(text: string): number | undefined {
  const match = NUMBER_PATTERN.exec(text.trim().toLowerCase());
  if (!match) return undefined;
  const [, mantissa = '', exponent, suffix = ''] = match;
  if (suffix === '') return finite(Number(`${mantissa}e${exponent ?? '0'}`));
  if (exponent !== undefined) return undefined;
  const index = SUFFIXES.findIndex((s) => s === suffix);
  if (index < 0) return undefined;
  // Decimal string → number in one step, so `64.2oc` is the closest double to 64.2e27.
  return finite(Number(`${mantissa}e${String(3 * (index + 1))}`));
}

function finite(value: number): number | undefined {
  return Number.isFinite(value) ? value : undefined;
}

/**
 * Formats with `digits` significant digits, rounded half up, trailing zeros dropped.
 * Below 1000 both notations print a plain number. Suffix notation falls back to scientific
 * above nvdc. `formatNumber(12475)` → `12.5k`. Throws a RangeError unless `digits` is an
 * integer from 1 to 100 (the range `toPrecision` accepts).
 */
export function formatNumber(
  value: number,
  notation: Notation = 'suffix',
  digits = 3,
): string {
  if (!Number.isInteger(digits) || digits < 1 || digits > 100) {
    throw new RangeError(
      `digits must be an integer from 1 to 100, got ${String(digits)}`,
    );
  }
  if (!Number.isFinite(value)) return String(value);
  if (value < 0) return `-${formatNumber(-value, notation, digits)}`;
  const [mantissa = '', exponentText = ''] = value
    .toExponential(digits - 1)
    .split('e');
  const exponent = Number(exponentText);
  if (exponent < 3) return String(Number(value.toPrecision(digits)));
  const group = Math.floor(exponent / 3);
  const suffix = SUFFIXES[group - 1];
  if (notation === 'scientific' || suffix === undefined) {
    return `${String(Number(mantissa))}e${String(exponent)}`;
  }
  return `${String(Number(`${mantissa}e${String(exponent - 3 * group)}`))}${suffix}`;
}
