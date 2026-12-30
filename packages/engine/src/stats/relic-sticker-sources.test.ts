import { Effect, Schema } from 'effect';
import { describe, expect, it } from 'vitest';
import { ExportStats, parseExport } from '../profile/export';
import ownerExport from '../profile/fixtures/owner-v2.2.52.json' with { type: 'json' };
import { explainStat, explainStats, openMenus } from './explain';

const owner = Effect.runSync(parseExport(JSON.stringify(ownerExport))).stats;
const withStats = (changes: Record<string, unknown>): ExportStats =>
  Schema.decodeUnknownSync(ExportStats)({ ...owner, ...changes });
const without = (...keys: string[]): ExportStats =>
  Schema.decodeUnknownSync(ExportStats)(
    Object.fromEntries(
      Object.entries(owner).filter(([key]) => !keys.includes(key)),
    ),
  );
const menu = (key: string, name: string, stats = owner) =>
  explainStat(key, stats).menus.find((m) => m.menu === name);

// Relic effects and caps: Chests rev 32677. relics_array indices: Guides/Working With ExportStats
// rev 32685.
describe('relic sources', () => {
  it('verifies Bomb Crit Chance at 105: 100 relics at index 1 add 100, Skill-Tree 5', () => {
    const node = explainStat('bomb_crit_chance', owner);
    expect(menu('bomb_crit_chance', 'Relics')?.part?.value).toBe(100);
    expect(node.known).toBe(105);
    expect(node.check).toEqual({ status: 'verified' });
  });

  it('verifies relics at indices 3, 8 and 12 against the export', () => {
    // Multi Chest Chance 50 × 2 = 100; 5x and 20x Craft Chance 100 × 1 each.
    for (const key of [
      'chest_double_chance',
      'craft_5x_chance',
      'craft_20x_chance',
    ]) {
      const node = explainStat(key, owner);
      expect([key, node.check, node.known]).toEqual([
        key,
        { status: 'verified' },
        100,
      ]);
    }
  });

  it('matches a listing line that names the relic by tier: Rare Drone Fuel Duration Relic', () => {
    // 1,856 relics at index 19, +0.01% each: 1.1856.
    const relics = menu('coal_fuel_duration_multi', 'Relics');
    expect(relics?.unknown).toBeUndefined();
    expect(relics?.part?.value).toBeCloseTo(1.1856, 12);
  });

  it('leaves a relic the index source does not list without a level', () => {
    expect(menu('rainbow_void_portal_chance', 'Relics')?.unknown).toEqual([
      "divine_relic_rainbow_portal_chance: the player's state has no level for it",
    ]);
  });
});

// Stickers rev 31650: +0.5% each, at most 75%.
describe('sticker sources', () => {
  it('counts 6 Gem stickers as 3 %, and no more than 75 % at 200', () => {
    expect(explainStat('gift_10x_gem_chance', owner)).toMatchObject({
      known: 3,
      check: { status: 'derived' },
    });
    const many = withStats({
      stickers_array: [200, ...(owner.stickers_array ?? []).slice(1)],
    });
    expect(explainStat('gift_10x_gem_chance', many).known).toBe(75);
  });
});

describe('missing arrays', () => {
  it('leave the Relics and Stickers menus unknown, without throwing', () => {
    const open = openMenus(
      explainStats(without('relics_array', 'stickers_array')),
    );
    expect(open.find((m) => m.menu === 'Relics')?.keys).toContain(
      'bomb_crit_chance',
    );
    expect(open.find((m) => m.menu === 'Stickers')?.keys).toContain(
      'gift_10x_gem_chance',
    );
  });
});
