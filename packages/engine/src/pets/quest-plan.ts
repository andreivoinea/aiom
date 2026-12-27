import { cards, type PetQuest, petQuests, pets } from '@aiom/data';
import { Schema } from 'effect';
import type { ExportStats } from '../profile/export';
import { petQuestRankXp } from './pets';

type Quest = Pick<PetQuest, 'xpBase' | 'xpScaling' | 'maxRank'>;

/** The Buns Misc card tier the player owns: its line lowers every Pet Quest Req. */
export const BunsTier = Schema.Literals([
  'none',
  'standard',
  'gilded',
  'polychrome',
]);
export type BunsTier = typeof BunsTier.Type;

const bunsLine = cards.find(({ id }) => id === 'buns_misc')?.effects[0];

/** The Pet Quest Req multiplier of a Buns card at `tier`: 1 + value / 100 (−4% → 0.96). */
export function bunsQuestRequirementMultiplier(tier: BunsTier): number {
  if (tier === 'none') return 1;
  if (bunsLine === undefined) throw new Error('cards has no Buns line');
  const value = tier === 'standard' ? bunsLine.effect.value : bunsLine[tier];
  return 1 + value / 100;
}

/**
 * Quest XP from rank 0 to `xp` into `rank`: every rank-up below `rank` plus `xp`. Throws a
 * RangeError when `xp` is negative or not finite, or `rank` is not a rank of the quest.
 */
export function questTotalXp(
  quest: Quest,
  rank: number,
  xp: number,
  requirementMultiplier = 1,
): number {
  if (!Number.isFinite(xp) || xp < 0) {
    throw new RangeError(`xp ${String(xp)} must be a number ≥ 0`);
  }
  if (!Number.isInteger(rank) || rank < 0 || rank > quest.maxRank) {
    throw new RangeError(
      `rank ${String(rank)} must be an integer from 0 to ${String(quest.maxRank)}`,
    );
  }
  let total = xp;
  for (let below = 0; below < rank; below++) {
    total += petQuestRankXp(quest, below, requirementMultiplier);
  }
  return total;
}

/** The quest's rank and XP as the player read them in-game at `at`, with the build they run. */
export const QuestReading = Schema.Struct({
  /** Epoch milliseconds. */
  at: Schema.Int.check(Schema.isGreaterThan(0)),
  rank: Schema.Int.check(Schema.isGreaterThanOrEqualTo(0)),
  xp: Schema.Finite.check(Schema.isGreaterThanOrEqualTo(0)),
  /** The player's name for the build run since the reading before; may be empty. */
  build: Schema.String.check(Schema.isMaxLength(40)),
});
export type QuestReading = typeof QuestReading.Type;

/** XP one build earned over the hours it ran between readings. */
export interface BuildRate {
  readonly build: string;
  readonly hours: number;
  readonly xp: number;
  readonly xpPerHour: number;
}

const HOUR_MS = 3_600_000;

/**
 * Quest XP per hour of each build. The time between two readings counts for the later reading's
 * build: the one run since the earlier reading. A gap with no time (a duplicate) or lost XP (a
 * typo) is left out; one with no XP gained counts, as time spent short of the quest's stages.
 * Builds come newest first, by their latest gap.
 */
export function questRates(
  quest: Quest,
  readings: readonly QuestReading[],
  requirementMultiplier = 1,
): BuildRate[] {
  const sorted = [...readings].sort((a, b) => a.at - b.at);
  const totals = new Map<string, { hours: number; xp: number }>();
  for (let i = sorted.length - 1; i > 0; i--) {
    const [before, after] = [sorted[i - 1], sorted[i]];
    if (before === undefined || after === undefined) continue;
    const hours = (after.at - before.at) / HOUR_MS;
    const xp =
      questTotalXp(quest, after.rank, after.xp, requirementMultiplier) -
      questTotalXp(quest, before.rank, before.xp, requirementMultiplier);
    if (hours <= 0 || xp < 0) continue;
    const total = totals.get(after.build) ?? { hours: 0, xp: 0 };
    totals.set(after.build, { hours: total.hours + hours, xp: total.xp + xp });
  }
  return [...totals].map(([build, { hours, xp }]) => ({
    build,
    hours,
    xp,
    xpPerHour: xp / hours,
  }));
}

const found = <T>(value: T | undefined, what: string): T => {
  if (value === undefined) throw new Error(`no ${what} in @aiom/data`);
  return value;
};

export const dinoQuest = found(
  petQuests.find(({ id }) => id === 'dino_quest'),
  'dino_quest',
);
const dinoIndex = found(
  pets.find(({ id }) => id === dinoQuest.pet),
  'dino',
).jsonIndex;

/**
 * The Dino quest rank in the export's `pet_quest_array`, or undefined when it has none. Dino
 * quest XP is 1 per Archaeology stage cleared from stage 110 on (owner in-game, 2026-12-27).
 */
export const dinoQuestRank = (stats: ExportStats): number | undefined =>
  stats.pet_quest_array?.[dinoIndex];

export const maxDinoQuestReadings = 40;

/** The Dino quest tool's choices, stored per user. */
export const DinoQuestSettings = Schema.Struct({
  buns: BunsTier,
  /** At most `maxDinoQuestReadings`: each takes 5 of the 500 nodes all tools' settings share. */
  readings: Schema.Array(
    QuestReading.check(
      Schema.makeFilter((r) =>
        r.rank <= dinoQuest.maxRank ? undefined : 'rank above the top rank',
      ),
    ),
  ).check(Schema.isMaxLength(maxDinoQuestReadings)),
});
export type DinoQuestSettings = typeof DinoQuestSettings.Type;

export const dinoQuestDefaults: DinoQuestSettings = {
  buns: 'none',
  readings: [],
};

/** XP left from the latest reading to a rank. */
export interface QuestTarget {
  readonly rank: number;
  readonly xpLeft: number;
}

export interface DinoQuestPlan {
  /** The latest reading. */
  readonly latest: QuestReading;
  /** XP of the latest reading's rank-up; undefined at the rank cap. */
  readonly need: number | undefined;
  /** Every rank above the latest one, up to the base rank cap. */
  readonly targets: readonly QuestTarget[];
  readonly rates: readonly BuildRate[];
}

/** The Dino quest plan from the saved readings; undefined without one. */
export function dinoQuestPlan({
  buns,
  readings,
}: DinoQuestSettings): DinoQuestPlan | undefined {
  const latest = readings.reduce<QuestReading | undefined>(
    (last, reading) =>
      last === undefined || reading.at >= last.at ? reading : last,
    undefined,
  );
  if (latest === undefined) return undefined;
  const multiplier = bunsQuestRequirementMultiplier(buns);
  const cap = dinoQuest.baseRankCap;
  const now = questTotalXp(dinoQuest, latest.rank, latest.xp, multiplier);
  const targets: QuestTarget[] = [];
  for (let rank = latest.rank + 1; rank <= cap; rank++) {
    targets.push({
      rank,
      xpLeft: Math.max(0, questTotalXp(dinoQuest, rank, 0, multiplier) - now),
    });
  }
  return {
    latest,
    need:
      latest.rank < cap
        ? petQuestRankXp(dinoQuest, latest.rank, multiplier)
        : undefined,
    targets,
    rates: questRates(dinoQuest, readings, multiplier),
  };
}
