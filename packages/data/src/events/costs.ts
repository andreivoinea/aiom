import type { CostSpec } from '../schema/cost';
import type { WikiSource } from '../schema/source';

// Extracted from the {{CostTable}} calls on Events/Costs; resources renamed per currency sprite.
// Pre-rework event system (v2.2.23): the Events page says the December event is entirely new.

export const source = {
  page: 'Events/Costs',
  revid: 32653,
  permalink: 'https://shminer.miraheze.org/w/index.php?oldid=32653',
  fetched: '2026-11-28',
  gameVersion: null,
} as const satisfies WikiSource;

/** Event upgrade cost series, keyed by `eventUpgrades` id. */
export const eventUpgradeCosts = {
  gem_10_percent_damage: {
    maxLevel: 50,
    resources: [{ resource: 'Gems', base: 50 }],
    scaling: { type: 'linear', scaling: 25 },
    rounding: 'floor',
  },
  gem_10_percent_maximum_health: {
    maxLevel: 50,
    resources: [{ resource: 'Gems', base: 50 }],
    scaling: { type: 'linear', scaling: 25 },
    rounding: 'floor',
  },
  gem_125_percent_event_game_speed: {
    maxLevel: 3,
    resources: [{ resource: 'Gems', base: 500 }],
    scaling: { type: 'linear', scaling: 50 },
    rounding: 'floor',
  },
  gem_2x_event_currencies: {
    maxLevel: 1,
    resources: [{ resource: 'Gems', base: 500 }],
    scaling: { type: 'linear', scaling: 50 },
    rounding: 'floor',
  },
  t1_1_attack_damage: {
    maxLevel: 70,
    resources: [{ resource: 'Event Currency A', base: 5 }],
    scaling: { type: 'exponential', scaling: 1.25 },
    rounding: 'round',
  },
  t1_2_maximum_health: {
    maxLevel: 70,
    resources: [{ resource: 'Event Currency A', base: 6 }],
    scaling: { type: 'exponential', scaling: 1.25 },
    rounding: 'round',
  },
  t1_0_02_attack_speed: {
    maxLevel: 45,
    resources: [{ resource: 'Event Currency A', base: 8 }],
    scaling: { type: 'exponential', scaling: 1.25 },
    rounding: 'round',
  },
  t1_0_03_move_speed: {
    maxLevel: 45,
    resources: [{ resource: 'Event Currency A', base: 10 }],
    scaling: { type: 'exponential', scaling: 1.25 },
    rounding: 'round',
  },
  t1_3_percent_event_game_speed: {
    maxLevel: 45,
    resources: [{ resource: 'Event Currency A', base: 12 }],
    scaling: { type: 'exponential', scaling: 1.25 },
    rounding: 'round',
  },
  t1_1_percent_crit_chance_0_10_crit_damage: {
    maxLevel: 45,
    resources: [{ resource: 'Event Currency A', base: 20 }],
    scaling: { type: 'exponential', scaling: 1.25 },
    rounding: 'round',
  },
  t1_1_attack_damage_2_maximum_health: {
    maxLevel: 45,
    resources: [{ resource: 'Event Currency A', base: 75 }],
    scaling: { type: 'exponential', scaling: 1.25 },
    rounding: 'round',
  },
  t1_1_tier_1_upgrade_caps: {
    maxLevel: 20,
    resources: [{ resource: 'Event Currency A', base: 2500 }],
    scaling: { type: 'exponential', scaling: 1.25 },
    rounding: 'round',
  },
  t1_1_percent_prestige_bonus: {
    maxLevel: 15,
    resources: [{ resource: 'Event Currency A', base: 25000 }],
    scaling: { type: 'exponential', scaling: 1.25 },
    rounding: 'round',
  },
  t1_3_attack_damage_3_maximum_health: {
    maxLevel: 60,
    resources: [{ resource: 'Event Currency A', base: 5000 }],
    scaling: { type: 'exponential', scaling: 1.25 },
    rounding: 'round',
  },
  t2_3_maximum_health: {
    maxLevel: 45,
    resources: [{ resource: 'Event Currency B', base: 5 }],
    scaling: { type: 'exponential', scaling: 1.25 },
    rounding: 'round',
  },
  t2_minus_0_02_enemy_attack_speed: {
    maxLevel: 35,
    resources: [{ resource: 'Event Currency B', base: 8 }],
    scaling: { type: 'exponential', scaling: 1.25 },
    rounding: 'round',
  },
  t2_minus_1_enemy_attack_damage: {
    maxLevel: 30,
    resources: [{ resource: 'Event Currency B', base: 12 }],
    scaling: { type: 'exponential', scaling: 1.25 },
    rounding: 'round',
  },
  t2_minus_1_percent_enemy_crit_chance_minus_0_10_enemy_crit_damage: {
    maxLevel: 35,
    resources: [{ resource: 'Event Currency B', base: 20 }],
    scaling: { type: 'exponential', scaling: 1.25 },
    rounding: 'round',
  },
  t2_1_attack_damage_0_01_attack_speed: {
    maxLevel: 45,
    resources: [{ resource: 'Event Currency B', base: 40 }],
    scaling: { type: 'exponential', scaling: 1.25 },
    rounding: 'round',
  },
  t2_1_tier_2_upgrade_caps: {
    maxLevel: 20,
    resources: [{ resource: 'Event Currency B', base: 500 }],
    scaling: { type: 'exponential', scaling: 1.25 },
    rounding: 'round',
  },
  t2_2_percent_prestige_bonus: {
    maxLevel: 35,
    resources: [{ resource: 'Event Currency B', base: 650 }],
    scaling: { type: 'exponential', scaling: 1.25 },
    rounding: 'round',
  },
  t3_2_attack_damage: {
    maxLevel: 40,
    resources: [{ resource: 'Event Currency C', base: 5 }],
    scaling: { type: 'exponential', scaling: 1.25 },
    rounding: 'round',
  },
  t3_0_02_attack_speed: {
    maxLevel: 40,
    resources: [{ resource: 'Event Currency C', base: 8 }],
    scaling: { type: 'exponential', scaling: 1.25 },
    rounding: 'round',
  },
  t3_1_percent_crit_chance: {
    maxLevel: 40,
    resources: [{ resource: 'Event Currency C', base: 12 }],
    scaling: { type: 'exponential', scaling: 1.25 },
    rounding: 'round',
  },
  t3_5_percent_event_game_speed: {
    maxLevel: 40,
    resources: [{ resource: 'Event Currency C', base: 18 }],
    scaling: { type: 'exponential', scaling: 1.25 },
    rounding: 'round',
  },
  t3_3_attack_damage_3_maximum_health: {
    maxLevel: 30,
    resources: [{ resource: 'Event Currency C', base: 30 }],
    scaling: { type: 'exponential', scaling: 1.25 },
    rounding: 'round',
  },
  t3_1_tier_3_upgrade_caps: {
    maxLevel: 20,
    resources: [{ resource: 'Event Currency C', base: 250 }],
    scaling: { type: 'exponential', scaling: 1.25 },
    rounding: 'round',
  },
  t3_3_percent_5x_drop_chance: {
    maxLevel: 30,
    resources: [{ resource: 'Event Currency C', base: 300 }],
    scaling: { type: 'exponential', scaling: 1.25 },
    rounding: 'round',
  },
  t3_5_maximum_health_0_03_attack_speed: {
    maxLevel: 60,
    resources: [{ resource: 'Event Currency C', base: 125 }],
    scaling: { type: 'exponential', scaling: 1.25 },
    rounding: 'round',
  },
  t4_1_percent_block_chance: {
    maxLevel: 35,
    resources: [{ resource: 'Event Currency D', base: 10 }],
    scaling: { type: 'exponential', scaling: 1.25 },
    rounding: 'round',
  },
  t4_5_maximum_health: {
    maxLevel: 35,
    resources: [{ resource: 'Event Currency D', base: 12 }],
    scaling: { type: 'exponential', scaling: 1.25 },
    rounding: 'round',
  },
  t4_0_10_crit_damage_minus_0_10_enemy_crit_damage: {
    maxLevel: 35,
    resources: [{ resource: 'Event Currency D', base: 15 }],
    scaling: { type: 'exponential', scaling: 1.25 },
    rounding: 'round',
  },
  t4_0_02_attack_speed_0_02_move_speed: {
    maxLevel: 35,
    resources: [{ resource: 'Event Currency D', base: 20 }],
    scaling: { type: 'exponential', scaling: 1.25 },
    rounding: 'round',
  },
  t4_4_maximum_health_4_attack_damage: {
    maxLevel: 35,
    resources: [{ resource: 'Event Currency D', base: 40 }],
    scaling: { type: 'exponential', scaling: 1.25 },
    rounding: 'round',
  },
  t4_1_tier_4_upgrade_caps: {
    maxLevel: 20,
    resources: [{ resource: 'Event Currency D', base: 250 }],
    scaling: { type: 'exponential', scaling: 1.25 },
    rounding: 'round',
  },
  t4_1_cap_of_cap_upgrades: {
    maxLevel: 10,
    resources: [{ resource: 'Event Currency D', base: 500 }],
    scaling: { type: 'exponential', scaling: 1.25 },
    rounding: 'round',
  },
  t4_10_maximum_health_0_05_attack_speed: {
    maxLevel: 60,
    resources: [{ resource: 'Event Currency D', base: 150 }],
    scaling: { type: 'exponential', scaling: 1.25 },
    rounding: 'round',
  },
} satisfies Record<string, CostSpec>;
