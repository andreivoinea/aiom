import { Schema } from 'effect';
import { describe, expect, it } from 'vitest';
import { StatEffect, StatSource, effectAt, statTotal } from './stat';

const source = (
  fields: Partial<StatSource> & Pick<StatSource, 'operation' | 'value'>,
): StatSource => ({
  stat: 'Pickaxe Damage',
  ...fields,
});

describe('statTotal', () => {
  it('multiplies across menus and adds within one', () => {
    // Stats rev 32987: +50% Golden Floor Multiplier from Contracts and +50% from Fishing Notice
    // Upgrades → 1.50 × 1.50 = 2.25; two +50% Pickaxe Damage upgrades in one menu → 1+0.5+0.5 = 2.
    expect(
      statTotal('Golden Floor Multiplier', 1, [
        {
          stat: 'Golden Floor Multiplier',
          operation: 'multiply',
          group: 'Contracts',
          value: 1.5,
        },
        {
          stat: 'Golden Floor Multiplier',
          operation: 'multiply',
          group: 'Fishing',
          value: 1.5,
        },
      ]),
    ).toBe(2.25);
    expect(
      statTotal('Pickaxe Damage', 1, [
        source({ operation: 'multiply', group: 'Upgrades', value: 1.5 }),
        source({ operation: 'multiply', group: 'Upgrades', value: 1.5 }),
      ]),
    ).toBe(2);
  });

  it('adds to the base before multiplying, and compounds ungrouped multipliers', () => {
    expect(
      statTotal('Pickaxe Damage', 10, [
        source({ operation: 'multiply', value: 2 }),
        source({ operation: 'add', value: 5 }),
        source({ operation: 'multiply', value: 3 }),
        source({ operation: 'multiply', group: 'Pets', value: 1.25 }),
      ]),
    ).toBe(15 * 2 * 3 * 1.25);
  });

  it('applies a single grouped factor unchanged', () => {
    // Base 100 × one 0.2 factor must meet a >= 20 gate exactly.
    expect(
      statTotal('Pickaxe Damage', 100, [
        source({ operation: 'multiply', group: 'Workshop', value: 0.2 }),
      ]),
    ).toBe(20);
  });

  it('lets the first set source win and ignores other stats', () => {
    expect(
      statTotal('Pickaxe Damage', 10, [
        source({ operation: 'add', value: 5 }),
        source({ operation: 'set', value: 1 }),
        source({ operation: 'set', value: 7 }),
      ]),
    ).toBe(1);
    expect(
      statTotal('Bomb Damage', 3, [source({ operation: 'set', value: 1 })]),
    ).toBe(3);
    expect(statTotal('Bomb Damage', 3, [])).toBe(3);
  });
});

describe('effectAt', () => {
  const effect = (
    operation: StatEffect['operation'],
    gain: number,
  ): StatEffect => ({
    stat: 'Pickaxe Damage',
    operation,
    gain,
  });

  it('scales add and multiply with the level, not set', () => {
    expect(effectAt(effect('add', 2), 5)?.value).toBe(10);
    expect(effectAt(effect('multiply', 0.5), 2)?.value).toBe(2);
    expect(effectAt(effect('set', 1), 4)?.value).toBe(1);
  });

  it('keeps the group and drops the per-level gain', () => {
    expect(
      effectAt(
        {
          stat: 'Pickaxe Damage',
          operation: 'multiply',
          group: 'Workshop',
          gain: 0.03,
        },
        10,
      ),
    ).toEqual({
      stat: 'Pickaxe Damage',
      operation: 'multiply',
      group: 'Workshop',
      value: 1.3,
    });
  });

  it('resolves the x operator to an ungrouped factor of gain·level', () => {
    // Module:SkillTree rev 32018: Block Bonker's Highest Stage leaf is `x1` capped at 100.
    // Module:StatSource rev 32016 `value` gives 1 × 100 = 100, a `mul` source. A `multiply`
    // effect with gain 1 would give 101.
    const bonker = effectAt(
      { stat: 'Block Bonker', operation: 'times', gain: 1 },
      100,
    );
    expect(bonker).toEqual({
      stat: 'Block Bonker',
      operation: 'multiply',
      value: 100,
    });
    expect(statTotal('Block Bonker', 1, bonker ? [bonker] : [])).toBe(100);
    expect(() =>
      Schema.decodeUnknownSync(StatEffect)({
        stat: 'Block Bonker',
        operation: 'times',
        group: 'Skills',
        gain: 1,
      }),
    ).toThrow();
  });

  it('gives an owned times effect a factor of 0 at a count of 0', () => {
    // Module:SkillTree rev 32018: an owned Completionist Gatekeeper is an `x1` leaf with the
    // number of Legendary Fish found as its quantity. Module:StatSource rev 32016 `value` gives
    // 1 × 0 = 0 with no fish, so the per-fish bonus is 0, not the identity 1.
    const gatekeeper: StatEffect = {
      stat: 'Completionist Gatekeeper',
      operation: 'times',
      gain: 1,
    };
    const total = (fish: number) => {
      const factor = effectAt(gatekeeper, fish);
      return statTotal('Completionist Gatekeeper', 1, factor ? [factor] : []);
    };
    expect(effectAt(gatekeeper, 0)).toEqual({
      stat: 'Completionist Gatekeeper',
      operation: 'multiply',
      value: 0,
    });
    expect(total(0)).toBe(0);
    expect(total(3)).toBe(3);
  });

  it('rejects non-finite levels and keeps fractional ones', () => {
    for (const level of [NaN, Infinity, -Infinity]) {
      expect(() => effectAt(effect('add', 2), level)).toThrow(RangeError);
    }
    expect(effectAt(effect('add', 2), 2.5)?.value).toBe(5);
  });

  it('produces no source at level 0', () => {
    expect(effectAt(effect('set', 1), 0)).toBeUndefined();
    expect(effectAt(effect('add', 2), 0)).toBeUndefined();
  });

  it('produces no source at a negative level or count, times included', () => {
    for (const operation of ['add', 'multiply', 'set', 'times'] as const) {
      expect(effectAt(effect(operation, 1), -1)).toBeUndefined();
    }
    expect(effectAt(effect('times', 1), 0)?.value).toBe(0);
  });
});

describe('stat schemas', () => {
  it('rejects unknown operations and missing values', () => {
    expect(() =>
      Schema.decodeUnknownSync(StatSource)({
        stat: 'X',
        operation: 'divide',
        value: 1,
      }),
    ).toThrow();
    expect(() =>
      Schema.decodeUnknownSync(StatEffect)({ stat: 'X', operation: 'add' }),
    ).toThrow();
  });

  it('accepts a group only on multiply', () => {
    const grouped = (operation: string) => ({
      stat: 'X',
      operation,
      group: 'Workshop',
    });
    for (const operation of ['add', 'set']) {
      expect(() =>
        Schema.decodeUnknownSync(StatSource)({
          ...grouped(operation),
          value: 1,
        }),
      ).toThrow();
      expect(() =>
        Schema.decodeUnknownSync(StatEffect)({
          ...grouped(operation),
          gain: 1,
        }),
      ).toThrow();
    }
    expect(
      Schema.decodeUnknownSync(StatSource)({
        ...grouped('multiply'),
        value: 1.5,
      }),
    ).toEqual({ ...grouped('multiply'), value: 1.5 });
    expect(
      Schema.decodeUnknownSync(StatEffect)({
        ...grouped('multiply'),
        gain: 0.5,
      }),
    ).toEqual({ ...grouped('multiply'), gain: 0.5 });
  });
});
