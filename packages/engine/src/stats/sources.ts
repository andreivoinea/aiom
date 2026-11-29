import {
  bombs,
  challengeRewards,
  contractUpgrades,
  legendaryFish,
  petQuests,
  pets,
  petSkins,
  skills,
  stars,
  type StatEffect,
  type StatScope,
  statues,
  tributes,
  type WikiEffect,
  workshopUpgrades,
} from '@aiom/data';
import { statueState } from '../construct/statues';
import type { ExportStats } from '../profile/export';

/** A data line the player can have, with the number of times it counts in the player's state. */
export interface SourceLine {
  /** The data package the line is from: its label resolves in this scope. */
  readonly scope: StatScope;
  /** The Stats-page menu that lists it. */
  readonly menu: string;
  /** The thing that carries it, by id, for the breakdown. */
  readonly source: string;
  readonly effect: StatEffect | WikiEffect;
  /** Its level; undefined where the state doesn't say (an export field is missing). */
  readonly level: number | undefined;
}

const at = (array: readonly number[] | undefined, index: number) =>
  array?.[index];

const lines = (
  scope: StatScope,
  menu: string,
  source: string,
  effects: readonly (StatEffect | WikiEffect)[],
  level: number | undefined,
): SourceLine[] =>
  effects.map((effect) => ({ scope, menu, source, effect, level }));

/** An export value `statueState` reads: 0 to 3. */
const isStatueValue = (value: unknown): value is number =>
  typeof value === 'number' &&
  Number.isInteger(value) &&
  value >= 0 &&
  value <= 3;

/**
 * Construct statues: each state's bonuses replace the previous state's, so only the current
 * state's lines count, once. A platinized statue that unlocks a golden bomb (`Golden Transmuter
 * Bomb`) counts the bomb's golden lines too: Stats/Bombs-Unlisted lists them under Construct.
 * Bonuses scaled `per` statue or skin owned are not counted yet (undefined level). A statue whose
 * export value is missing, or one `parseExport` accepts but `statueState` doesn't know (a newer
 * game's state, D23), has no level: only the stats it feeds are unresolved.
 */
function statueLines(stats: ExportStats): SourceLine[] {
  const out: SourceLine[] = [];
  const exports = new Map<string, unknown>(Object.entries(stats));
  for (const statue of statues) {
    const exported = exports.get(statue.exportKey);
    const known = isStatueValue(exported);
    const state = known ? statueState(exported) : undefined;
    for (const [tier, bonuses] of Object.entries(statue.bonuses)) {
      const level = known ? (state === tier ? 1 : 0) : undefined;
      for (const bonus of bonuses) {
        if ('effect' in bonus) {
          const counted = bonus.per === undefined || level === 0;
          out.push(
            ...lines(
              'construct',
              'Construct',
              statue.id,
              [bonus.effect],
              counted ? level : undefined,
            ),
          );
          continue;
        }
        const bomb = bombs.find(
          (b) => bonus.unlocks === `Golden ${b.sourceId}`,
        );
        if (bomb?.golden !== undefined) {
          out.push(
            ...lines(
              'bombs',
              'Construct',
              statue.id,
              bomb.golden.effects,
              level,
            ),
          );
        }
      }
    }
  }
  return out;
}

/**
 * Pets, by `pet_array` index: a pet's lines count once per level, a skin's once when owned. A
 * quest's lines count rank + 1 times once its quest skin is owned: both exports fit only that
 * (the owner's Leprechaun quest at rank 0 gives Transmuter BoP Mark Chance's +2%, 27 = 25 + 2;
 * the example export's at rank 11 gives (25 + 24) × 2 = 98; the owner's Starfish quest at rank 0
 * gives Novagiant Combo Multi 1.03).
 */
function petLines(stats: ExportStats): SourceLine[] {
  const index = new Map(pets.map((pet) => [pet.id, pet.jsonIndex]));
  const owned = (quest: boolean, pet: string) =>
    at(
      quest ? stats.pet_skin_set_b_array : stats.pet_skin_set_a_array,
      index.get(pet) ?? -1,
    );
  return [
    ...pets.flatMap((pet) =>
      lines(
        'pets',
        'Pets',
        pet.id,
        pet.effects,
        at(stats.pet_array, pet.jsonIndex),
      ),
    ),
    ...petSkins.flatMap((skin) =>
      lines('pets', 'Pets', skin.id, skin.effects, owned(skin.quest, skin.pet)),
    ),
    ...petQuests.flatMap((quest) => {
      const skin = owned(true, quest.pet);
      const rank = at(stats.pet_quest_array, index.get(quest.pet) ?? -1);
      const level =
        skin === undefined || rank === undefined
          ? undefined
          : skin > 0
            ? rank + 1
            : 0;
      return lines('pets', 'Pets', quest.id, quest.effects, level);
    }),
  ];
}

/**
 * Tributes count once when done: `fishing_legendary_tribute_levels_array` holds 1 for a caught
 * legendary fish, 2 with its first tribute and 3 with both. `perEffects` scale with a quantity the
 * state doesn't hold (undefined level once done).
 */
function tributeLines(stats: ExportStats): SourceLine[] {
  const index = new Map(legendaryFish.map((fish) => [fish.id, fish.jsonIndex]));
  return tributes.flatMap((tribute) => {
    const reached = at(
      stats.fishing_legendary_tribute_levels_array,
      index.get(tribute.legendaryFish) ?? -1,
    );
    const level =
      reached === undefined ? undefined : reached > tribute.rank ? 1 : 0;
    return [
      ...lines('fishing', 'Fishing', tribute.id, tribute.effects, level),
      ...lines(
        'fishing',
        'Fishing',
        tribute.id,
        tribute.perEffects,
        level === 0 ? 0 : undefined,
      ),
    ];
  });
}

/**
 * Every data line of the systems whose levels the export holds and the evaluator reads: skills,
 * Workshop upgrades, challenge rewards, contract upgrades, statues, pets, stars and tributes.
 */
export function sourceLines(stats: ExportStats): SourceLine[] {
  return [
    ...skills.flatMap((skill) =>
      lines(
        'skill-tree',
        'Skill-Tree',
        skill.id,
        skill.effects,
        at(stats.skill_tree_nodes_array, skill.jsonIndex),
      ),
    ),
    ...workshopUpgrades.flatMap((upgrade) =>
      lines(
        'workshop',
        'Workshop',
        upgrade.id,
        upgrade.effects,
        at(stats.workshop_array, upgrade.jsonIndex),
      ),
    ),
    ...challengeRewards.flatMap((reward) =>
      lines(
        'challenges',
        'Challenges',
        reward.id,
        reward.effects,
        at(stats.challenge_upgrades_array, reward.jsonIndex),
      ),
    ),
    ...contractUpgrades.flatMap((upgrade) =>
      lines(
        'contracts',
        'Contracts',
        upgrade.id,
        upgrade.effects,
        at(stats.contracts_array, upgrade.jsonIndex),
      ),
    ),
    ...statueLines(stats),
    ...petLines(stats),
    ...stars.flatMap((star) =>
      lines(
        'stargazing',
        'Stargazing',
        star.id,
        star.effects,
        at(stats.stars_star_level_array, star.jsonIndex),
      ),
    ),
    ...tributeLines(stats),
  ];
}
