import { expect, it } from 'vitest';
import { roundHalfUp } from './round';

it('rounds half up like floor(x + 0.5)', () => {
  expect([84.5, 84.49, -2.5].map(roundHalfUp)).toEqual([85, 84, -2]);
  // 0.49999999999999994 + 0.5 is exactly 1 in doubles; Math.round gives 0 here.
  expect(roundHalfUp(0.49999999999999994)).toBe(1);
});
