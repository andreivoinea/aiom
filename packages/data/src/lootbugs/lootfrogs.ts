import type { WikiSource } from '../schema/source';
import type { LootfrogConstants, LootfrogReward } from './schema';

// Extracted from the Lootfrogs article (loot table and multiplier bases).

export const source = {
  page: 'Lootfrogs',
  revid: 32881,
  permalink: 'https://shminer.miraheze.org/w/index.php?oldid=32881',
  fetched: '2026-11-28',
  gameVersion: '2.2.23',
} as const satisfies WikiSource;

export const lootfrogConstants = {
  goldenMultiplierBase: 2,
  bigMultiplierBase: 5,
  massiveMultiplierBase: 3,
  flamingHatChance: 0.01,
  otherFrogCardShardChance: 0.005,
} satisfies LootfrogConstants;

/** Base rewards (before loot multipliers), one picked by weight; the weights total 978. */
export const lootfrogRewards = [
  {
    id: 'gems_50_100',
    resource: 'Gems',
    min: 50,
    max: 100,
    weight: 350,
    cap: { base: 5000000, big: 5000000, massive: 5000000 },
  },
  {
    id: 'gems_150_300',
    resource: 'Gems',
    min: 150,
    max: 300,
    weight: 20,
    cap: { base: 5000000, big: 5000000, massive: 5000000 },
  },
  {
    id: 'gems_1000_3000',
    resource: 'Gems',
    min: 1000,
    max: 3000,
    weight: 10,
    cap: { base: 5000000, big: 5000000, massive: 5000000 },
  },
  {
    id: 'relic_chests_10_20',
    resource: 'Relic Chests',
    min: 10,
    max: 20,
    weight: 250,
    cap: { base: 250000, big: 250000, massive: 250000 },
  },
  {
    id: 'relic_chests_100_150',
    resource: 'Relic Chests',
    min: 100,
    max: 150,
    weight: 10,
    cap: { base: 250000, big: 250000, massive: 250000 },
  },
  {
    id: 'fuel_15_30',
    resource: 'Fuel',
    min: 15,
    max: 30,
    weight: 200,
    cap: { base: 1000000, big: 1000000, massive: 1000000 },
  },
  {
    id: 'tier_2_items_4_8',
    resource: 'Tier 2 Items',
    min: 4,
    max: 8,
    weight: 40,
    cap: null,
  },
  {
    id: 'sushi_3_5',
    resource: 'Sushi',
    min: 3,
    max: 5,
    weight: 40,
    cap: { base: 1000, big: 1000, massive: 1000 },
  },
  {
    id: 'sushi_15_30',
    resource: 'Sushi',
    min: 15,
    max: 30,
    weight: 10,
    cap: { base: 1000, big: 1000, massive: 1000 },
  },
  {
    id: 'blue_cow_4_10',
    resource: 'Blue Cow',
    min: 4,
    max: 10,
    weight: 30,
    cap: null,
  },
  {
    id: 'skill_points_1_3',
    resource: 'Skill Points',
    min: 1,
    max: 3,
    weight: 10,
    cap: null,
  },
  {
    id: 'lootbug_lantern',
    resource: 'Lootbug Lantern',
    min: 1,
    max: 1,
    weight: 5,
    cap: { base: 3, big: 6, massive: 9 },
  },
  {
    id: 'frogspawn',
    resource: 'Frogspawn',
    min: 1,
    max: 1,
    weight: 2,
    cap: { base: 3, big: 3, massive: 6 },
  },
  {
    id: 'frogurt',
    resource: 'Frogurt',
    min: 1,
    max: 1,
    weight: 1,
    cap: { base: 3, big: 3, massive: 3 },
  },
] satisfies readonly LootfrogReward[];
