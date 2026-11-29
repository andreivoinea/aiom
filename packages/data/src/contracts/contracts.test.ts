import { Schema } from 'effect';
import { describe, expect, it } from 'vitest';
import { CostSpecShape } from '../schema/cost';
import { WikiSource } from '../schema/source';
import { ContractUpgrade } from './schema';
import { contractUpgrades, sources } from './upgrades';

const byId = new Map<string, ContractUpgrade>(
  contractUpgrades.map((u) => [u.id, u]),
);

describe('contracts data', () => {
  it('decodes with its schemas', () => {
    expect(() =>
      Schema.decodeUnknownSync(Schema.Array(WikiSource))(sources),
    ).not.toThrow();
    expect(() =>
      Schema.decodeUnknownSync(Schema.Array(ContractUpgrade))(contractUpgrades),
    ).not.toThrow();
    for (const u of contractUpgrades) {
      expect(() =>
        Schema.decodeUnknownSync(CostSpecShape)(u.cost),
      ).not.toThrow();
    }
  });

  it('has 10 + 10 + 6 + 8 upgrades with unique ids', () => {
    const perWorld = [1, 2, 3, 4].map(
      (world) => contractUpgrades.filter((u) => u.world === world).length,
    );
    expect(perWorld).toEqual([10, 10, 6, 8]);
    expect(byId.size).toBe(34);
  });

  it('keeps stated values (Contracts rev 30728)', () => {
    const perContract = byId.get('w1_pickaxe_damage_per_contract_complete');
    expect(perContract?.per).toBe('Contract Complete');
    expect(perContract?.cost.scaling).toEqual({
      type: 'linear',
      scaling: 490,
      scalingOverrides: [
        { level: 3, scaling: 1500 },
        { level: 5, scaling: 3500 },
        { level: 8, scaling: 3000 },
      ],
    });
    // "1.08x" is an ungrouped multiplier on both damages.
    expect(byId.get('w3_pickaxe_and_bomb_damage')?.effects).toEqual([
      { stat: 'Pickaxe Damage', operation: 'multiply', gain: 0.08 },
      { stat: 'Bomb Damage', operation: 'multiply', gain: 0.08 },
    ]);
    expect(byId.get('w3_golden_ore_chance')?.baseMaxLevel).toBe(15);
    expect(byId.get('w4_all_portal_multi')?.minObelisk).toBe(73);
    expect(byId.get('w1_exp_gain')?.minObelisk).toBeUndefined();
  });

  it('counts the World Monument gate in the Obelisk level (Obelisk rev 32644 Unlocks)', () => {
    expect(byId.get('w3_golden_ore_chance')?.minObelisk).toBe(42);
    expect(byId.get('w4_rainbow_vein_multiplier')?.minObelisk).toBe(64);
  });

  it('fits the example export in page order (Guides/Working With ExportStats/example.json rev 26131)', () => {
    // v2.2.20 `contracts_array`: every level is within the cap at its page index, and the cap-24
    // W2 upgrades (11, 17, 19) and the cap-17 W1 ones (6, 8) sit at their caps.
    const exported = [
      15, 19, 7, 19, 19, 19, 17, 12, 17, 9, 9, 24, 19, 1, 13, 19, 19, 24, 12,
      24, 22, 17, 24, 19, 19, 19, 1, 4, 19, 19, 3, 19, 15, 0,
    ];
    expect(contractUpgrades.map((u) => u.jsonIndex)).toEqual(
      Array.from({ length: 34 }, (_, i) => i),
    );
    for (const u of contractUpgrades) {
      expect(exported[u.jsonIndex]).toBeLessThanOrEqual(u.cost.maxLevel);
    }
    for (const index of [6, 8, 11, 17, 19]) {
      expect(exported[index]).toBe(contractUpgrades[index]?.cost.maxLevel);
    }
  });

  it('applies All Radiant Multis to both radiant multipliers', () => {
    expect(
      byId.get('w4_all_radiant_multis')?.effects.map((e) => e.stat),
    ).toEqual(['Star Radiant Multiplier', 'Super Star Radiant Multiplier']);
  });

  it('rejects an upgrade without effects', () => {
    const [first] = contractUpgrades;
    expect(() =>
      Schema.decodeUnknownSync(ContractUpgrade)({ ...first, effects: [] }),
    ).toThrow();
  });
});
