import { bars, droneData, ores, veins } from '@aiom/data';
import { describe, expect, it } from 'vitest';
import manifest from '../../public/game/manifest.json' with { type: 'json' };
import { barArt, droneArt, oreArt, veinArt } from './farmArt';
import { gameArt } from './gameArt';

/** Each row's id and the name of its wiki file, which follows the row's source id. */
const kinds = [
  {
    kind: 'ore',
    count: 86,
    art: oreArt,
    rows: ores.map((ore) => [ore.id, `${ore.sourceId} Ore`] as const),
  },
  {
    kind: 'bar',
    count: 86,
    art: barArt,
    rows: bars.map((bar) => [bar.id, bar.sourceId] as const),
  },
  {
    kind: 'vein',
    count: 21,
    art: veinArt,
    rows: veins.map((vein) => [vein.id, vein.sourceId] as const),
  },
  {
    kind: 'drone',
    count: 11,
    art: droneArt,
    rows: droneData.droneSuits.map(
      ({ id, sourceId }) =>
        [
          id,
          // File:Bear Drone Icon.png is a redirect to it.
          id === 'bomb_bear' ? 'Bomb Bear Drone Icon' : `${sourceId} Icon`,
        ] as const,
    ),
  },
];

describe('farmArt', () => {
  it.each(kinds)(
    'has its own game art for every $kind, and none for an unknown one',
    ({ count, art, rows }) => {
      expect(rows).toHaveLength(count);
      const files = rows.map(([id]) => {
        const name = art(id);
        return name && gameArt[name];
      });
      expect(files).toEqual(
        rows.map(([, name]) => `${name.replaceAll(' ', '_')}.png`),
      );
      expect(art('no_such_id')).toBeUndefined();
    },
  );

  it('maps every game art name to a shipped file', () => {
    const shipped = new Set(manifest.files.map(({ file }) => file));
    expect(Object.values(gameArt).filter((file) => !shipped.has(file))).toEqual(
      [],
    );
  });
});
