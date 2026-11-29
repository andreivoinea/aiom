import type { WikiSource } from '../schema/source';
import type { EventConstants, EventMonsterScaling } from './schema';

// Extracted from Guides/Events Guide (monster scaling, player stat rules) and the Events article
// (World Monument reward multiplier).
// Pre-rework event system (v2.2.23): the Events page says the December event is entirely new.

export const source = {
  page: 'Guides/Events Guide',
  revid: 32652,
  permalink: 'https://shminer.miraheze.org/w/index.php?oldid=32652',
  fetched: '2026-11-28',
  gameVersion: null,
} as const satisfies WikiSource;

/** Monster stat at wave W: base + perWave × (W − 1). */
export const eventMonsterScaling = [
  { stat: 'max_hp', base: 11, perWave: 7 },
  { stat: 'attack_damage', base: 3, perWave: 0.6 },
  { stat: 'attack_speed', base: 0.82, perWave: 0.02 },
  { stat: 'crit_chance', base: 1, perWave: 1 },
  { stat: 'crit_damage', base: 1.05, perWave: 0.05 },
] satisfies readonly EventMonsterScaling[];

export const eventConstants = {
  playerBaseMaxHp: 100,
  playerBaseAttackDamage: 10,
  prestigeStep: 0.1,
  firstPrestigeWave: 10,
  wavesPerPrestigeRank: 5,
  monstersPerWave: 5,
  monumentRewardMultiplier: 2,
  monumentExcludedResources: ['Gifts', 'Mythic Chests'],
  monsterMinDamage: 1,
  monsterMinCritDamage: 1,
  monsterMinAttackSpeed: 0.01,
} satisfies EventConstants;
