import { Schema } from 'effect';
import { expect, it } from 'vitest';
import { CostSpecShape } from './cost';

it('stops at a failed structure check, even when collecting all errors', () => {
  // @aiom/engine appends a check that builds the whole table; it must never see this spec.
  let later = false;
  const extended = CostSpecShape.check(
    Schema.makeFilter(() => {
      later = true;
      return undefined;
    }),
  );
  const tooLong = {
    maxLevel: 1_000_000_000,
    resources: [{ resource: 'Gems', base: 1 }],
    scaling: { type: 'exponential', scaling: 1 },
    rounding: 'floor',
  };
  expect(() =>
    Schema.decodeUnknownSync(extended)(tooLong, { errors: 'all' }),
  ).toThrow(/at most 10000/);
  expect(later).toBe(false);
});
