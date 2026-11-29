import { Schema } from 'effect';
import { describe, expect, it } from 'vitest';
import { ores } from '../ores/ores';
import { StatListing } from '../schema/stat-listing';
import { WikiSource } from '../schema/source';
import {
  floorClearTiming,
  floorLayers,
  floorOreShareTable,
  floorPairs,
  floorsSource,
  worldQuests,
  worlds,
} from './floors';
import {
  FloorClearTiming,
  FloorOreShares,
  FloorPair,
  MultiplierLayer,
  Vein,
  WorldInfo,
  WorldQuest,
  Zone,
} from './schema';
import { veinStatListings, veinStatListingsSources } from './stats';
import { veinLayers, veins, zones, zonesSources } from './zones';

describe('floors and veins', () => {
  it('decodes every table and source', () => {
    Schema.decodeUnknownSync(Schema.Array(Zone))(zones);
    Schema.decodeUnknownSync(Schema.Array(Vein))(veins);
    Schema.decodeUnknownSync(Schema.Array(FloorPair))(floorPairs);
    Schema.decodeUnknownSync(FloorOreShares)(floorOreShareTable);
    Schema.decodeUnknownSync(Schema.Array(WorldInfo))(worlds);
    Schema.decodeUnknownSync(Schema.Array(WorldQuest))(worldQuests);
    Schema.decodeUnknownSync(Schema.Array(MultiplierLayer))([
      ...floorLayers,
      ...veinLayers,
    ]);
    Schema.decodeUnknownSync(FloorClearTiming)(floorClearTiming);
    Schema.decodeUnknownSync(Schema.Array(StatListing))(veinStatListings);
    Schema.decodeUnknownSync(Schema.Array(WikiSource))([
      floorsSource,
      ...zonesSources,
      ...veinStatListingsSources,
    ]);
  });

  it('lists 21 zones with one vein each, in export order', () => {
    // User:Painezor/Veins/data rev 29614; Veins rev 31648: Stone 1-8 rarity 15, Atomic 37-42
    // rarity 40, Neon 97-102 rarity 70, Candyland 127-132 rarity 100.
    expect(zones.map((z) => z.jsonIndex)).toEqual(zones.map((_, i) => i));
    expect(veins.map((v) => v.zone)).toEqual(zones.map((z) => z.id));
    expect(veins[0]).toMatchObject({ sourceId: 'Stone Vein', spawnRarity: 15 });
    expect(zones[5]).toMatchObject({
      id: 'atomic',
      minFloor: 37,
      maxFloor: 42,
    });
    expect(veins[5]?.spawnRarity).toBe(40);
    expect(veins[15]).toMatchObject({ id: 'neon_vein', spawnRarity: 70 });
    expect(zones[20]).toMatchObject({ world: 4, minFloor: 127, maxFloor: 132 });
    expect(veins[20]?.spawnRarity).toBe(100);
  });

  it('pairs every floor from 1 to 132 with two ores that spawn there', () => {
    // Floors rev 31647: 66 {{FloorLine}} rows, e.g. 1-2 Tin/Copper and 85-86 Cognite/Telophite.
    expect(floorPairs).toHaveLength(66);
    floorPairs.forEach((pair, i) => {
      expect(pair).toMatchObject({ minFloor: 2 * i + 1, maxFloor: 2 * i + 2 });
      for (const id of pair.ores) {
        const ore = ores.find((o) => o.id === id);
        expect(ore?.minFloor).toBeLessThanOrEqual(pair.minFloor);
        expect(ore?.maxFloor).toBeGreaterThanOrEqual(pair.maxFloor);
      }
    });
    expect(floorPairs[42]).toEqual({
      minFloor: 85,
      maxFloor: 86,
      ores: ['cognite', 'telophite'],
    });
    expect(floorOreShareTable).toEqual({ first: [80, 20], second: [50, 50] });
  });

  it('states the world rules, quests and multiplier layers', () => {
    // Floors rev 31647: clears = Floor × 5 / 15 / 35 / 105; World 3 and 4 game speed −30% / −80%.
    expect(worlds.map((w) => w.floorClearMultiplier)).toEqual([5, 15, 35, 105]);
    expect(worlds[3]?.modifier).toEqual({
      stat: 'Game Speed',
      operator: '+',
      value: -80,
      unit: '%',
    });
    expect(worldQuests).toHaveLength(30);
    expect(worldQuests[9]).toEqual({
      number: 10,
      quest: 'Research Pirate Veins',
      reward: {
        kind: 'effect',
        effect: {
          stat: 'Vein Income Multi',
          operator: '',
          value: 1.1,
          unit: 'x',
        },
      },
    });
    expect(worldQuests[13]?.reward).toEqual({
      kind: 'unlock',
      unlock: 'Golden Yummy Pizza',
    });
    // Floors: Golden ×5, Rainbow ×50, Galactic ×10, Prismatic ×1; Veins: ×5, ×20, Gleaming ×5.
    expect(floorLayers.map((l) => l.baseMultiplier)).toEqual([5, 50, 10, 1]);
    expect(veinLayers.map((l) => l.baseMultiplier)).toEqual([5, 20, 5]);
    expect(floorClearTiming).toEqual({
      checkIntervalSeconds: 1,
      bombDelaySeconds: 0.25,
      droneFloorsPerMinuteCap: 48,
    });
    expect(veinStatListings).toHaveLength(8);
  });
});
