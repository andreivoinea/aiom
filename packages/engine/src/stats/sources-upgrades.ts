import { obeliskRewards, worldUpgrades } from '@aiom/data';
import { resolveStat } from '../core/stat-key';
import type { ExportStats } from '../profile/export';
import type { SourceLine } from './sources';

/**
 * World upgrades, by place: `regular_upgrades_array` lists them in the data's order (Upgrade
 * Pickaxe, then the World 1-4 tabs; `voidPortalChance` and the owner's export prove it, each
 * level within its upgrade's cap). The wiki names one by its anchor (`Upgrades_W1_PickaxeRadius`)
 * or its bar (`Slipperite Bar Upgrade`). A line whose label counts per something (`Pickaxe Damage
 * Per Card Owned`) has no level once bought: the state doesn't hold the count.
 */
export function upgradeLines(stats: ExportStats): SourceLine[] {
  return worldUpgrades.flatMap((u, index) => {
    const bar = u.costResources?.find((resource) => resource !== 'Gold Coin');
    const names = [u.anchor, ...(bar === undefined ? [] : [`${bar} Upgrade`])];
    const level = stats.regular_upgrades_array?.[index];
    return (u.effects ?? []).map((effect) => ({
      scope: 'upgrades' as const,
      menu: 'Upgrades',
      source: u.id,
      names,
      effect,
      level:
        resolveStat(effect.stat, 'upgrades')?.per !== undefined && level !== 0
          ? undefined
          : level,
    }));
  });
}

const ordinal = (n: number) => {
  const tens = n % 100;
  const suffix =
    tens >= 11 && tens <= 13
      ? 'th'
      : (['th', 'st', 'nd', 'rd'][n % 10] ?? 'th');
  return `${String(n)}${suffix}`;
};

/** Rewards a listing files under another menu: Stats/Drones rev 31215 lists the 29th under Skins. */
const rewardMenus: Readonly<Record<number, string>> = { 29: 'Skins' };

/**
 * Obelisk rewards' stat bonuses: each counts once from its Obelisk level on (Obelisk "Obelisk
 * Rewards"). The wiki names one by its anchor (`OBReward35`) or as `35th Obelisk Reward`, under
 * the Obelisk menu except where `rewardMenus` says.
 */
export function obeliskLines(stats: ExportStats): SourceLine[] {
  const reached = stats.obelisk_level;
  return obeliskRewards.flatMap(({ obelisk, rewards }) =>
    rewards.flatMap((slot) =>
      slot.kind === 'stat'
        ? [
            {
              scope: 'obelisk' as const,
              menu: rewardMenus[obelisk] ?? 'Obelisk',
              source: `obelisk_reward_${String(obelisk)}`,
              names: [
                `OBReward${String(obelisk)}`,
                `${ordinal(obelisk)} Obelisk Reward`,
              ],
              effect: slot.effect,
              level:
                reached === undefined ? undefined : reached >= obelisk ? 1 : 0,
            },
          ]
        : [],
    ),
  );
}
