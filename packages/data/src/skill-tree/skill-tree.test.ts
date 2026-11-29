import { Schema } from 'effect';
import { describe, expect, it } from 'vitest';
import { WikiSource } from '../schema/source';
import { Skill } from './schema';
import { skills, skillTreeSources } from './skill-tree';

const skill = (id: string): Skill => {
  const found = skills.find((s) => s.id === id);
  if (found === undefined) throw new Error(`no skill ${id}`);
  return found;
};

describe('skill tree', () => {
  it('decodes every skill and source', () => {
    Schema.decodeUnknownSync(Schema.Array(Skill))(skills);
    Schema.decodeUnknownSync(Schema.Array(WikiSource))(skillTreeSources);
  });

  it('lists the 70 skills by export index, each below an existing parent', () => {
    // User:Painezor/sandbox2 rev 32024: ids 0–69; Lucky Strikes is the root.
    expect(skills.map((s) => s.jsonIndex)).toEqual(skills.map((_, i) => i));
    expect(new Set(skills.map((s) => s.id)).size).toBe(70);
    const names = new Set(skills.map((s) => s.sourceId));
    for (const s of skills) {
      const parents = s.unlock.criteria.filter(
        (c) => c.criteriaId !== 'Obelisk Level',
      );
      expect(parents.length, s.id).toBe(s.id === 'lucky_strikes' ? 0 : 1);
      for (const p of parents) expect(names.has(p.criteriaId), s.id).toBe(true);
    }
    // The export order is not tree order: Three's A Crowd is 40, This Is Gonna Take A While.. 41.
    expect(skill('threes_a_crowd').jsonIndex).toBe(40);
    expect(skill('this_is_gonna_take_a_while').jsonIndex).toBe(41);
  });

  it('prices Arsenal above All-Round Bomber and Easy Progressor above Wait My Crits', () => {
    // Owner in-game, 2026-11-29 (D38), from memory; Skill-Tree rev 32714 costs 3 and 2 each.
    const base = (id: string) => skill(id).cost.resources[0].base;
    expect(base('arsenal_advancement')).toBeGreaterThan(
      base('all_round_bomber'),
    );
    expect(base('easy_progressor')).toBeGreaterThan(
      base('wait_my_crits_can_crit'),
    );
  });

  it('puts All-Round Bomber outside Arsenal, with PP Go Up below it', () => {
    // Owner in-game, 2026-11-29: in the row under Swing Harder, All-Round Bomber is on the outer
    // edge and PP Go Up hangs below it. Sandbox2's layout; Skill-Tree rev 32714 puts Arsenal
    // outside.
    const centre = skill('lucky_strikes').position.column;
    const out = (id: string) => Math.abs(skill(id).position.column - centre);
    const bomber = skill('all_round_bomber').position;
    expect(skill('arsenal_advancement').position.row).toBe(bomber.row);
    expect(bomber.row).toBeGreaterThan(skill('swing_harder').position.row);
    expect(out('all_round_bomber')).toBeGreaterThan(out('arsenal_advancement'));
    expect(skill('pp_go_up').position.column).toBe(bomber.column);
    expect(skill('pp_go_up').position.row).toBeGreaterThan(bomber.row);
  });

  it('takes costs, obelisk levels and values from the article', () => {
    // Skill-Tree rev 32714: All-Round Bomber costs 2 (the data pages say 3).
    expect(skill('all_round_bomber').cost.resources).toEqual([
      { resource: 'Skill Points', base: 2 },
    ]);
    // Why Are There Stars In My Mining Game: 950 / 1188 / 1484 points at Obelisk 64.
    expect(skill('why_are_there_stars_in_my_mining_game')).toMatchObject({
      cost: {
        maxLevel: 3,
        resources: [{ resource: 'Skill Points', base: 950 }],
        scaling: { type: 'exponential', scaling: 1.25 },
        rounding: 'round',
      },
      unlock: {
        mode: 'AND',
        criteria: [
          { criteriaId: 'Frog Frenzy', operator: '>=', criterion: 1 },
          { criteriaId: 'Obelisk Level', operator: '>=', criterion: 64 },
        ],
      },
    });
    expect(skill('look_mom_no_hands').unlock.criteria).toContainEqual({
      criteriaId: 'Obelisk Level',
      operator: '>=',
      criterion: 72,
    });
    // `Golden Floor Multiplier +20%` (sandbox2: 1.2x) and `Ability Duration +5s` (sandbox2: +5).
    expect(skill('i_have_wares_if_you_have_coin').effects[1]).toEqual({
      stat: 'Golden Floor Multiplier',
      operator: '+',
      value: 20,
      unit: '%',
    });
    expect(skill('avada_keda').effects[0]).toEqual({
      stat: 'Ability Duration',
      operator: '+',
      value: 5,
      unit: 's',
    });
  });

  it('keeps per quantities, caps and unlocks', () => {
    expect(skill('treasure_hunter').effects[1]).toEqual({
      stat: 'Freebie Relic Chance',
      operator: '+',
      value: 1,
      unit: '%',
      per: '250 Relics Opened',
      perAmount: 250,
    });
    expect(skill('polychrome_power').effects[0]).toEqual({
      stat: 'Pickaxe Damage',
      operator: '+',
      value: 0.03,
      unit: 'x',
      per: 'Poly Card',
    });
    // Module:SkillTree rev 32018 caps Block Bonker's Highest Stage at 100.
    expect(skill('block_bonker').perCap).toBe(100);
    expect(skill('flaming_veins').unlocks).toBe('Unlocks Infernal Vein Cards');
    expect(skill('astral_forge').unlocks).toBe('Unlocks Infernal Star Cards');
    expect(skills.filter((s) => s.unlocks !== undefined)).toHaveLength(10);
    // Multi-level skills: Fishing With Friends has 3 levels, Lucky Strikes 1.
    expect(skill('fishing_with_friends').cost.maxLevel).toBe(3);
    expect(skill('lucky_strikes').cost.maxLevel).toBe(1);
  });

  it('caps the per quantities the wiki states', () => {
    // Skill-Tree rev 32714 footnotes Pond Yield's per-frog line "Capped at 5000 Golden Frogs";
    // sandbox2 and Module:SkillTree state no cap (D10).
    expect(skill('pond_yield').perCap).toBe(5000);
    expect(
      skills.filter((s) => s.perCap !== undefined).map((s) => s.id),
    ).toEqual(['block_bonker', 'pond_yield']);
  });

  it('marks the node v2.2.50 added (D36, Update:V2.2.50 rev 30526)', () => {
    // Skill-Tree rev 32714 is tagged 2.2.23; 2.2.50 added the spell auto-casting node.
    expect(skillTreeSources.map((s) => s.gameVersion)).toContain('2.2.23');
    expect(
      skills.filter((s) => s.since !== undefined).map((s) => [s.id, s.since]),
    ).toEqual([['look_mom_no_hands', '2.2.50']]);
  });

  it('keeps the online-only condition of the auto unlocks', () => {
    // Skill-Tree rev 32714: spell auto-casting "only functions online"; Auto-Prestige "does not
    // function offline".
    expect(skills.filter((s) => s.onlineOnly).map((s) => s.id)).toEqual([
      'take_it_back_now_yall',
      'look_mom_no_hands',
    ]);
  });
});
