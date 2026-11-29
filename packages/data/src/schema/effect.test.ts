import { Schema } from 'effect';
import { expect, it } from 'vitest';
import { WikiEffect } from './effect';

const decode = Schema.decodeUnknownSync(WikiEffect);

it('decodes an effect line with a per suffix', () => {
  // Module:Archaeology, Athena idol: `Experience Gain +1% per Apple`.
  const line = {
    stat: 'Experience Gain',
    operator: '+',
    value: 1,
    unit: '%',
    per: 'Apple',
  };
  expect(decode(line)).toEqual(line);
});

it('rejects an operator, unit or value outside the grammar', () => {
  const line = { stat: 'Fragment Gain', operator: '', value: 1.25, unit: 'x' };
  expect(decode(line)).toEqual(line);
  expect(() => decode({ ...line, operator: '*' })).toThrow();
  expect(() => decode({ ...line, unit: 'pts' })).toThrow();
  expect(() => decode({ ...line, value: Number.NaN })).toThrow();
  expect(() => decode({ ...line, per: '' })).toThrow();
});

it('keeps the per divisor and rejects one that does not match the suffix', () => {
  // Module:StatSource rev 32016 `parse`: `per_amt` is the leading number of the per suffix.
  const base = { stat: 'Pickaxe Damage', operator: '+', value: 1, unit: '%' };
  const line = { ...base, per: '250 Relics Opened', perAmount: 250 };
  expect(decode(line)).toEqual(line);
  expect(() => decode({ ...base, per: '250 Relics Opened' })).toThrow(/250/);
  expect(() => decode({ ...line, perAmount: 25 })).toThrow(/250/);
  expect(() => decode({ ...base, perAmount: 250 })).toThrow(
    /needs a per suffix/,
  );
  expect(() => decode({ ...base, per: 'Apple', perAmount: 1 })).toThrow(/none/);
});
