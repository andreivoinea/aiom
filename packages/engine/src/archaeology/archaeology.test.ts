import {
  archLevelXp,
  archUpgradeCosts,
  archUpgrades,
  idolCraftingCost,
} from '@aiom/data';
import { Schema } from 'effect';
import { describe, expect, it } from 'vitest';
import { CostSpec, costAt, costTable } from '../core/cost';
import {
  archLevelUpXp,
  ascendedCost,
  idolCost,
  lootbugArchSeconds,
} from './archaeology';

const amount = (spec: CostSpec, level: number): number | undefined =>
  costAt(spec, level)[0]?.amount;

const costOf = (upgrade: string, ascension: number): CostSpec => {
  const entry = archUpgradeCosts.find(
    (c) => c.upgrade === upgrade && c.ascension === ascension,
  );
  if (entry === undefined)
    throw new Error(`${upgrade} at ${String(ascension)}`);
  return entry.cost;
};

describe('archaeology cost data', () => {
  it('decodes every series with the engine CostSpec', () => {
    const specs = [
      ...archUpgradeCosts.map((c) => c.cost),
      idolCraftingCost,
      archLevelXp,
    ];
    for (const spec of specs) {
      expect(() => Schema.decodeUnknownSync(CostSpec)(spec)).not.toThrow();
    }
  });

  it('caps gem upgrades at 1000 gems only at ascension 0', () => {
    // Archaeology rev 32882: gem upgrades cost at most 1000 gems; Archaeology/Costs rev 30870
    // prices Max Stamina from 300 gems at ×1.05.
    const stamina = costOf('arch_upgrade_0', 0);
    expect(amount(stamina, 1)).toBe(300);
    expect(amount(stamina, 50)).toBe(1000);
    expect(amount(costOf('arch_upgrade_0', 1), 1)).toBe(7500);
  });

  it('prices the ability unlock in a new fragment per level', () => {
    // Archaeology/Costs rev 30870: 0.10 Common, 0.75 Rare, 1.5 Epic.
    expect(costAt(costOf('arch_upgrade_3', 0), 3)).toEqual([
      { resource: 'Epic Fragment', amount: 1.5 },
    ]);
    expect(amount(costOf('arch_upgrade_3', 0), 1)).toBe(0.1);
  });

  it('keeps fragment prices unrounded where the wiki misspells the option', () => {
    // Archaeology/Costs rev 30870, All Mod Multipliers at Ascension 2: 7500 × 1.2^5 at level 6.
    expect(amount(costOf('arch_upgrade_50', 2), 6)).toBeCloseTo(18662.4, 9);
  });
});

describe('ascendedCost', () => {
  // Archaeology/Costs rev 30870 lists every upgrade again under Ascension 1 and 2. Re-pricing the
  // series from the ascension it is first sold at must give those tables row for row. The
  // stored later gem tables round like Ascension 0 (D28).
  it('reproduces every later-ascension table from the first one', () => {
    for (const { id, ascension: first } of archUpgrades) {
      const base = costOf(id, first);
      for (const to of [1, 2] as const) {
        if (to <= first) continue;
        const rows = costTable(ascendedCost(base, first, to));
        const wiki = costTable(costOf(id, to));
        expect(rows.length, `${id} at ${String(to)}`).toBe(wiki.length);
        rows.forEach((row, i) => {
          const expected = wiki[i]?.costs[0]?.amount ?? NaN;
          expect(row.costs[0]?.amount, `${id} at ${String(to)}`).toBeCloseTo(
            expected,
            9,
          );
        });
      }
    }
  });

  it('applies the gem factors and lifts the gem cap', () => {
    // Archaeology rev 32882: gem upgrades ×25 at Ascension 1, ×50 at 2; fragments ×5 and ×10.
    const stamina = ascendedCost(costOf('arch_upgrade_0', 0), 0, 2);
    expect(stamina.maxCost).toBeUndefined();
    expect(amount(stamina, 1)).toBe(15000);
    expect(amount(ascendedCost(costOf('arch_upgrade_4', 0), 0, 1), 1)).toBe(
      2.5,
    );
  });

  it('refuses an earlier ascension than the upgrade exists at', () => {
    expect(() => ascendedCost(costOf('arch_upgrade_33', 1), 1, 0)).toThrow(
      RangeError,
    );
  });
});

describe('archLevelUpXp', () => {
  it('follows the article formula 10 × 1.2^(level + 1), rounded', () => {
    // Archaeology rev 32882 (formula); User:Painezor/Archaeology/data rev 29737 prices the
    // first level at 12.
    expect(archLevelUpXp(0)).toBe(12);
    expect(archLevelUpXp(1)).toBe(14);
    expect(archLevelUpXp(20)).toBe(Math.round(10 * 1.2 ** 21));
  });

  it("matches the owner's level 71: 5,024,001 XP to level 72", () => {
    // Owner in-game, 2026-11-29. Row L (round(10 × 1.2^L)) would give 4,186,667, so level 1 → 2
    // costs 14, not 12.
    expect(archLevelUpXp(71)).toBe(5_024_001);
  });
});

describe('idolCost', () => {
  it('starts at one fragment and stays at the 999 cap', () => {
    // Archaeology rev 32882: idol fragment costs cap out at 999. Archaeology/Costs rev 30870:
    // 1 × (1.1 − n/3250)^n.
    expect(idolCost(0)).toBe(1);
    expect(idolCost(1)).toBeCloseTo(1.1 - 1 / 3250, 12);
    expect(idolCost(107)).toBe(999);
    expect(idolCost(500)).toBe(999);
  });

  it('rejects a negative count', () => {
    expect(() => idolCost(-1)).toThrow(RangeError);
  });
});

describe('lootbugArchSeconds', () => {
  it('gives 600 before ascending and 2 × stage + 6 after, capped at stage 200', () => {
    // Lootbugs rev 31651: 600 seconds; from Ascension 1, 2 × Highest Stage + 6, 406 at stage 200.
    expect(lootbugArchSeconds(0, 120)).toBe(600);
    expect(lootbugArchSeconds(1, 120)).toBe(246);
    expect(lootbugArchSeconds(2, 200)).toBe(406);
    expect(lootbugArchSeconds(2, 350)).toBe(406);
  });

  it('rejects a negative or non-finite stage at any ascension', () => {
    expect(() => lootbugArchSeconds(1, -5)).toThrow(RangeError);
    expect(() => lootbugArchSeconds(0, -5)).toThrow(RangeError);
    expect(() => lootbugArchSeconds(1, Number.NaN)).toThrow(RangeError);
    expect(() => lootbugArchSeconds(1, Number.POSITIVE_INFINITY)).toThrow(
      RangeError,
    );
  });
});
