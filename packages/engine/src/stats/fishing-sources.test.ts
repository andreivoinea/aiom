import { Effect, Schema } from 'effect';
import { describe, expect, it } from 'vitest';
import { resolveStat } from '../core/stat-key';
import { ExportStats, parseExport } from '../profile/export';
import ownerExport from '../profile/fixtures/owner-v2.2.52.json' with { type: 'json' };
import { explainStat } from './explain';
import { fishingUpgradeLines } from './fishing-sources';
import { sourceLines } from './sources';
import { lineValue } from './stat-value';

const owner = Effect.runSync(parseExport(JSON.stringify(ownerExport))).stats;
const without = (key: string): ExportStats =>
  Schema.decodeUnknownSync(ExportStats)(
    Object.fromEntries(Object.entries(owner).filter(([k]) => k !== key)),
  );
const fishing = (key: string, stats = owner) =>
  explainStat(key, stats).menus.find((m) => m.menu === 'Fishing');
const level = (source: string) =>
  fishingUpgradeLines(owner).find((line) => line.source === source)?.level;

describe('fishingUpgradeLines', () => {
  it('reads upgrades and enhancements in the export order: Drone Capacity', () => {
    // Fishing rev 32306: FishUpgrade1 and Enhance1 give +1 per level; Skill-Tree rev 32714:
    // Fishing with Friends +5 per level (3). 15 + 16 + 2 = the exported 33.
    expect([level('fish_upgrade_1'), level('enhance_1')]).toEqual([16, 2]);
    const capacity = sourceLines(owner).reduce((sum, line) => {
      const stat = resolveStat(line.effect.stat, line.scope);
      if (stat?.key !== 'fishing_drone_capacity' || line.level === undefined) {
        return sum;
      }
      const value = lineValue(line.effect, line.level, stat.format, undefined);
      return value !== undefined &&
        typeof value !== 'string' &&
        'amount' in value
        ? sum + value.amount
        : sum;
    }, 0);
    expect(capacity).toBe(owner.fishing_drone_capacity);
  });

  it('names a notice upgrade by its section: Golden Floor Multiplier', () => {
    // Stats/Ores lists Fishing#Upgrades_T1_GoldenFloorMultiplier; Fishing rev 32306:
    // NoticeReward0 gives 1.02x per level, the owner's at 4.
    expect(level('notice_reward_0')).toBe(4);
    expect(fishing('golden_floor_multi')?.part?.value).toBeCloseTo(1.08, 12);
  });

  it('leaves the menu unknown when the export lacks the array', () => {
    const node = fishing(
      'golden_floor_multi',
      without('fishing_notices_array'),
    );
    expect(node?.part).toBeUndefined();
    expect(node?.unknown).toContain(
      "notice_reward_0: the player's state has no level for it",
    );
  });
});
