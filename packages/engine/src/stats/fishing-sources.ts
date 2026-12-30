import {
  fishingEnhancements,
  fishingUpgrades,
  noticeUpgrades,
  type StatEffect,
  type WikiEffect,
} from '@aiom/data';
import type { ExportStats } from '../profile/export';
import type { SourceLine } from './sources';

const fishingLines = (
  thing: { readonly id: string; readonly names: readonly string[] },
  effects: readonly (StatEffect | WikiEffect)[],
  level: number | undefined,
): SourceLine[] =>
  effects.map((effect) => ({
    scope: 'fishing',
    menu: 'Fishing',
    source: thing.id,
    names: thing.names,
    effect,
    level,
  }));

/**
 * Fishing upgrades, enhancements and notice upgrades, by their place in `fishing_upgrades_array`,
 * `fishing_enhance_array` and `fishing_notices_array`: each lists them in the data's order
 * (`FishUpgrade<n>`, `Enhance<n>`, `NoticeReward<n>`; `WORLD_3_SPEED_NOTICE` reads the notices
 * so). A notice upgrade's section is `Upgrades_T<tier>_<Name>`, `&` spelled `And`
 * (`Fishing#Upgrades_T1_PickaxeAndBombDamage`). Its `perEffects` scale with a quantity the state
 * doesn't hold (undefined level once bought), as a tribute's do. The Fishing Rod's `levelValues`
 * set Rod Power's base, not a line: not read.
 */
export function fishingUpgradeLines(stats: ExportStats): SourceLine[] {
  return [
    ...fishingUpgrades.flatMap((u, index) =>
      fishingLines(
        { id: u.id, names: [u.sourceId, u.name] },
        u.effects,
        stats.fishing_upgrades_array?.[index],
      ),
    ),
    ...fishingEnhancements.flatMap((u, index) =>
      fishingLines(
        { id: u.id, names: [u.sourceId, u.name] },
        u.effects,
        stats.fishing_enhance_array?.[index],
      ),
    ),
    ...noticeUpgrades.flatMap((u, index) => {
      const thing = {
        id: u.id,
        names: [
          u.sourceId,
          u.name,
          `Upgrades_T${String(u.tier)}_${u.name.replaceAll('&', 'And')}`,
        ],
      };
      const level = stats.fishing_notices_array?.[index];
      return [
        ...fishingLines(thing, u.effects, level),
        ...fishingLines(thing, u.perEffects, level === 0 ? 0 : undefined),
      ];
    }),
  ];
}
