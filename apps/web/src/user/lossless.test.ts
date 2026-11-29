import { describe, expect, it } from 'vitest';
import { fromLossless, toLossless } from './lossless';

/** Like Firestore's Timestamp: JSON.stringify writes it through `toJSON`. */
class Stamp {
  constructor(readonly seconds: number) {}
  toJSON() {
    return { type: 'stamp', seconds: this.seconds };
  }
}

const revive = (json: unknown) =>
  json !== null &&
  typeof json === 'object' &&
  'type' in json &&
  json.type === 'stamp' &&
  'seconds' in json &&
  typeof json.seconds === 'number'
    ? new Stamp(json.seconds)
    : json;

const roundTrip = (value: unknown) =>
  fromLossless(JSON.parse(JSON.stringify(toLossless(value))), revive);

describe('toLossless', () => {
  it('keeps numbers JSON has no literal for', () => {
    const value = [NaN, Infinity, -Infinity, -0, 0, 1.5];
    expect(JSON.parse(JSON.stringify(value))).not.toStrictEqual(value);
    expect(roundTrip(value)).toStrictEqual(value);
  });

  it('keeps a value written through toJSON, with what its toJSON gives', () => {
    const value = { at: new Stamp(NaN), list: [new Stamp(5)] };
    expect(roundTrip(value)).toStrictEqual(value);
  });

  it('keeps plain objects that look like its tags', () => {
    const value = {
      number: { $number: 'NaN' },
      toJson: { $toJSON: 1 },
      object: { $object: { $number: '-0' } },
      two: { $number: 'NaN', other: 1 },
    };
    expect(roundTrip(value)).toStrictEqual(value);
  });

  it('leaves other JSON as it is', () => {
    const value = { a: [1, 'b', true, null, { c: {} }], d: [] };
    expect(toLossless(value)).toStrictEqual(value);
  });
});
