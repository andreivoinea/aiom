import { Schema } from 'effect';
import { describe, expect, it } from 'vitest';
import { WikiSource } from '../schema/source';
import { artifacts, sources } from './artifacts';
import { autoPrestigeIntervals } from './auto-prestige';
import { Artifact } from './schema';

describe('prestige data', () => {
  it('decodes with its schemas', () => {
    expect(() =>
      Schema.decodeUnknownSync(Schema.Array(WikiSource))(sources),
    ).not.toThrow();
    expect(() =>
      Schema.decodeUnknownSync(Schema.Array(Artifact))(artifacts),
    ).not.toThrow();
  });

  it('has 10 Tier 1 artifacts and 5 in each other tier, with unique ids', () => {
    const perTier = [1, 2, 3, 4].map(
      (tier) => artifacts.filter((a) => a.tier === tier).length,
    );
    expect(perTier).toEqual([10, 5, 5, 5]);
    expect(new Set(artifacts.map((a) => a.id)).size).toBe(artifacts.length);
  });

  it('prices every level up to the cap the wiki renders (Prestige rev 29989)', () => {
    // GetArtifactCap adds 7; GetTier4ArtifactCap adds 20 more.
    for (const a of artifacts) {
      expect(a.cost.maxLevel).toBe(a.baseMaxLevel + (a.tier === 4 ? 27 : 7));
    }
  });

  it('keeps stated bonuses (Prestige rev 29989)', () => {
    const byId = new Map<string, Artifact>(artifacts.map((a) => [a.id, a]));
    // "+10%" on a non-percent stat groups by menu; "+12%" on Pickaxe Radius, which Stats/Pickaxe
    // rev 29802 marks ×, is its own multiplier.
    expect(byId.get('t1_pickaxe_damage')?.effects).toEqual([
      {
        stat: 'Pickaxe Damage',
        operation: 'multiply',
        group: 'Prestige',
        gain: 0.1,
      },
    ]);
    expect(byId.get('t1_pickaxe_radius')?.effects).toEqual([
      { stat: 'Pickaxe Radius', operation: 'multiply', gain: 0.12 },
    ]);
    expect(byId.get('t4_bar_output_multiplier')?.effects[0]?.gain).toBe(0.004);
    expect(byId.get('t4_bomb_damage_per_statue_owned')?.per).toBe(
      'Statue Owned',
    );
    expect(byId.get('t3_pickaxe_damage')?.cost.resources[0]?.base).toBe(10_000);
  });

  it('counts the armor reduction up, as the export does', () => {
    // Prestige rev 29989 "-2%" armor; the example export (rev 26131) reports the reduction
    // positive (`obelisk_armor_reduction: 0.12`).
    const byId = new Map<string, Artifact>(artifacts.map((a) => [a.id, a]));
    expect(byId.get('t3_obelisk_armor_reduction')?.effects).toEqual([
      { stat: 'Obelisk Armor Reduction', operation: 'add', gain: 2 },
    ]);
  });

  it('lists the Auto-Prestige intervals (Prestige rev 29989)', () => {
    expect(autoPrestigeIntervals).toHaveLength(19);
    expect(autoPrestigeIntervals[0]).toBe(10);
    expect(autoPrestigeIntervals.at(-1)).toBe(600);
  });

  it('rejects an id outside the t<tier>_ pattern', () => {
    const [first] = artifacts;
    expect(() =>
      Schema.decodeUnknownSync(Artifact)({ ...first, id: 'PickaxeDamage' }),
    ).toThrow();
  });
});
