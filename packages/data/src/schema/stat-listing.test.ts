import { Schema } from 'effect';
import { expect, it } from 'vitest';
import { StatListing } from './stat-listing';

const decode = Schema.decodeUnknownSync(StatListing);

it('decodes labelled and linked sources', () => {
  // Stats/Drones rev 31215: Drone Attack Speed base 1.25 times per second.
  const drone = {
    stat: 'Drone Attack Speed',
    base: { value: 1.25 },
    menus: [
      {
        menu: 'Drones',
        stacking: 'multiply',
        sources: [{ name: 'Drone Upgrade' }],
      },
    ],
  };
  // Stats/Ore rev 32127: Triple Rock Chance from Items+.
  const ore = {
    stat: 'Triple Rock Chance',
    menus: [
      {
        menu: 'Items',
        stacking: 'add',
        sources: [{ refs: ['Items#EyeOfNewt'] }],
      },
    ],
  };
  expect(decode(drone)).toEqual(drone);
  expect(decode(ore)).toEqual(ore);
});

it('rejects a source with neither a name nor refs', () => {
  expect(() =>
    decode({
      stat: 'Drone Damage',
      menus: [{ menu: 'Drones', stacking: 'multiply', sources: [{}] }],
    }),
  ).toThrow(/a source needs a name or refs/);
});

it('rejects a raw marker and a menu without stacking', () => {
  const listing = (menu: object) => ({ stat: 'Drone Damage', menus: [menu] });
  expect(() =>
    decode(listing({ menu: 'Drones', stacking: '+', sources: [] })),
  ).toThrow();
  expect(() => decode(listing({ menu: 'Drones', sources: [] }))).toThrow();
});
