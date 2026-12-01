import { skillTreeNodes } from '@aiom/engine';
import { describe, expect, it } from 'vitest';
import { skillArt } from './skillArt';

describe('skillArt', () => {
  it('has game art for every skill, and a Lucide icon for an unknown one', () => {
    expect(skillTreeNodes).toHaveLength(70);
    expect(
      skillTreeNodes.filter((node) => !skillArt(node.id).startsWith('game:')),
    ).toEqual([]);
    expect(skillArt('no_such_skill')).toBe('chevrons-up');
  });
});
