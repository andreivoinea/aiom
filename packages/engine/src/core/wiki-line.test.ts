import { skills } from '@aiom/data';
import { describe, expect, it } from 'vitest';
import { wikiLineAt } from './wiki-line';

const node = (id: string) => {
  const found = skills.find((skill) => skill.id === id);
  if (found === undefined) throw new Error(`no skill ${id}`);
  return found;
};

describe('wikiLineAt', () => {
  it('scales a line by the skill level', () => {
    // Skill-Tree rev 32714: Fishing With Friends, per level Fishing Drones +5.
    const [drones] = node('fishing_with_friends').effects;
    expect(drones && wikiLineAt(drones, 3)).toMatchObject({
      stat: 'Fishing Drones',
      operator: '+',
      value: 15,
    });
    // A negative line stays negative: Let's Pick Up The Pace, Tick Speed -2s.
    const [tick] = node('lets_pick_up_the_pace').effects;
    expect(tick && wikiLineAt(tick, 2).value).toBe(-4);
  });

  it('compounds an Nx factor as 1 + (N - 1) x level and leaves = lines', () => {
    const factor = {
      stat: 'Ore Sell Price',
      operator: '',
      value: 1.2,
      unit: 'x',
    } as const;
    expect(wikiLineAt(factor, 1).value).toBe(1.2);
    expect(wikiLineAt(factor, 3).value).toBeCloseTo(1.6);
    const set = { stat: 'Speed', operator: '=', value: 5, unit: '' } as const;
    expect(wikiLineAt(set, 3).value).toBe(5);
    expect(wikiLineAt({ ...set, operator: 'x' }, 3).value).toBe(15);
  });
});
