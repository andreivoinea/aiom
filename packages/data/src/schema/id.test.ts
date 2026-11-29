import { Schema } from 'effect';
import { expect, it } from 'vitest';
import { EntityId } from './id';

const is = Schema.is(EntityId);

it('accepts lowercase snake_case ids', () => {
  expect(['vr_error', 'bomb_bear', '2x_game_speed'].every(is)).toBe(true);
});

it('rejects names, dashes, empty parts and the empty string', () => {
  expect(
    ['VR-ERROR', 'vr-error', 'bomb__bear', '_bear', 'bear_', ''].some(is),
  ).toBe(false);
});
