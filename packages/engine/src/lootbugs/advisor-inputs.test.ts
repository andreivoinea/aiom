import { Effect } from 'effect';
import { describe, expect, it } from 'vitest';
import { parseExport } from '../profile/export';
import ownerExport from '../profile/fixtures/owner-v2.2.52.json' with { type: 'json' };
import {
  applyImport,
  emptyProfile,
  loadProfile,
  type Profile,
  setManualStat,
} from '../profile/profile';
import { lootbugAdvice } from './advisor';
import { readLootbugAdvisorInputs } from './advisor-inputs';

const now = new Date('2026-11-30T12:00:00.000Z');
const imported = (stats: object): Profile =>
  applyImport(
    emptyProfile(now),
    Effect.runSync(parseExport(JSON.stringify({ ...ownerExport, stats }))),
    now,
  );
const read = (profile: Profile) =>
  readLootbugAdvisorInputs(loadProfile(profile));
const withStats = (changes: object) =>
  read(imported({ ...ownerExport.stats, ...changes }));

/** Stonks is skill node 30 in the export's skill tree. */
const STONKS = 30;
const { skill_tree_nodes_array: skillTree, ...withoutSkillTree } =
  ownerExport.stats;
/** The owner's export stats without `key`. */
const without = (key: string) =>
  Object.fromEntries(
    Object.entries(ownerExport.stats).filter(([k]) => k !== key),
  );

