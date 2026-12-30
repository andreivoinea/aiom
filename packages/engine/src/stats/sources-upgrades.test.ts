import { worldUpgrades } from '@aiom/data';
import { Effect, Schema } from 'effect';
import { describe, expect, it } from 'vitest';
import { ExportStats, parseExport } from '../profile/export';
import ownerExport from '../profile/fixtures/owner-v2.2.52.json' with { type: 'json' };
import { explainStat } from './explain';
import { collectStat, listedKeys } from './stat-value';
import { obeliskLines, upgradeLines } from './sources-upgrades';

const owner = Effect.runSync(parseExport(JSON.stringify(ownerExport))).stats;
const without = (key: keyof ExportStats): ExportStats =>
  Schema.decodeUnknownSync(ExportStats)(
    Object.fromEntries(Object.entries(owner).filter(([k]) => k !== key)),
  );
const menu = (key: string, name: string, stats: ExportStats) =>
  explainStat(key, stats).menus.find((m) => m.menu === name);

describe('upgradeLines', () => {
  it('reads each upgrade at its place, within its cap', () => {
    // Upgrades rev 30772 caps: the 11- and 3-level upgrades sit between 16-level ones, so a shifted
    // read puts 16 where 11 or 3 belongs. The owner holds all five at their caps. A bought
    // per-count upgrade has no level (below), so only those with one are checked.
    const level = new Map(
      upgradeLines(owner).map((line) => [line.source, line.level]),
    );
    const checked = worldUpgrades.filter((u) => level.get(u.id) !== undefined);
    expect(checked).toHaveLength(88);
    for (const u of checked) {
      expect(level.get(u.id)).toBeLessThanOrEqual(u.maxLevel);
    }
    expect(
      [
        'w1_pickaxe_crit_damage_1',
        'w1_pickaxe_crit_damage_2',
        'w1_increase_upgrade_caps',
        'w1_pickaxe_super_crit_damage',
        'w2_increase_upgrade_caps',
      ].map((id) => level.get(id)),
    ).toEqual([11, 11, 3, 11, 3]);
  });

  it('verifies Double Craft Chance 78 = 5 + 9 + 32 + 32 with the Upgrades menu read', () => {
    // Upgrades rev 30772: World 1 Double Craft Chance +2% per level, 16 in the fixture.
    const node = explainStat('double_craft_chance', owner);
    expect(node.check).toEqual({ status: 'verified' });
    expect(menu('double_craft_chance', 'Upgrades', owner)?.part?.value).toBe(
      32,
    );
  });

  it('verifies Pickaxe Super Crit Damage 5.46 = 2 × 1.3 × 2.1 with its inferred base (D75)', () => {
    // Upgrades rev 30772: +10% per level, 11 in the fixture. Challenges rev 32089: ×1.1 per level,
    // 3. The ×2 base is no Stats/Pickaxe rev 29802 base; example.json rev 26131 and the owner's
    // export prove it (`inferredBases`).
    const node = explainStat('pickaxe_super_crit_damage', owner);
    expect(node.base).toBe(2);
    expect(node.check).toEqual({ status: 'verified' });
  });

  it('has no level for a bought upgrade that counts per something the state lacks', () => {
    // Upgrades rev 30772: Pickaxe Damage Per Card Owned, Statue Owned and Poly Card; the owner
    // has all four bought. At 0 they count nothing, count or not.
    const per = [
      'w1_pickaxe_damage_per_card_owned',
      'w2_pickaxe_damage_per_statue_owned_1',
      'w2_pickaxe_damage_per_statue_owned_2',
      'w2_pickaxe_damage_per_poly_card',
    ];
    const levels = (stats: ExportStats) => {
      const level = new Map(
        upgradeLines(stats).map((line) => [line.source, line.level]),
      );
      return per.map((id) => level.get(id));
    };
    expect(levels(owner)).toEqual([undefined, undefined, undefined, undefined]);
    const none = (owner.regular_upgrades_array ?? []).map(() => 0);
    expect(levels({ ...owner, regular_upgrades_array: none })).toEqual([
      0, 0, 0, 0,
    ]);
  });

  it('leaves the Upgrades menu unknown, not the stat broken, without the array', () => {
    const stats = without('regular_upgrades_array');
    expect(menu('double_craft_chance', 'Upgrades', stats)?.unknown).toEqual([
      "w1_double_craft_chance: the player's state has no level for it",
    ]);
    expect(explainStat('double_craft_chance', stats).check).toEqual({
      status: 'partial',
      residual: { amount: 32 },
    });
  });
});

describe('obeliskLines', () => {
  it('counts a reward from its Obelisk level on: the 26th gives Lootbug Loot ×1.1', () => {
    // Obelisk rev 32644: the 26th Obelisk reward is Lootbug Loot Multiplier ×1.1; the owner is at
    // Obelisk 50.
    expect(menu('lootbug_loot_multi', 'Obelisk', owner)?.part?.value).toBe(1.1);
    const at = (obelisk_level: number) =>
      obeliskLines({ ...owner, obelisk_level }).find(
        (line) => line.source === 'obelisk_reward_26',
      )?.level;
    expect([at(25), at(26)]).toEqual([0, 1]);
  });

  it('files each reward under the menu its listing lists it in', () => {
    // At Obelisk 75 every reward counts. Stats/Drones rev 31215 lists the 29th (Coal Drone Exp
    // ×1.15, Obelisk rev 32644) under Skins, not Obelisk.
    const top = { ...owner, obelisk_level: 75 };
    const misfiled = listedKeys().flatMap((key) =>
      (collectStat(key, top)?.reasons ?? [])
        .map((reason) => reason.text)
        .filter((text) => /^obelisk_reward_\d+: the listing has no/.test(text)),
    );
    expect(misfiled).toEqual([]);
    expect(
      menu('coal_drone_exp_multi', 'Skins', top)?.sources.map((s) => s.id),
    ).toContain('obelisk_reward_29');
  });

  it('leaves the Obelisk menu unknown without obelisk_level', () => {
    expect(
      menu('lootbug_loot_multi', 'Obelisk', without('obelisk_level'))?.unknown,
    ).toEqual(["obelisk_reward_26: the player's state has no level for it"]);
  });
});
