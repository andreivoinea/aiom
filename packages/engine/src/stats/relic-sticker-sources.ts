import { relicData, stickerData } from '@aiom/data';
import type { ExportStats } from '../profile/export';
import type { SourceLine } from './sources';

/**
 * Relics, by `jsonIndex` into `relics_array`, count once per relic owned. The export's count is
 * the level: it never passes the relic's cap, as the game stops rolling a capped relic (the owner's
 * Bomb Crit Chance sits at its cap of 100 beside some 3,400 of each uncapped Common), and a cap
 * the Zeus idol or a Divine Challenge Reward raised (Chests rev 32677) is above the default one
 * the data holds. A relic without a `jsonIndex` has no level.
 */
export function relicLines(stats: ExportStats): SourceLine[] {
  return relicData.relics.map((relic) => ({
    scope: 'chests',
    menu: 'Relics',
    source: relic.id,
    // `Chests#CommonRelic_PickaxeDamage` (its id) or `Rare Drone Fuel Duration Relic`.
    names: [
      relic.id,
      `${relic.tier} ${relic.id.slice(`${relic.tier}_relic_`.length)} relic`,
    ],
    effect: relic.effect,
    level:
      relic.jsonIndex === undefined
        ? undefined
        : stats.relics_array?.[relic.jsonIndex],
  }));
}

/**
 * Stickers, by `stickers_array` index in the Stickers table's order (Stickers rev 31650; no source
 * states the export's order): each adds `perSticker` to its stat, counting at most
 * `max / perSticker` stickers.
 */
export function stickerLines(stats: ExportStats): SourceLine[] {
  return stickerData.stickers.map((sticker, index) => {
    const count = stats.stickers_array?.[index];
    return {
      scope: 'items',
      menu: 'Stickers',
      source: sticker.id,
      names: [`${sticker.name} Sticker`],
      effect: {
        stat: sticker.stat,
        operation: 'add',
        gain: sticker.perSticker,
      },
      level:
        count === undefined
          ? undefined
          : Math.min(count, sticker.max / sticker.perSticker),
    };
  });
}
