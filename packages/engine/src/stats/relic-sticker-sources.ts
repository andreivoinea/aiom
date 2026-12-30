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
 * The `stickers_array` indices the exports prove; no source states the order. Between two of the
 * owner's v2.2.61 exports only index 2 rose (10 to 11) and only Banked Lootbug Cap with it
 * (45 to 46), Banked Freebie Cap staying at 52. Across a longer gap Ophiuchus gained 4 levels
 * (+1 to both caps each, Stargazing rev 32700) and the Whale quest one rank: Freebie Cap rose 5, which only
 * index 1 (+1) completes, and Lootbug Cap 8, which only index 2 (+3) completes. The other indices
 * feed stats the export lacks or that are 0 for every export, so they have no level.
 */
const stickerIndex: Readonly<Record<string, number>> = {
  freebie: 1,
  lootbug: 2,
};

/**
 * Stickers, by `stickerIndex` into `stickers_array`: each adds `perSticker` to its stat, counting
 * at most `max / perSticker` stickers (Stickers rev 31650).
 */
export function stickerLines(stats: ExportStats): SourceLine[] {
  return stickerData.stickers.map((sticker) => {
    const index = stickerIndex[sticker.id];
    const count =
      index === undefined ? undefined : stats.stickers_array?.[index];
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
