import {
  bombs,
  type ChallengeReward,
  challengeRewards,
  type ContractUpgrade,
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
import { cardLines } from './card-sources';
import { artifactLines } from './artifact-lines';
import { skinLines } from './skin-lines';
import { storeLines } from './store-lines';
import { fishingUpgradeLines } from './fishing-sources';
import { stargazingLines } from './stargazing-sources';
import { droneLines } from './drone-sources';
import { obeliskLines, upgradeLines } from './sources-upgrades';
import { relicLines, stickerLines } from './relic-sticker-sources';

/** A data line the player can have, with the number of times it counts in the player's state. */
export interface SourceLine {
  /** The data package the line is from: its label resolves in this scope. */
  readonly scope: StatScope;
  /** The Stats-page menu that lists it. */
  readonly menu: string;
  /** The thing that carries it, by id, for the breakdown. */
  readonly source: string;
  /**
   * What the wiki calls the thing, for matching a listing's lines: its names and the anchor of
   * its section (`Upgrades_w1_mega_bomb_damage` for `Workshop#Upgrades_W1_MegaBombDamage`).
   */
  readonly names: readonly string[];
  readonly effect: StatEffect | WikiEffect;
  /**
   * Its level; undefined where the state doesn't say (an export field is missing, or the line
   * counts per something the state doesn't hold).
   */
  readonly level: number | undefined;
  /**
   * Why a line the state has a level for still has no value here, where the level is undefined for
   * that reason (a card tier whose scaling or stacking is not known yet). Absent: the state lacks
   * the level.
   */
  readonly unknown?: string;
  /**
   * The manual stat its level comes from, where the player enters it by hand (card levels, Store
   * purchases): a mismatch on a stat it feeds flags it as possibly out of date (`staleInputs`).
   */
  readonly manual?: string;
}

const at = (array: readonly number[] | undefined, index: number) =>
  array?.[index];

/** The thing that carries some lines: its id and what the wiki calls it (`SourceLine`). */
interface Thing {
  readonly id: string;
  readonly names: readonly string[];
}

const lines = (
  scope: StatScope,
  menu: string,
  { id, names }: Thing,
  effects: readonly (StatEffect | WikiEffect)[],
  level: number | undefined,
  manual?: string,
): SourceLine[] =>
  effects.map((effect) => ({
    scope,
    menu,
    source: id,
    names,
    effect,
    level,
    ...(manual === undefined ? {} : { manual }),
  }));

/** The manual stat a `per` count comes from, where the player enters it (`perCount`). */
const perManual: Readonly<Record<string, string>> = {
  'Challenge Complete': 'challenges_completed',
  'Contract Complete': 'contracts_completed',
};

/** The manual stat a bought holder's `per` count reads; undefined when it reads none. */
const perInput = (
  level: number | undefined,
  per: ChallengeReward['per'] | ContractUpgrade['per'],
): string | undefined =>
  per === undefined || level === undefined || level <= 0
    ? undefined
    : perManual[per];

/** A thing the wiki names by its `sourceId` (a skill, pet, skin, quest or star). */
const named = (thing: { id: string; sourceId: string }): Thing => ({
  id: thing.id,
  names: [thing.sourceId],
});

/** A world's upgrade: `Upgrades_W<world>_<Name>` (its id's source) or `World <world>: <name>`. */
const upgrade = (u: { id: string; world: number; name: string }): Thing => ({
  id: u.id,
  names: [`Upgrades_${u.id}`, `World ${String(u.world)}: ${u.name}`],
});

/**
 * A `per` count in the player's state. Skill-tree nodes unlocked are the nodes at level 1 or more,
 * and a multi-level node counts once (in-game check, 2026-11-30; User:Painezor/sandbox rev 24515
 * counts "Skill Tree Nodes Bought"; Skill-Tree rev 32714 has nodes of up to 3 levels).
 * Challenges and contracts completed are manual stats: the export has neither.
 */
function perCount(
  per: NonNullable<ChallengeReward['per'] | ContractUpgrade['per']>,
  stats: ExportStats,
): number | undefined {
  switch (per) {
    case 'Obelisk Level':
      return stats.obelisk_level;
    case 'Skill-Tree Node Unlocked':
      return stats.skill_tree_nodes_array?.filter((level) => level >= 1).length;
    case 'Challenge Complete':
      return stats.challenges_completed;
    case 'Contract Complete':
      return stats.contracts_completed;
  }
}

/**
 * The level of a holder whose effects scale with a count too (`ChallengeReward.per`,
 * `ContractUpgrade.per`): level × count (`perCount`), as Module:StatSource rev 32016
 * `Source:resolve` reads `per`. An owned holder whose count the state lacks has no level. Level 0
 * counts nothing, count or not.
 */
function perLevel(
  level: number | undefined,
  per: ChallengeReward['per'] | ContractUpgrade['per'],
  stats: ExportStats,
): number | undefined {
  if (per === undefined || level === undefined || level <= 0) return level;
  const count = perCount(per, stats);
  return count === undefined ? undefined : level * count;
}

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
    const thing = {
      id: statue.id,
      names: [statue.name, `World ${String(statue.world)}: ${statue.name}`],
    };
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
              thing,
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
            ...lines('bombs', 'Construct', thing, bomb.golden.effects, level),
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
 * gives Novagiant Combo Multi 1.03). The owner confirmed in-game that a quest at rank 0 already
 * gives its bonus (2026-11-29). Without its skin a quest counts nothing (Pets rev 32896: the quest
 * bonus needs the skin), so its rank isn't needed then.
 */
