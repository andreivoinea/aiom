import type { WikiEffect } from '@aiom/data';

/**
 * An effect line as it reads at `level` of what it belongs to (lines count once per level,
 * `WikiEffect`): `+` and `x` lines scale their value, an `Nx` factor becomes 1 + (N − 1) × level,
 * `=` stays.
 */
export function wikiLineAt(line: WikiEffect, level: number): WikiEffect {
  if (line.operator === '=') return line;
  const value =
    line.operator === '' && line.unit === 'x'
      ? 1 + (line.value - 1) * level
      : line.value * level;
  return { ...line, value };
}
