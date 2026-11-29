import { Schema } from 'effect';
import { describe, expect, it } from 'vitest';
import { CostSpecShape } from '../schema/cost';
import { WikiSource } from '../schema/source';
import { obeliskBaseArmorTable, obeliskBaseHealthTable } from './base-stats';
import { obeliskRewards, sources } from './rewards';
import { ObeliskReward, ObeliskUnlock } from './schema';
import { obeliskUnlocks } from './unlocks';

describe('obelisk data', () => {
  it('decodes with its schemas', () => {
    expect(() =>
      Schema.decodeUnknownSync(Schema.Array(WikiSource))(sources),
    ).not.toThrow();
    expect(() =>
      Schema.decodeUnknownSync(Schema.Array(ObeliskReward))(obeliskRewards),
    ).not.toThrow();
    expect(() =>
      Schema.decodeUnknownSync(Schema.Array(ObeliskUnlock))(obeliskUnlocks),
    ).not.toThrow();
    for (const spec of [obeliskBaseArmorTable, obeliskBaseHealthTable]) {
      expect(() => Schema.decodeUnknownSync(CostSpecShape)(spec)).not.toThrow();
    }
  });

  it('has one reward row per Obelisk level 1–75', () => {
    expect(obeliskRewards.map((r) => r.obelisk)).toEqual(
      Array.from({ length: 75 }, (_, i) => i + 1),
    );
  });

  it('keeps stated rewards (Obelisk rev 32644)', () => {
    expect(obeliskRewards[0]).toEqual({
      obelisk: 1,
      gems: 100,
      rewards: [
        { kind: 'item', item: 'Item Chest', amount: 5 },
        { kind: 'item', item: 'Relic Chest', amount: 5 },
      ],
    });
    // OB4: "PP Gain 1.10x" is an ungrouped ×1.1 (Module:StatSource `Nx`).
    expect(obeliskRewards[3]?.rewards[1]).toEqual({
      kind: 'stat',
      effect: { stat: 'Prestige Point Gain', operation: 'multiply', gain: 0.1 },
    });
    // OB20: "Ore Income 2x (4h)"; OB64: "10k Relic Chests"; OB75: 8.5m gems.
    expect(obeliskRewards[19]?.rewards[1]).toEqual({
      kind: 'buff',
      buff: 'Ore Income 2x',
      hours: 4,
    });
    expect(obeliskRewards[63]?.rewards[0]).toEqual({
      kind: 'item',
      item: 'Relic Chest',
      amount: 10_000,
    });
    expect(obeliskRewards[74]?.gems).toBe(8_500_000);
  });

  it('targets the stats the Stats pages list the rewards under', () => {
    // Stats/Fishing rev 30616: OB50 is a Drone Power Multiplier source; Stats/Arcanist rev
    // 30619: OB72 is a Spell Power Multi source.
    expect(obeliskRewards[49]?.rewards[1]).toEqual({
      kind: 'stat',
      effect: { stat: 'Drone Multiplier', operation: 'multiply', gain: 0.05 },
    });
    expect(obeliskRewards[71]?.rewards[1]).toEqual({
      kind: 'stat',
      effect: { stat: 'Spell Power Multi', operation: 'multiply', gain: 0.05 },
    });
  });

  it('lists unlocks by Obelisk level (Obelisk rev 32644)', () => {
    const at = (obelisk: number) =>
      obeliskUnlocks.filter((u) => u.obelisk === obelisk).map((u) => u.name);
    expect(at(19)).toContain('World 2 Monument');
    expect(at(19)).toContain('Tier 4 Artifacts');
    expect(at(74)).toEqual([]);
  });

  it('gates the footnoted unlocks behind their World Monument (Obelisk rev 32644)', () => {
    const unlocks: readonly ObeliskUnlock[] = obeliskUnlocks;
    const gated = unlocks.flatMap((u) =>
      u.monument === undefined ? [] : [[u.obelisk, u.name, u.monument.obelisk]],
    );
    expect(gated).toEqual([
      [40, 'Bomb Damage', 42],
      [40, 'Rainbow Floor Chance', 42],
      [40, 'Golden Ore Chance', 42],
      [40, 'Pickaxe & Bomb Omega Crit Chance', 42],
      [62, 'Pickaxe & Bomb Damage', 64],
      [63, 'Starfruit: All Star Multi', 64],
    ]);
  });

  it('rejects a reward with no amount', () => {
    expect(() =>
      Schema.decodeUnknownSync(ObeliskReward)({
        obelisk: 1,
        gems: 100,
        rewards: [
          { kind: 'item', item: 'Gift', amount: 0 },
          { kind: 'item', item: 'Gift', amount: 1 },
        ],
      }),
    ).toThrow();
  });
});
