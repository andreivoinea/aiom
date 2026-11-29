import { Schema } from 'effect';
import { describe, expect, it } from 'vitest';
import { WikiSource } from '../schema/source';
import { monuments, veinSpawnResearch, veinUnlockResearch } from './research';
import { Monument, Statue, StatueCost, VeinResearch } from './schema';
import { sources, statueCosts, statues } from './statues';

const costRows: readonly StatueCost[] = statueCosts;
const total = (world: number, state: string, resource: string) =>
  costRows
    .filter((c) => c.world === world && c.state === state)
    .flatMap((c) => c.costs)
    .filter((c) => c.resource === resource)
    .reduce((sum, c) => sum + c.amount, 0);

describe('construct data', () => {
  it('decodes with its schemas', () => {
    expect(() =>
      Schema.decodeUnknownSync(Schema.Array(WikiSource))(sources),
    ).not.toThrow();
    expect(() =>
      Schema.decodeUnknownSync(Schema.Array(Statue))(statues),
    ).not.toThrow();
    expect(() =>
      Schema.decodeUnknownSync(Schema.Array(StatueCost))(statueCosts),
    ).not.toThrow();
    for (const research of [veinUnlockResearch, veinSpawnResearch]) {
      expect(() =>
        Schema.decodeUnknownSync(Schema.Array(VeinResearch))(research),
      ).not.toThrow();
    }
    expect(() =>
      Schema.decodeUnknownSync(Schema.Array(Monument))(monuments),
    ).not.toThrow();
  });

  it('has 27 statues with unique export keys; World 4 cannot be platinized', () => {
    expect(statues.map((s) => s.number)).toEqual(
      Array.from({ length: 27 }, (_, i) => i + 1),
    );
    expect(new Set(statues.map((s) => s.exportKey)).size).toBe(27);
    expect(
      statues.filter((s) => 'platinized' in s.bonuses).map((s) => s.world),
    ).toEqual(Array<number>(9).fill(1).concat(Array<number>(9).fill(3)));
  });

  it('keeps stated bonuses (Construct rev 32710)', () => {
    const rhythm = statues[0];
    expect(rhythm?.exportKey).toBe('statue_0_set1');
    expect(rhythm?.designer).toBe('Xanz');
    // "Pickaxe Damage 3x" is an ungrouped ×3.
    expect(rhythm?.bonuses.normal[0]).toEqual({
      effect: { stat: 'Pickaxe Damage', operation: 'multiply', gain: 2 },
    });
    // Comfort "All Damage +50% Per W4 Statue": its own factor on both damages (Stats/Bombs
    // rev 30608 `×`; User:Painezor/sandbox rev 24515 for Pickaxe Damage).
    expect(statues[18]?.bonuses.normal.slice(0, 2)).toEqual([
      {
        effect: { stat: 'Pickaxe Damage', operation: 'multiply', gain: 0.5 },
        per: 'W4 Statue',
      },
      {
        effect: { stat: 'Bomb Damage', operation: 'multiply', gain: 0.5 },
        per: 'W4 Statue',
      },
    ]);
  });

  it('applies All Radiant Multis to both radiant multipliers (Stats/Stars rev 30612)', () => {
    const timekeeping = statues.find((s) => s.name === 'Statue of Timekeeping');
    const radiant = (timekeeping?.bonuses.gilded ?? []).flatMap((b) =>
      'effect' in b && b.effect.stat.endsWith('Radiant Multiplier')
        ? [b.effect]
        : [],
    );
    expect(radiant.map((e) => [e.stat, e.gain])).toEqual([
      ['Star Radiant Multiplier', 0.3],
      ['Super Star Radiant Multiplier', 0.3],
    ]);
  });

  it('keeps "1/35k" chances exact, in percentage points', () => {
    const soprano = statues.find((s) => s.name === 'Statue of Soprano');
    const gifts = soprano?.bonuses.gilded.find(
      (b) => 'effect' in b && b.effect.stat === '100x Freebie Gifts Chance',
    );
    expect(gifts && 'effect' in gifts && gifts.effect.gain).toBe(100 / 35_000);
  });

  it('has 9 cost rows per world and state (World 4: normal, gilded)', () => {
    expect(statueCosts).toHaveLength(72);
    expect(statueCosts[0]?.costs).toEqual([
      { resource: 'Stone Vein', amount: 500 },
      { resource: 'Runite Bar', amount: 10_000_000 },
      { resource: 'Gems', amount: 300 },
    ]);
  });

  it('sums to the platinize checklist (Guides/Platinize Statues rev 32984)', () => {
    expect(total(1, 'platinized', 'Tin Bar')).toBeCloseTo(10.018e15, -9);
    expect(total(1, 'platinized', 'Valley Vein')).toBe(850_000);
  });

  it('sums to the World 3 gilded checklist (World 3 gilded statue cost rev 29874)', () => {
    const checklist: Record<string, number> = {
      'Volcano Vein': 2.05e9,
      'Warfront Vein': 6.5e9,
      'Infernite Bar': 8.75e18,
      'Tricerastone Bar': 50.8e18,
      'Duelysium Bar': 825.5e15,
      'Phalanxite Bar': 645.9e18,
      'Dynamite Bar': 3.65e21,
      'MVPD-1988 Bar': 9.99e21,
    };
    for (const [resource, amount] of Object.entries(checklist)) {
      expect(total(3, 'gilded', resource) / amount).toBeCloseTo(1, 3);
    }
  });

  it('lists 21 veins per research tab, Stone Vein unlock costs from the data page', () => {
    expect(veinUnlockResearch.map((r) => r.vein)).toEqual(
      veinSpawnResearch.map((r) => r.vein),
    );
    expect(veinUnlockResearch).toHaveLength(21);
    // Construct marks its 75k / 75k outdated; User:Painezor/Veins/data rev 29614 wins (D27).
    expect(veinUnlockResearch[0]?.costs).toEqual([
      { resource: 'Adamant Bar', amount: 7_500_000 },
      { resource: 'Runite Bar', amount: 7_500_000 },
    ]);
    expect(monuments[2]?.costs[0]).toEqual({ resource: 'Gems', amount: 1e6 });
  });

  it('names every research row by its vein id from the floors package', () => {
    // The 21 `veins` ids of packages/data/src/floors/zones.ts (#17), in zone order.
    const veinIds = [
      'stone_vein',
      'magma_vein',
      'virtual_vein',
      'space_vein',
      'cloud_vein',
      'atomic_vein',
      'deepsea_vein',
      'beach_vein',
      'valley_vein',
      'jungle_vein',
      'volcano_vein',
      'jurassic_vein',
      'roman_vein',
      'industrial_vein',
      'warfront_vein',
      'neon_vein',
      'wonderland_vein',
      'pirate_vein',
      'arabian_vein',
      'enchanted_vein',
      'candyland_vein',
    ];
    expect(veinUnlockResearch.map((r) => r.vein)).toEqual(veinIds);
    expect(veinSpawnResearch.map((r) => r.vein)).toEqual(veinIds);
  });

  it('keys all 42 vein research rows by their Bucket:Costs source_id', () => {
    // User:Painezor/Veins/data rev 29614: `<Vein>Research` unlocks, `<Vein>2x` spawn rates.
    const key = (vein: string) =>
      vein
        .split('_')
        .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
        .join('');
    expect(veinUnlockResearch.map((r) => r.sourceId)).toEqual(
      veinUnlockResearch.map((r) => `${key(r.vein)}Research`),
    );
    expect(veinSpawnResearch.map((r) => r.sourceId)).toEqual(
      veinSpawnResearch.map((r) => `${key(r.vein)}2x`),
    );
    expect(veinUnlockResearch[0]?.sourceId).toBe('StoneVeinResearch');
    expect(veinSpawnResearch[0]?.sourceId).toBe('StoneVein2x');
  });

  it('takes every World 1 vein unlock row from the data page (D27)', () => {
    // Construct's outdated table has Magma 425 + 925k / 925k; User:Painezor/Veins/data rev 29614.
    expect(veinUnlockResearch[1]?.costs).toEqual([
      { resource: 'Stone Vein', amount: 1000 },
      { resource: 'Obsidian Bar', amount: 11_250_000 },
      { resource: 'Demonite Bar', amount: 11_250_000 },
    ]);
    expect(veinUnlockResearch[5]?.costs).toEqual([
      { resource: 'Cloud Vein', amount: 5060 },
      { resource: 'Radion-73 Bar', amount: 56_650_000 },
      { resource: 'Cranium Bar', amount: 56_650_000 },
    ]);
  });
});
