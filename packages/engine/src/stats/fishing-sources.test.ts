import {
  fishingEnhancements,
  fishingUpgrades,
  noticeUpgrades,
} from '@aiom/data';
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

  it('reads each upgrade at its own place in the arrays', () => {
    // Synthetic levels 1, 2, 3 …: `<id>_<n>` (FishUpgrade<n>, Enhance<n>, NoticeReward<n>) must
    // read n + 1, so a shifted or a fixed index fails.
    const distinct = (length: number) =>
      Array.from({ length }, (_, index) => index + 1);
    const stats = Schema.decodeUnknownSync(ExportStats)({
      ...owner,
      fishing_upgrades_array: distinct(18),
      fishing_enhance_array: distinct(15),
      fishing_notices_array: distinct(23),
    });
    // A notice's per-quantity lines have no level once bought, on purpose; every other line
    // reads its own slot, the last ones included.
    const perQuantity = new Set<object>(
      noticeUpgrades.flatMap((u): readonly object[] => u.perEffects),
    );
    const lines = fishingUpgradeLines(stats);
    for (const { source, effect, level } of lines) {
      expect([source, effect.stat, level]).toEqual([
        source,
        effect.stat,
        perQuantity.has(effect)
          ? undefined
          : Number(source.slice(source.lastIndexOf('_') + 1)) + 1,
      ]);
    }
    const withLines = [
      ...fishingUpgrades,
      ...fishingEnhancements,
      ...noticeUpgrades,
    ].filter(
      (u) =>
        u.effects.length > 0 || ('perEffects' in u && u.perEffects.length > 0),
    );
    // Every effect of every upgrade is a line, once: a dropped effect of a multi-effect upgrade
    // fails too.
    const expected = withLines.flatMap((u) =>
      [...u.effects, ...('perEffects' in u ? u.perEffects : [])].map(
        (effect) => [u.id, effect],
      ),
    );
    const read = lines.map((line) => [line.source, line.effect]);
    expect(read).toHaveLength(expected.length);
    expect(read).toEqual(expect.arrayContaining(expected));
  });

  it("counts a notice upgrade's per-quantity lines only at level 0", () => {
    // Fishing rev 32306: NoticeReward19 (Midas Drone Enhancement) gives Midas Drone Grade Cap
    // +25 per level and All Star Multiplier +0.5% per Midas Drone Grade, a quantity the state
    // doesn't hold. The owner's is at 0.
    const levels = (stats: ExportStats) =>
      fishingUpgradeLines(stats)
        .filter((line) => line.source === 'notice_reward_19')
        .map((line) => [line.effect.stat, line.level]);
    expect(levels(owner)).toEqual([
      ['Midas Drone Grade Cap', 0],
      ['All Star Multiplier', 0],
    ]);
    const notices = [...(owner.fishing_notices_array ?? [])];
    notices[19] = 2;
    expect(
      levels(
        Schema.decodeUnknownSync(ExportStats)({
          ...owner,
          fishing_notices_array: notices,
        }),
      ),
    ).toEqual([
      ['Midas Drone Grade Cap', 2],
      ['All Star Multiplier', undefined],
    ]);
  });
});
