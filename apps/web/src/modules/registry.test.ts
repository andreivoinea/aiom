import { describe, expect, it } from 'vitest';
import { enabledTools } from './registry';

describe('enabledTools', () => {
  it('lists a repeated id once, where it first appears', () => {
    expect(
      enabledTools(['lootbug-advisor', 'star-gain', 'lootbug-advisor']).map(
        (tool) => tool.id,
      ),
    ).toEqual(['lootbug-advisor', 'star-gain']);
  });
});
