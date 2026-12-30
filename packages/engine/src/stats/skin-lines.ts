import { skinData } from '@aiom/data';
import type { ExportStats } from '../profile/export';
import type { SourceLine } from './sources';

/** `21` → `21st`: how the Stats pages name a skin reward (`21st Miner Skin Reward`). */
function ordinal(n: number): string {
  const tens = n % 100;
  const suffix =
    tens >= 11 && tens <= 13
      ? 'th'
      : (['th', 'st', 'nd', 'rd'][n % 10] ?? 'th');
  return `${String(n)}${suffix}`;
}

/**
 * The Skins menu's lines: each skin reward counts once while the miner skins owned (a manual
 * stat, set as `manual` once entered) reach its count (Skins rev 32935).
 */
export function skinLines(stats: ExportStats): SourceLine[] {
  const owned = stats.miner_skins_owned;
  return skinData.skinRewards.flatMap((reward) =>
    (reward.effects ?? []).map((effect) => ({
      scope: 'store',
      menu: 'Skins',
      source: `skin_reward_${String(reward.skins)}`,
      names: [
        `${ordinal(reward.skins)} Miner Skin Reward`,
        `SkinReward${String(reward.skins)}`,
      ],
      effect,
      level: owned === undefined ? undefined : owned >= reward.skins ? 1 : 0,
      ...(owned === undefined ? {} : { manual: 'miner_skins_owned' }),
    })),
  );
}