function petLines(stats: ExportStats): SourceLine[] {
  const index = new Map(pets.map((pet) => [pet.id, pet.jsonIndex]));
  // Owned or not: any flag above 0 counts once, as a done tribute does.
  const owned = (quest: boolean, pet: string) => {
    const flag = at(
      quest ? stats.pet_skin_set_b_array : stats.pet_skin_set_a_array,
      index.get(pet) ?? -1,
    );
    return flag === undefined ? undefined : flag > 0 ? 1 : 0;
  };
  return [
    ...pets.flatMap((pet) =>
      lines(
        'pets',
        'Pets',
        named(pet),
        pet.effects,
        at(stats.pet_array, pet.jsonIndex),
      ),
    ),
    ...petSkins.flatMap((skin) =>
      lines(
        'pets',
        'Pets',
        named(skin),
        skin.effects,
        owned(skin.quest, skin.pet),
      ),
    ),
    ...petQuests.flatMap((quest) => {
      const skin = owned(true, quest.pet);
      const rank = at(stats.pet_quest_array, index.get(quest.pet) ?? -1);
      const level =
        skin === undefined
          ? undefined
          : skin > 0
            ? rank === undefined
              ? undefined
              : rank + 1
            : 0;
      return lines('pets', 'Pets', named(quest), quest.effects, level);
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
  const fishName = new Map(
    legendaryFish.map((fish) => [fish.id, fish.sourceId]),
  );
  return tributes.flatMap((tribute) => {
    const fish = fishName.get(tribute.legendaryFish) ?? tribute.legendaryFish;
    const thing = {
      id: tribute.id,
      names: [fish, `${fish} Tier ${String(tribute.rank)} Tribute`],
    };
    const reached = at(
      stats.fishing_legendary_tribute_levels_array,
      index.get(tribute.legendaryFish) ?? -1,
    );
    const level =
      reached === undefined ? undefined : reached > tribute.rank ? 1 : 0;
    return [
      ...lines('fishing', 'Fishing', thing, tribute.effects, level),
      ...lines(
        'fishing',
        'Fishing',
        thing,
        tribute.perEffects,
        level === 0 ? 0 : undefined,
      ),
    ];
  });
}

/**
 * Every data line of the systems whose levels the export holds and the evaluator reads: skills,
 * Workshop upgrades, challenge rewards, contract upgrades, statues, pets, stars, Stargazing upgrades
 * and Black Hole bonuses, tributes, Fishing upgrades, enhancements and notices, drone suits, world
 * upgrades, Obelisk rewards, relics, stickers and gem upgrades, and of those whose levels are manual
 * stats: artifacts, Store purchases, skin rewards and the cards that name whole stats (`cardLines`,
 * tiers from the export or manual stats). A challenge reward or contract upgrade with a `per` counts
 * its level times that count (`perLevel`).
 */
export function sourceLines(stats: ExportStats): SourceLine[] {
  return [
    ...skills.flatMap((skill) =>
      lines(
        'skill-tree',
        'Skill-Tree',
        named(skill),
        skill.effects,
        at(stats.skill_tree_nodes_array, skill.jsonIndex),
      ),
    ),
    ...workshopUpgrades.flatMap((u) =>
      lines(
        'workshop',
        'Workshop',
        upgrade(u),
        u.effects,
        at(stats.workshop_array, u.jsonIndex),
      ),
    ),
    ...challengeRewards.flatMap((reward) =>
      lines(
        'challenges',
        'Challenges',
        {
          id: reward.id,
          // `<Tier>Reward_<Name>`, its id's source, and its name.
          names: [
            `${reward.tier}Reward_${reward.id.slice(reward.tier.length + 1)}`,
            reward.name,
          ],
        },
        reward.effects,
        perLevel(
          at(stats.challenge_upgrades_array, reward.jsonIndex),
          reward.per,
          stats,
        ),
        perInput(
          at(stats.challenge_upgrades_array, reward.jsonIndex),
          reward.per,
        ),
      ),
    ),
    ...contractUpgrades.flatMap((u) =>
      lines(
        'contracts',
        'Contracts',
        upgrade(u),
        u.effects,
        perLevel(at(stats.contracts_array, u.jsonIndex), u.per, stats),
        perInput(at(stats.contracts_array, u.jsonIndex), u.per),
      ),
    ),
    ...statueLines(stats),
    ...petLines(stats),
    ...stars.flatMap((star) =>
      lines(
        'stargazing',
        'Stargazing',
        named(star),
        star.effects,
        at(stats.stars_star_level_array, star.jsonIndex),
      ),
    ),
    ...stargazingLines(stats),
    ...tributeLines(stats),
    ...cardLines(stats),
    ...artifactLines(stats),
    ...storeLines(stats),
    ...skinLines(stats),
    ...fishingUpgradeLines(stats),
    ...droneLines(stats),
    ...upgradeLines(stats),
    ...obeliskLines(stats),
    ...relicLines(stats),
    ...stickerLines(stats),
  ];
}
