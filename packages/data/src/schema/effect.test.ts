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
