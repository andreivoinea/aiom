import type { EventMonsterScaling, EventWaveReward } from '@aiom/data';
import { eventGuide } from '@aiom/data';
import { roundHalfUp } from '../core/round';

const { eventConstants, eventMonsterScaling } = eventGuide;

function assertWave(wave: number): void {
  if (!Number.isInteger(wave) || wave < 1) {
    throw new RangeError(
      `wave must be an integer of at least 1, got ${String(wave)}`,
    );
  }
}

export interface EventMonsterStats {
  readonly maxHp: number;
  readonly attackDamage: number;
  readonly attackSpeed: number;
  /** Percent. */
  readonly critChance: number;
  readonly critDamage: number;
}

/** What Tier 2 / Tier 4 debuff upgrades take off a monster's stats. */
export interface EventMonsterDebuffs {
  readonly attackDamage?: number;
  readonly attackSpeed?: number;
  readonly critChance?: number;
  readonly critDamage?: number;
}

function scaled(stat: EventMonsterScaling['stat'], wave: number): number {
  const row = eventMonsterScaling.find((s) => s.stat === stat);
  if (row === undefined) throw new Error(`no monster scaling for ${stat}`);
  return row.base + row.perWave * (wave - 1);
}

/**
 * A wave's monster stats: base + per-wave increase × (wave − 1), damage rounded; debuffs then
 * subtract, with damage and crit damage at least 1 and attack speed at least 0.01
 * (Guides/Events Guide).
 */
export function eventMonsterStats(
  wave: number,
  debuffs: EventMonsterDebuffs = {},
): EventMonsterStats {
  assertWave(wave);
  const c = eventConstants;
  return {
    maxHp: scaled('max_hp', wave),
    attackDamage: Math.max(
      c.monsterMinDamage,
      roundHalfUp(scaled('attack_damage', wave)) - (debuffs.attackDamage ?? 0),
    ),
    attackSpeed: Math.max(
      c.monsterMinAttackSpeed,
      scaled('attack_speed', wave) - (debuffs.attackSpeed ?? 0),
    ),
    critChance: Math.max(
      0,
      scaled('crit_chance', wave) - (debuffs.critChance ?? 0),
    ),
    critDamage: Math.max(
      c.monsterMinCritDamage,
      scaled('crit_damage', wave) - (debuffs.critDamage ?? 0),
    ),
  };
}

/**
 * Bonus per prestige rank: 10 % plus 1 % per Tier 1 and 2 % per Tier 2 Prestige Bonus level
 * (Events rev 32654).
 */
export function eventPrestigeStep(tier1Levels = 0, tier2Levels = 0): number {
  return eventConstants.prestigeStep + 0.01 * tier1Levels + 0.02 * tier2Levels;
}

/**
 * Final event max health or attack damage: round((base + flat bonuses) × (1 + 0.1 × gem
 * levels) × (1 + prestige tier × prestige step)) (Guides/Events Guide).
 */
export function eventPlayerStat(
  base: number,
  flat: number,
  gemLevels: number,
  prestigeTier: number,
  prestigeStep = eventConstants.prestigeStep,
): number {
  return roundHalfUp(
    (base + flat) * (1 + 0.1 * gemLevels) * (1 + prestigeTier * prestigeStep),
  );
}

/**
 * Event speed multiplier: every event speed bonus adds, 1 + 1.25 × gem levels + 0.03 × Tier 1
 * levels + 0.05 × Tier 3 levels; it applies to attack, move and enemy attack speed
 * (Guides/Events Guide).
 */
export function eventSpeedMultiplier(
  gemLevels = 0,
  tier1Levels = 0,
  tier3Levels = 0,
): number {
  return 1 + 1.25 * gemLevels + 0.03 * tier1Levels + 0.05 * tier3Levels;
}

/** Prestige ranks claimable at `wave`: 1 at wave 10, then 1 per 5 waves (Events rev 32654). */
export function eventPrestigeRank(wave: number): number {
  assertWave(wave);
  const { firstPrestigeWave, wavesPerPrestigeRank } = eventConstants;
  if (wave < firstPrestigeWave) return 0;
  return Math.floor((wave - firstPrestigeWave) / wavesPerPrestigeRank) + 1;
}

/**
 * Currencies A–D for clearing `wave`: A = wave; B, C, D = wave / 5, / 10, / 15 on waves that are
 * multiples of those (Guides/Events Guide).
 */
export function eventWaveCurrencies(
  wave: number,
): readonly [number, number, number, number] {
  assertWave(wave);
  const every = (n: number) => (wave % n === 0 ? wave / n : 0);
  return [wave, every(5), every(10), every(15)];
}

/**
 * Multiplier on a wave `reward` for `monuments` World Monuments built: ×2 each; skins, Gifts and
 * Mythic Chests are never multiplied (Events rev 32654).
 */
export function eventRewardMultiplier(
  monuments: number,
  reward: EventWaveReward['reward'],
): number {
  if (reward.kind === 'skin') return 1;
  if (eventConstants.monumentExcludedResources.includes(reward.resource))
    return 1;
  return eventConstants.monumentRewardMultiplier ** monuments;
}
