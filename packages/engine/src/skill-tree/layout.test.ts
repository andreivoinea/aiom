import { describe, expect, it } from 'vitest';
import { skillTreeNodes, skillTreeSize } from './layout';

const node = (id: string) => {
  const found = skillTreeNodes.find((n) => n.id === id);
  if (found === undefined) throw new Error(`no node ${id}`);
  return found;
};

describe('skillTreeNodes', () => {
  it('lists every skill once, in tree order, on its grid', () => {
    expect(skillTreeNodes).toHaveLength(70);
    expect(new Set(skillTreeNodes.map((n) => n.id)).size).toBe(70);
    // Skill-Tree rev 32714: 9 columns; 35 distinct rows between 1 and 67.
    expect(skillTreeSize).toEqual({ columns: 9, rows: 35 });
    expect(skillTreeNodes[0]).toMatchObject({
      id: 'lucky_strikes',
      column: 5,
      row: 0,
      parents: [],
    });
    expect(skillTreeNodes.at(-1)).toMatchObject({ id: 'fronks', row: 34 });
    const order = skillTreeNodes.map((n) => n.row * 100 + n.column);
    expect(order).toEqual([...order].sort((p, q) => p - q));
  });

  it('takes each parent from the unlock requirement, not the Obelisk Level', () => {
    // User:Painezor/sandbox2 rev 32024: Bigger Blasts row 2, Swing Harder row 4.
    expect(node('bigger_blasts')).toMatchObject({
      row: 1,
      parents: ['lucky_strikes'],
    });
    expect(node('swing_harder')).toMatchObject({
      row: 2,
      parents: ['bigger_blasts'],
    });
    // A parent below its child: Who's Asking (row 37) needs Y'all Got Any More (row 40).
    expect(node('whos_asking_for_all_these_bars').parents).toEqual([
      'yall_got_any_more_of_them_veins',
    ]);
    const ids = new Set(skillTreeNodes.map((n) => n.id));
    for (const n of skillTreeNodes.slice(1)) {
      expect(n.parents.length, n.id).toBe(1);
      expect(
        n.parents.every((p) => ids.has(p)),
        n.id,
      ).toBe(true);
    }
  });

  it('keeps what a skill unlocks', () => {
    expect(node('gem_bomb')).toMatchObject({
      effects: [],
      unlocks: 'Unlock Gem Bomb',
    });
    // Skill-Tree rev 32714: Auto-Prestige does not function offline.
    expect(node('take_it_back_now_yall')).toMatchObject({
      unlocks: 'Unlock Auto Prestige',
      onlineOnly: true,
    });
    expect(node('gem_bomb').onlineOnly).toBeUndefined();
  });

  it('keeps the unlock requirement: parents and Obelisk Level', () => {
    expect(node('fronks')).toMatchObject({
      name: 'Fronks',
      parents: ['straight_outta_yanille'],
      obeliskLevel: 72,
    });
    expect(node('lucky_strikes').obeliskLevel).toBe(4);
    expect(node('bigger_blasts').obeliskLevel).toBeUndefined();
  });

  it('keeps the cap of a per quantity', () => {
    // Skill-Tree rev 32714: Pond Yield is capped at 5000 Golden Frogs.
    expect(node('pond_yield').perCap).toBe(5000);
    expect(node('call_of_the_void').perCap).toBeUndefined();
  });
});