describe('readLootbugAdvisorInputs', () => {
  it("reads each input from its stat in the owner's export", () => {
    expect(skillTree[STONKS]).toBe(1);
    expect(read(imported(ownerExport.stats))).toEqual({
      inputs: {
        gemCostReduction: 3,
        speed: {
          lootbugLootMulti: 1.9166400000000001,
          freebieGems: 27,
          freebieCooldown: 414,
          jackpotChance: 14,
          refreshChance: 7,
          stonksChance: 1,
          stonksMulti: 2.4,
        },
        itemChests: { itemsPerChest: 15, itemDurationMulti: 3.25269056 },
      },
      gaps: {},
      stonks: 'unlocked',
    });
  });

  it("gives the owner's prices and gems back", () => {
    const result = read(imported(ownerExport.stats));
    if (!('inputs' in result)) throw new Error('inputs not read');
    const advice = lootbugAdvice(result.inputs);
    const prices = new Map(advice.options.map((o) => [o.id, o.price]));
    expect(prices.get('gem_2x_game_speed')).toBe(12);
    expect(prices.get('gem_2x_star_spawn_rate')).toBe(22);
    expect(prices.get('gem_fishing_ticks')).toBe(32);
    // (27 + 14% × 27 × 4 + 1% × 200 × 2.4) / (1 − 7%) = 50.45 gems a cooldown.
    expect(advice.gemsPerFreebieCooldown).toBeCloseTo(50.4516129, 6);
    // 600 s × 1.92 / 414 s = 2.78 freebies.
    expect(advice.speed?.gems).toBeCloseTo(140.141419, 5);
    // floor(3 × 1.92) = 5 chests × 15 items × 0.2% = 0.15 Blue Cows, each 600 s × 3.25 / 414 s
    // = 4.71 freebies.
    expect(advice.itemChests?.blueCows).toBeCloseTo(0.15, 9);
    expect(advice.itemChests?.gems).toBeCloseTo(35.6746707, 6);
  });

  it('leaves Stonks out, and does not read its multiplier, while the skill is locked', () => {
    const locked = skillTree.map((level, i) => (i === STONKS ? 0 : level));
    expect(
      read(
        imported({
          ...without('stonks_multi'),
          skill_tree_nodes_array: locked,
        }),
      ),
    ).toMatchObject({
      inputs: { speed: { stonksMulti: undefined } },
      stonks: 'locked',
    });
  });

  it('reads Stonks Chance with the skill, and refuses one above 100', () => {
    expect(withStats({ stonks_chance: 3 })).toMatchObject({
      inputs: { speed: { stonksChance: 3 } },
    });
    expect(withStats({ stonks_chance: 101 })).toMatchObject({
      gaps: { speed: { missing: [], invalid: ['stonks_chance'] } },
    });
  });

  it('counts Stonks as locked when the export has no skill tree', () => {
    expect(read(imported(withoutSkillTree))).toMatchObject({
      inputs: { speed: { stonksMulti: undefined } },
      stonks: 'no-skill-tree',
    });
  });

  it('lists every missing stat of an empty profile', () => {
    expect(read(emptyProfile(now))).toEqual({
      missing: [
        'lootbug_gem_cost_reduction',
        'lootbug_loot_multi',
        'chest_items_bonus',
        'item_duration_multi',
        'freebie_gems_bonus',
        'freebie_cooldown_seconds',
        'freebie_5x_chance',
        'freebie_refresh_chance',
      ],
      invalid: [],
    });
  });

  it('tells an imported value out of its range apart from a missing one', () => {
    expect(withStats({ lootbug_gem_cost_reduction: 15 })).toEqual({
      missing: [],
      invalid: ['lootbug_gem_cost_reduction'],
    });
    for (const [id, value] of [
      ['freebie_cooldown_seconds', 0],
      ['freebie_5x_chance', 101],
      ['freebie_refresh_chance', 100],
      ['lootbug_loot_multi', -1],
      ['stonks_multi', -1],
    ] as const) {
      const unusable = { missing: [], invalid: [id] };
      expect(withStats({ [id]: value })).toMatchObject({
        gaps: { speed: unusable, itemChests: unusable },
      });
    }
  });

  it('counts a hand-entered value out of its range as missing: the player can change it', () => {
    // Freebie 5x Chance has no range of its own, so a manual 101 is stored.
    const profile = Effect.runSync(
      setManualStat(
        imported(without('freebie_5x_chance')),
        'freebie_5x_chance',
        101,
        now,
      ),
    );
    expect(read(profile)).toMatchObject({
      gaps: { speed: { missing: ['freebie_5x_chance'], invalid: [] } },
    });
  });

  it('prices every buff and estimates 2x Game Speed without the Item Chests stats', () => {
    const result = read(imported(without('chest_items_bonus')));
    if (!('inputs' in result)) throw new Error('inputs not read');
    expect(result.gaps).toEqual({
      itemChests: { missing: ['chest_items_bonus'], invalid: [] },
    });
    const advice = lootbugAdvice(result.inputs);
    expect(advice.options.map((o) => o.price)).toEqual([
      12, 12, 12, 12, 12, 12, 12, 22, 22, 22, 32,
    ]);
    expect(advice.speed?.gems).toBeCloseTo(140.141419, 5);
    expect(advice.options.find((o) => o.id === 'gem_item_chest')?.gems).toEqual(
      { unestimated: 'itemChests' },
    );
  });

  it('takes a manual value over a missing export stat', () => {
    const profile = Effect.runSync(
      setManualStat(
        imported(without('chest_items_bonus')),
        'chest_items_bonus',
        18,
        now,
      ),
    );
    expect(read(profile)).toMatchObject({
      inputs: { itemChests: { itemsPerChest: 18 } },
    });
  });

  it('says which stats to check when the gems are too large to count', () => {
    const speed = [
      'lootbug_loot_multi',
      'freebie_gems_bonus',
      'freebie_cooldown_seconds',
      'stonks_multi',
    ];
    const itemChests = [
      'lootbug_loot_multi',
      'chest_items_bonus',
      'item_duration_multi',
      'freebie_gems_bonus',
      'freebie_cooldown_seconds',
      'stonks_multi',
    ];
    expect(withStats({ lootbug_loot_multi: 1e308 })).toMatchObject({
      inputs: { gemCostReduction: 3 },
      gaps: {
        speed: { tooLarge: speed },
        itemChests: { tooLarge: itemChests },
      },
    });
    // A cooldown just above 0 makes the freebies too many to count: 600 s / 1e-310 s.
    expect(withStats({ freebie_cooldown_seconds: 1e-310 })).toMatchObject({
      inputs: { gemCostReduction: 3 },
      gaps: {
        speed: { tooLarge: speed },
        itemChests: { tooLarge: itemChests },
      },
    });
    // Item Chests can be too large while 2x Game Speed still counts.
    const chestsOnly = withStats({ item_duration_multi: 1e308 });
    expect(chestsOnly).toMatchObject({
      inputs: { speed: { freebieGems: 27 } },
    });
    expect(chestsOnly).toHaveProperty('gaps', {
      itemChests: { tooLarge: itemChests },
    });
  });
});
