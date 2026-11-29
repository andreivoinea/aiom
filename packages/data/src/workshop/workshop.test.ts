import { Schema } from 'effect';
import { describe, expect, it } from 'vitest';
import { CostSpecShape } from '../schema/cost';
import { WikiSource } from '../schema/source';
import { WorkshopUpgrade } from './schema';
import { sources, workshopUpgrades } from './upgrades';

const byId = new Map<string, WorkshopUpgrade>(
  workshopUpgrades.map((u) => [u.id, u]),
);

describe('workshop data', () => {
  it('decodes with its schemas', () => {
    expect(() =>
      Schema.decodeUnknownSync(Schema.Array(WikiSource))(sources),
    ).not.toThrow();
    expect(() =>
      Schema.decodeUnknownSync(Schema.Array(WorkshopUpgrade))(workshopUpgrades),
    ).not.toThrow();
    for (const u of workshopUpgrades) {
      expect(() =>
        Schema.decodeUnknownSync(CostSpecShape)(u.cost),
      ).not.toThrow();
    }
  });

  it('has 15 + 3 + 8 + 11 upgrades with unique ids', () => {
    const perWorld = [1, 2, 3, 4].map(
      (world) => workshopUpgrades.filter((u) => u.world === world).length,
    );
    expect(perWorld).toEqual([15, 3, 8, 11]);
    expect(byId.size).toBe(37);
  });

  it('maps every workshop_array index 0–36 once, off game order where the guide says', () => {
    expect(
      workshopUpgrades.map((u) => u.jsonIndex).toSorted((a, b) => a - b),
    ).toEqual(Array.from({ length: 37 }, (_, i) => i));
    // Guides/Working With ExportStats: W3 Bomb Damage is game 18 but json 21.
    expect(workshopUpgrades[18]?.id).toBe('w3_bomb_damage');
    expect(byId.get('w3_bomb_damage')?.jsonIndex).toBe(21);
    expect(byId.get('w4_veinseeker_drone_grade_cap')?.jsonIndex).toBe(31);
  });

  it('keeps stated values (Workshop rev 31670, Workshop/Costs rev 27521)', () => {
    const damage = byId.get('w1_pickaxe_damage');
    expect(damage?.baseMaxLevel).toBe(20);
    expect(damage?.minObelisk).toBe(6);
    expect(damage?.effects).toEqual([
      {
        stat: 'Pickaxe Damage',
        operation: 'multiply',
        group: 'Workshop',
        gain: 0.03,
      },
    ]);
    expect(damage?.cost.resources.map((r) => [r.resource, r.base])).toEqual([
      ['Topaz Bar', 60],
      ['Obsidian Bar', 50],
      ['Demonite Bar', 40],
    ]);
    expect(byId.get('w1_cherry_bomb_unlocked')?.unlocks).toBe('Cherry Bomb');
    expect(byId.get('w4_wizard_loot_multi')?.cost.resources[0]?.base).toBe(
      100.25e39,
    );
  });

  it('chains the bomb unlocks in purchase order (Workshop rev 31670 footnote)', () => {
    const chain = [
      'w1_bomb_of_plenty_unlocked',
      'w1_experience_bomb_unlocked',
      'w1_infinity_bomb_unlocked',
      'w1_cherry_bomb_unlocked',
      'w1_d20_bomb_unlocked',
    ];
    expect(chain.map((id) => byId.get(id)?.requires)).toEqual([
      undefined,
      ...chain.slice(0, -1),
    ]);
    for (const u of byId.values()) {
      if (u.requires !== undefined) expect(byId.has(u.requires)).toBe(true);
    }
  });

  it('counts the World Monument gate in the Obelisk level (Obelisk rev 32644 footnotes)', () => {
    expect(byId.get('w3_bomb_damage')?.minObelisk).toBe(42);
    expect(byId.get('w3_morph_chance')?.minObelisk).toBe(42);
    expect(byId.get('w4_pickaxe_and_bomb_damage')?.minObelisk).toBe(64);
    expect(byId.get('w4_star_fruit_all_star_multi')?.minObelisk).toBe(64);
  });

  it('targets the stats the Stats pages list the upgrades under', () => {
    // Stats/Fishing rev 30616: a Drone Power Multiplier source; `+0.02x` adds to that multiplier.
    expect(byId.get('w3_fishing_drone_power')?.effects).toEqual([
      { stat: 'Drone Multiplier', operation: 'add', gain: 0.02 },
    ]);
    // Stats/Arcanist rev 30619: an Exchange Wizard Loot Multi source.
    expect(byId.get('w4_wizard_loot_multi')?.effects[0]?.stat).toBe(
      'Exchange Wizard Loot Multiplier',
    );
  });

  it('rejects an id outside the w<world>_ pattern', () => {
    const [first] = workshopUpgrades;
    expect(() =>
      Schema.decodeUnknownSync(WorkshopUpgrade)({ ...first, id: 'bomb' }),
    ).toThrow();
  });
});
