import { Schema } from 'effect';
import { describe, expect, it } from 'vitest';
import { Requirement, requirementMet } from './requirement';

const decode = Schema.decodeUnknownSync(Requirement);

const values: Record<string, number> = {
  'Obelisk Level': 12,
  'Void Drone Equipped': 0,
  Parent: 1,
};
const valueOf = (id: string): number => values[id] ?? 0;

describe('requirementMet', () => {
  it('evaluates a wiki requirement row', () => {
    // User:Painezor/Drones/data rev 29667: Void Portal Chance needs Void Drone Equipped >= 1.
    const voidPortal = decode({
      mode: 'AND',
      criteria: [
        { criteriaId: 'Void Drone Equipped', operator: '>=', criterion: 1 },
      ],
    });
    expect(requirementMet(voidPortal, valueOf)).toBe(false);
    expect(requirementMet(voidPortal, () => 1)).toBe(true);
  });

  it('supports every operator', () => {
    const check = (operator: string, criterion: number): boolean =>
      requirementMet(
        decode({
          mode: 'AND',
          criteria: [{ criteriaId: 'Obelisk Level', operator, criterion }],
        }),
        valueOf,
      );
    expect([check('=', 12), check('==', 12), check('=', 11)]).toEqual([
      true,
      true,
      false,
    ]);
    expect([check('!=', 11), check('!=', 12)]).toEqual([true, false]);
    expect([check('>', 11), check('>', 12), check('>=', 12)]).toEqual([
      true,
      false,
      true,
    ]);
    expect([check('<', 13), check('<', 12), check('<=', 12)]).toEqual([
      true,
      false,
      true,
    ]);
  });

  it('folds criteria with AND, OR and XOR', () => {
    const pass = { criteriaId: 'Obelisk Level', operator: '>=', criterion: 10 };
    const fail = {
      criteriaId: 'Void Drone Equipped',
      operator: '>=',
      criterion: 1,
    };
    const met = (mode: string, criteria: unknown[]): boolean =>
      requirementMet(decode({ mode, criteria }), valueOf);
    expect([met('AND', [pass, pass]), met('AND', [pass, fail])]).toEqual([
      true,
      false,
    ]);
    expect([met('OR', [fail, pass]), met('OR', [fail, fail])]).toEqual([
      true,
      false,
    ]);
    expect([met('XOR', [pass, fail]), met('XOR', [pass, pass])]).toEqual([
      true,
      false,
    ]);
    // Left fold of != : three passing criteria have odd parity.
    expect(met('XOR', [pass, pass, pass])).toBe(true);
  });

  it('looks values up by menu and id', () => {
    // User:Painezor/BuffTest rev 25278: the Elixir Drone fishing tick buff needs
    // criteria_menu=Obelisk, criteria_id=Level, >= 37.
    const fishingTick = decode({
      mode: 'AND',
      criteria: [
        {
          criteriaMenu: 'Obelisk',
          criteriaId: 'Level',
          operator: '>=',
          criterion: 37,
        },
      ],
    });
    const levels =
      (obelisk: number, other: number) => (id: string, menu?: string) =>
        menu === 'Obelisk' && id === 'Level' ? obelisk : other;
    expect(requirementMet(fishingTick, levels(37, 0))).toBe(true);
    expect(requirementMet(fishingTick, levels(36, 99))).toBe(false);
  });

  it('decodes percent thresholds to percentage points', () => {
    // Drones rev 32997: the Elixir Drone's 100% Star Auto-Catch buff is replaced by another
    // 3x Experience slot once 75% Auto-Catch is reached without buffs. User:Painezor/BuffTest
    // rev 25278 gates the two with Stats / Star Auto-Catch < 75% and >= 75%. The caller passes
    // unbuffed Auto-Catch, not the buffed value on screen.
    const autoCatch = (operator: string) =>
      decode({
        mode: 'AND',
        criteria: [
          {
            criteriaMenu: 'Stats',
            criteriaId: 'Star Auto-Catch',
            operator,
            criterion: '75%',
          },
        ],
      });
    const buff = autoCatch('<');
    const replacement = autoCatch('>=');
    expect(buff.criteria[0]?.criterion).toBe(75);
    const unbuffedAutoCatch =
      (percent: number) => (id: string, menu?: string) =>
        menu === 'Stats' && id === 'Star Auto-Catch' ? percent : 0;
    expect(
      [74.99, 75].map((p) => requirementMet(buff, unbuffedAutoCatch(p))),
    ).toEqual([true, false]);
    expect(
      [74.99, 75].map((p) => requirementMet(replacement, unbuffedAutoCatch(p))),
    ).toEqual([false, true]);
  });

  it('treats no criteria as met', () => {
    expect(requirementMet(decode({ mode: 'AND', criteria: [] }), valueOf)).toBe(
      true,
    );
  });

  it.each([
    [
      'an unknown operator',
      {
        mode: 'AND',
        criteria: [{ criteriaId: 'X', operator: '=>', criterion: 1 }],
      },
    ],
    ['an unknown mode', { mode: 'NAND', criteria: [] }],
    [
      'a non-numeric criterion',
      {
        mode: 'AND',
        criteria: [{ criteriaId: 'X', operator: '>=', criterion: 'a' }],
      },
    ],
  ])('rejects %s', (_, input) => {
    expect(() => decode(input)).toThrow();
  });

  it.each(['75', '75 %', '%', 'abc%', '1k%'])(
    'rejects the criterion string %s',
    (criterion) => {
      expect(() =>
        decode({
          mode: 'AND',
          criteria: [{ criteriaId: 'X', operator: '>=', criterion }],
        }),
      ).toThrow();
    },
  );
});
