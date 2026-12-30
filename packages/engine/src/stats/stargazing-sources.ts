import {
  blackHoleBonuses,
  type StargazingUpgrade,
  stargazingUpgrades,
  superStarUpgrades,
} from '@aiom/data';
import type { ExportStats } from '../profile/export';
import type { SourceLine } from './sources';

/** Each of `upgrades`' lines at the level `levels` holds at the upgrade's place in the data. */
const upgradeLines = (
  upgrades: readonly StargazingUpgrade[],
  levels: readonly number[] | undefined,
  names: (upgrade: StargazingUpgrade) => readonly string[],
): SourceLine[] =>
  upgrades.flatMap((upgrade, index) =>
    upgrade.effects.map((effect) => ({
      scope: 'stargazing',
      menu: 'Stargazing',
      source: upgrade.id,
      names: names(upgrade),
      effect,
      level: levels?.[index],
    })),
  );

/** `1st`, `2nd`, `3rd`, `4th` … `11th`, `12th`, `13th` … `21st`. */
const ordinal = (n: number) => {
  const teen = n % 100 >= 11 && n % 100 <= 13;
  const suffix = teen ? 'th' : (['th', 'st', 'nd', 'rd'][n % 10] ?? 'th');
  return `${String(n)}${suffix}`;
};

/**
 * Stargazing and Super Star upgrades, by their place in `stars_regular_upgrades_array` and
 * `stars_super_star_upgrades_array`: both list the upgrades in the data's order
 * (`StargazingUpgrade<n>`, `SuperStarUpgrade<n>`). A Super Star upgrade's section is
 * `<Name>_SSUpgrade` (`Stargazing#RainbowVeinChance_SSUpgrade`). A Black Hole bonus counts once
 * when `black_hole_level` reaches its level; the wiki lists it as `BH<level>`,
 * `Black Hole <level>` or `<ordinal> Black Hole Bonus` (`24th Black Hole Bonus`).
 */
export function stargazingLines(stats: ExportStats): SourceLine[] {
  const holes = stats.black_hole_level;
  return [
    ...upgradeLines(
      stargazingUpgrades,
      stats.stars_regular_upgrades_array,
      (u) => [u.sourceId, u.name],
    ),
    ...upgradeLines(
      superStarUpgrades,
      stats.stars_super_star_upgrades_array,
      (u) => [u.sourceId, u.name, `${u.name}_SSUpgrade`],
    ),
    ...blackHoleBonuses.flatMap((bonus) =>
      bonus.effects.map((effect): SourceLine => ({
        scope: 'stargazing',
        menu: 'Stargazing',
        source: bonus.id,
        names: [
          bonus.sourceId,
          `BH${String(bonus.level)}`,
          `Black Hole ${String(bonus.level)}`,
          `${ordinal(bonus.level)} Black Hole Bonus`,
        ],
        effect,
        level: holes === undefined ? undefined : holes >= bonus.level ? 1 : 0,
      })),
    ),
  ];
}
