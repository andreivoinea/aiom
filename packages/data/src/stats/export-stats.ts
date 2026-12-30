import type { StatTable } from './definitions';

/*
 * Fields of the in-game stats export (code EXPORTSTATS, or the button at the bottom of the Stats
 * menu), keyed by lowercase export key.
 *
 * Sources (shminer.miraheze.org, fetched 2026-11-28):
 * - "Guides/Working With ExportStats" rev 32685: field meanings and index maps.
 * - "Guides/Working With ExportStats/example.json" rev 26131: the key set below (game v2.2.20).
 * - "User:Painezor/Stats" rev 32012: in-game stat names and categories.
 * - "Guides/Working With ExportStats/World{1,3,4}Statues" revs 26314, 26322, 26323: statue names.
 * - "Guides/Working With ExportStats/SkillTreeMap" rev 32060: skill nodes 0-69 (array length 70).
 * Labels are in-game names; descriptions are ours.
 * Permalinks (https://shminer.miraheze.org/w/index.php?oldid=<rev>): 32685, 26131, 32012, 26314,
 * 26322, 26323, 32060.
 */

const int = { kind: 'integer' } as const;
const bool = { kind: 'boolean' } as const;
const statue = {
  kind: 'integer',
  min: 0,
  max: 3,
  description: '0 not built, 1 built, 2 gilded, 3 platinised.',
} as const;
const veinProgress = {
  kind: 'integer',
  // In-game check, 2026-12-03: 13 researched means Roman (12) is the last one. The wiki guide says >= i.
  description:
    'How many veins are done, in index order (0-20, World 1 = 0-5, 2 = 6-10, 3 = 11-15, 4 = 16-20): vein i is done when this is > i.',
} as const;

/** Scalar export fields. `number` unless the options say otherwise. */
export const exportStatTable = {
  Progress: {
    obelisk_level: ['Obelisk Level', int],
    current_floor: ['Current Floor', int],
    worlds_unlocked: ['Worlds Unlocked', int],
    world_4_quest_progress: ['World 4 Quests Completed', int],
  },
  Pickaxe: {
    pickaxe_damage: 'Pickaxe Damage',
    pickaxe_attack_speed_per_second: 'Pickaxe Attack Speed',
    pickaxe_radius_percent: 'Pickaxe Radius',
    pickaxe_crit_chance: 'Pickaxe Crit Chance',
    pickaxe_crit_damage: 'Pickaxe Crit Damage',
    pickaxe_super_crit_chance: 'Pickaxe Super Crit Chance',
    pickaxe_super_crit_damage: 'Pickaxe Super Crit Damage',
    pickaxe_ultra_crit_chance: 'Pickaxe Ultra Crit Chance',
    pickaxe_ultra_crit_damage: 'Pickaxe Ultra Crit Damage',
    pickaxe_omega_crit_chance: 'Pickaxe Omega Crit Chance',
    pickaxe_omega_crit_damage: 'Pickaxe Omega Crit Damage',
  },
  Bombs: {
    bomb_damage: 'Bomb Damage',
    bomb_additional_multiplier: 'Bomb Additional Multiplier',
    bomb_capacity: ['Bomb Capacity', int],
    bomb_cap_multiplier: 'Bomb Cap Multiplier',
    bomb_battery_cap_increases: ['Bomb Battery Cap Increases', int],
    bomb_recharge_speed: 'Bomb Recharge Speed',
    bomb_free_chance: 'Free Bomb Chance',
    bomb_cherry3x_chance: 'Cherry Bomb 3x Chance',
    bomb_of_plenty_multi: 'Bomb of Plenty Multiplier',
    bomb_of_plenty_make_gold_chance: 'Bomb of Plenty Golden Ore Chance',
    bomb_transmuter_multi: 'Transmuter Bomb Multiplier',
    bomb_trans_apply_bop_chance: 'Transmuter Bomb BoP Chance',
    bomb_crit_chance: 'Bomb Crit Chance',
    bomb_crit_damage: 'Bomb Crit Damage',
    bomb_super_crit_chance: 'Bomb Super Crit Chance',
    bomb_super_crit_damage: 'Bomb Super Crit Damage',
    bomb_ultra_crit_chance: 'Bomb Ultra Crit Chance',
    bomb_ultra_crit_damage: 'Bomb Ultra Crit Damage',
    bomb_omega_crit_chance: 'Bomb Omega Crit Chance',
    bomb_omega_crit_damage: 'Bomb Omega Crit Damage',
  },
  Ore: {
    ore_income_multi: 'Ore Income Multiplier',
    ore_sell_price_multi: 'Ore Sell Price Multiplier',
    ores_per_screen: ['Ores Per Screen', int],
    multi_rock_chance: 'Multi Rock Chance',
    golden_ore_chance: 'Golden Ore Chance',
    golden_ore_multi: 'Golden Ore Multiplier',
    rainbow_ore_chance: 'Rainbow Ore Chance',
    rainbow_ore_multi: 'Rainbow Ore Multiplier',
    all_floor_multipliers: 'All Floor Multipliers',
    golden_floor_chance: 'Golden Floor Chance',
    golden_floor_multi: 'Golden Floor Multiplier',
    rainbow_floor_chance: 'Rainbow Floor Chance',
    rainbow_floor_multi: 'Rainbow Floor Multiplier',
    prismatic_floor_chance: 'Prismatic Floor Chance',
    prismatic_floor_multi: 'Prismatic Floor Multiplier',
    galactic_floor_chance: 'Galactic Floor Chance',
    galactic_floor_multi: 'Galactic Floor Multiplier',
  },
  Veins: {
    vein_income_multi: 'Vein Income Multiplier',
    vein_spawn_rate_multi: 'Vein Spawn Rate',
    golden_vein_chance: 'Golden Vein Chance',
    golden_vein_multi: 'Golden Vein Multiplier',
    rainbow_vein_chance: 'Rainbow Vein Chance',
    rainbow_vein_multi: 'Rainbow Vein Multiplier',
    gleaming_vein_chance: 'Gleaming Vein Chance',
    gleaming_vein_multi: 'Gleaming Vein Multiplier',
  },
  Crafting: {
    bar_output_multi: 'Bar Output Multiplier',
    bar_craft_cost_multi: 'Bar Craft Cost Multiplier',
    bar_upgrade_cost_reduction: 'Bar Upgrade Cost Reduction',
    free_craft_chance: 'Free Craft Chance',
    double_craft_chance: 'Double Craft Chance',
    triple_craft_chance: 'Triple Craft Chance',
    craft_5x_chance: 'Craft 5x Chance',
    craft_10x_chance: 'Craft 10x Chance',
    craft_20x_chance: 'Craft 20x Chance',
    craft_100x_chance: 'Craft 100x Chance',
  },
  Chests: {
    chest_meter_multi: 'Chest Meter Multiplier',
    chest_double_chance: 'Chest Double Chance',
    chest_items_bonus: ['Chest Items Bonus', int],
    freebie_cooldown_seconds: 'Freebie Cooldown (s)',
    freebie_bank_cap: ['Freebie Bank Cap', int],
    freebie_gems_bonus: ['Freebie Gems Bonus', int],
    freebie_5x_chance: 'Freebie 5x Chance',
    freebie_refresh_chance: 'Freebie Refresh Chance',
    stonks_chance: 'Stonks Chance',
    stonks_multi: 'Stonks Multiplier',
    super_stonks_chance: 'Super Stonks Chance',
    super_stonks_multi: 'Super Stonks Multiplier',
    ultra_stonks_chance: 'Ultra Stonks Chance',
    ultra_stonks_multi: 'Ultra Stonks Multiplier',
  },
  Contracts: {
    contract_points_rewarded: ['Contract Points Rewarded', int],
    contract_double_points_chance: 'Contract Double Points Chance',
    contract_triple_points_chance: 'Contract Triple Points Chance',
    contract_5x_points_chance: 'Contract 5x Points Chance',
    contract_10x_points_chance: 'Contract 10x Points Chance',
    contract_cap_increase: ['Contract Cap Increase', int],
    contract_upgrade_cost_reduction: 'Contract Upgrade Cost Reduction',
    contract_cost_reduction: 'Contract Cost Reduction',
  },
  Workshop: {
    bomb_workshop_cap_increase: ['Workshop Upgrade Cap Increase', int],
  },
  Prestige: {
    xp_level_cap: ['Player Level Cap', int],
    experience_multi: 'Experience Gain',
    prestige_point_multi: 'Prestige Point Gain',
    floor_clear_requirement_multi: 'Floor Clear Requirement Multiplier',
    artifact_cap_increase: ['Artifact Cap Increase', int],
    artifact_tier4_cap_increase: ['Tier 4 Artifact Cap Increase', int],
  },
  Obelisk: {
    obelisk_armor_reduction: 'Obelisk Armor Reduction',
    obelisk_cooldown_multi: 'Obelisk Cooldown Multiplier',
    obelisk_timer_add: 'Obelisk Timer Add (s)',
  },
  Construct: {
    statue_0_set1: ['Statue of Rhythm', statue],
    statue_1_set1: ['Statue of Awareness', statue],
    statue_2_set1: ['Statue of Slaying', statue],
    statue_3_set1: ['Statue of Appetite', statue],
    statue_4_set1: ['Statue of Friendship', statue],
    statue_5_set1: ['Statue of Hygiene', statue],
    statue_6_set1: ['Statue of Artistry', statue],
    statue_7_set1: ['Statue of Randomness', statue],
    statue_8_set1: ['Statue of Childhood', statue],
    statue_0_set2: ['Statue of Craftmanship', statue],
    statue_1_set2: ['Statue of Propulsion', statue],
    statue_2_set2: ['Statue of Safety', statue],
    statue_3_set2: ['Statue of Ignition', statue],
    statue_4_set2: ['Statue of Warmth', statue],
    statue_5_set2: ['Statue of Feline', statue],
    statue_6_set2: ['Statue of Affluence', statue],
    statue_7_set2: ['Statue of Eastwood', statue],
    statue_8_set2: ['Statue of Soprano', statue],
    statue_0_set3: ['Statue of Comfort', statue],
    statue_1_set3: ['Statue of Timekeeping', statue],
    statue_2_set3: ['Statue of Combat', statue],
    statue_3_set3: ['Statue of Nature', statue],
    statue_4_set3: ['Statue of Semblance', statue],
    statue_5_set3: ['Statue of Crochet', statue],
    statue_6_set3: ['Statue of Antagonism', statue],
    statue_7_set3: ['Statue of Fallacy', statue],
    statue_8_set3: ['Statue of Rodentia', statue],
    vein_researched_array: ['Veins Researched', veinProgress],
    vein_2x_spawn_array: ['Vein 2x Spawn Researched', veinProgress],
  },
  Drones: {
    drone_count: ['Drone Count', int],
    drone_damage_percent: 'Drone Damage',
    drone_attack_speed_percent: 'Drone Attack Speed',
    drone_movespeed_percent: 'Drone Move Speed',
    drone_radius_percent: 'Drone Radius',
    drone_rapid_fire_chance: 'Drone Rapid Fire Chance',
    drone_triple_damage_chance: 'Drone Triple Damage Chance',
    drone_suit_cap: ['Drone Suit Cap', int],
    elixir_crit_chance: 'Elixir Crit Chance',
    elixir_crit_multi: 'Elixir Crit Multiplier',
    void_portal_chance: 'Void Portal Chance',
    void_portal_multi: 'Void Portal Multiplier',
    void_portal_base_multi: 'Void Portal Base Multiplier',
    all_void_portal_multi: 'All Void Portal Multiplier',
    golden_void_portal_chance: 'Golden Void Portal Chance',
    golden_void_portal_multi: 'Golden Void Portal Multiplier',
    rainbow_void_portal_chance: 'Rainbow Void Portal Chance',
    rainbow_void_portal_multi: 'Rainbow Void Portal Multiplier',
    galactic_void_portal_chance: 'Galactic Void Portal Chance',
    galactic_void_portal_multi: 'Galactic Void Portal Multiplier',
    coal_capacity_multi: 'Coal Capacity Multiplier',
    coal_generation_seconds: 'Coal Generation (s)',
    coal_drone_exp_multi: 'Coal Drone Exp Multiplier',
    coal_fuel_duration_multi: 'Coal Fuel Duration Multiplier',
    coal_fuel_save_chance: 'Coal Fuel Save Chance',
    is_drone_basic_equipped: ['Basic Drone Equipped', bool],
    is_drone_bear_equipped: ['Bomb Bear Drone Equipped', bool],
    is_drone_bear_equipped_and_fueled: ['Bomb Bear Drone Fueled', bool],
    is_drone_chain_equipped: ['Chain Drone Equipped', bool],
    is_drone_chain_equipped_and_fueled: ['Chain Drone Fueled', bool],
    is_drone_midas_equipped: ['Midas Drone Equipped', bool],
    is_drone_midas_equipped_and_fueled: ['Midas Drone Fueled', bool],
    is_drone_frogger_equipped: ['Frogger Drone Equipped', bool],
    is_drone_frogger_equipped_and_fueled: ['Frogger Drone Fueled', bool],
    is_drone_elixir_equipped: ['Elixir Drone Equipped', bool],
    is_drone_elixir_equipped_and_fueled: ['Elixir Drone Fueled', bool],
    is_drone_starburst_equipped: ['Starburst Drone Equipped', bool],
    is_drone_starburst_equipped_and_fueled: ['Starburst Drone Fueled', bool],
    is_drone_veinseeker_equipped: ['Veinseeker Drone Equipped', bool],
    is_drone_veinseeker_equipped_and_fueled: ['Veinseeker Drone Fueled', bool],
    is_drone_void_equipped: ['Void Drone Equipped', bool],
    is_drone_void_equipped_and_fueled: ['Void Drone Fueled', bool],
    is_drone_angler_equipped: ['Angler Drone Equipped', bool],
    is_drone_angler_equipped_and_fueled: ['Angler Drone Fueled', bool],
    is_drone_prism_equipped: ['Prism Drone Equipped', bool],
    is_drone_prism_equipped_and_fueled: ['Prism Drone Fueled', bool],
    is_drone_minotaur_equipped: ['Minotaur Drone Equipped', bool],
    is_drone_minotaur_equipped_and_fueled: ['Minotaur Drone Fueled', bool],
    bear_fuel_grade: ['Bomb Bear Fuel Grade', int],
    chain_fuel_grade: ['Chain Fuel Grade', int],
    midas_fuel_grade: ['Midas Fuel Grade', int],
    frogger_fuel_grade: ['Frogger Fuel Grade', int],
    elixir_fuel_grade: ['Elixir Fuel Grade', int],
    starburst_fuel_grade: ['Starburst Fuel Grade', int],
    veinseeker_fuel_grade: ['Veinseeker Fuel Grade', int],
    void_fuel_grade: ['Void Fuel Grade', int],
    angler_fuel_grade: ['Angler Fuel Grade', int],
    prism_fuel_grade: ['Prism Fuel Grade', int],
    minotaur_fuel_grade: ['Minotaur Fuel Grade', int],
  },
  Fishing: {
    fishing_income_multi: 'Fish Income Multiplier',
    fishing_rod_power: 'Fishing Rod Power',
    fishing_drone_power: 'Fishing Drone Power',
    fishing_drone_capacity: ['Fishing Drone Capacity', int],
    fishing_drone_multiplier: 'Fishing Drone Multiplier',
    fishing_tick_speed: 'Fishing Tick Speed (s)',
    fishing_tick_reduction_seconds: 'Fishing Tick Reduction (s)',
    fishing_double_tick_chance: 'Fishing Double Tick Chance',
    fishing_triple_tick_chance: 'Fishing Triple Tick Chance',
    fishing_5x_tick_chance: 'Fishing 5x Tick Chance',
    fishing_shiny_chance: 'Shiny Fish Chance',
    fishing_shiny_multi: 'Shiny Fish Multiplier',
    fishing_super_shiny_chance: 'Super Shiny Fish Chance',
    fishing_super_shiny_multi: 'Super Shiny Fish Multiplier',
    fishing_token_multi: 'Fishing Token Multiplier',
    fishing_tier2_dock_multi: 'Tier 2 Dock Multiplier',
    fishing_notice_requirement: 'Fishing Notice Requirement',
    fishing_tiny_notice_chance: 'Tiny Notice Chance',
  },
  Stargazing: {
    black_hole_level: ['Black Hole Level', int],
    all_star_multi: 'All Star Multiplier',
    star_spawn_rate: 'Star Spawn Rate',
    star_auto_catch_chance: 'Star Auto Catch Chance',
    star_double_spawn_chance: 'Star Double Spawn Chance',
    star_triple_spawn_chance: 'Star Triple Spawn Chance',
    star_radiant_chance: 'Star Radiant Chance',
    star_radiant_multi: 'Star Radiant Multiplier',
    star_supergiant_chance: 'Star Supergiant Chance',
    star_supergiant_multi: 'Star Supergiant Multiplier',
    star_supernova_chance: 'Star Supernova Chance',
    star_supernova_multi: 'Star Supernova Multiplier',
    novagiant_combo_multi: 'Novagiant Combo Multiplier',
    super_star_spawn_multi: 'Super Star Spawn Multiplier',
    super_star_triple_chance: 'Super Star Triple Chance',
    super_star_10x_chance: 'Super Star 10x Chance',
    super_star_radiant_chance: 'Super Star Radiant Chance',
    super_star_radiant_multi: 'Super Star Radiant Multiplier',
    super_star_supergiant_chance: 'Super Star Supergiant Chance',
    super_star_supergiant_multi: 'Super Star Supergiant Multiplier',
    super_star_supernova_chance: 'Super Star Supernova Chance',
    super_star_supernova_multi: 'Super Star Supernova Multiplier',
  },
  Lootbugs: {
    lootbug_spawn_rate: 'Lootbug Spawn Rate',
    lootbug_loot_multi: 'Lootbug Loot Multiplier',
    lootbug_golden_chance: 'Golden Lootbug Chance',
    lootbug_triple_chance: 'Triple Lootbug Chance',
    lootbug_bank_cap: ['Lootbug Bank Cap', int],
    lootbug_gem_cost_reduction: ['Lootbug Gem Cost Reduction', int],
  },
  Lootfrogs: {
    lootfrog_capacity: ['Lootfrog Capacity', int],
    lootfrog_loot_multi: 'Lootfrog Loot Multiplier',
    lootfrog_triple_spawn_chance: 'Lootfrog Triple Spawn Chance',
    lootfrog_10x_spawn_chance: 'Lootfrog 10x Spawn Chance',
    lootfrog_golden_chance: 'Golden Lootfrog Chance',
    lootfrog_golden_multi: 'Golden Lootfrog Multiplier',
    lootfrog_big_chance: 'Big Lootfrog Chance',
    lootfrog_big_multi: 'Big Lootfrog Multiplier',
    lootfrog_massive_chance: 'Massive Lootfrog Chance',
    lootfrog_massive_multi: 'Massive Lootfrog Multiplier',
    lootfrogs_caught: ['Lootfrogs Caught', int],
    golden_lootfrogs_caught: ['Golden Lootfrogs Caught', int],
    lootfrog_lanterns_used: ['Lootfrog Lanterns Used', int],
  },
  Items: {
    item_duration_multi: 'Item Duration Multiplier',
    candy_eaten: ['Candy Eaten', int],
    pizzas_eaten: ['Pizzas Eaten', int],
    steak_eaten: ['Steak Eaten', int],
  },
  Pets: {
    pet_levelup_chance_multi: 'Pet Level Up Chance Multiplier',
  },
  Cards: {
    infernal_card_multi: 'Infernal Card Multiplier',
  },
  Misc: {
    game_speed_multi: 'Game Speed Multiplier',
    gem_upgrade_cap_increase: ['Gem Upgrade Cap Increase', int],
  },
} as const satisfies StatTable;

/*
 * Array export fields: every element is a number. Lengths are those of the v2.2.20 example, except
 * where the owner's v2.2.52 export is longer (skill tree: 70); newer game versions may append
 * entries, and lengths are documentation only (not enforced).
 * Dock order (fishing): 0 Lake, 1 Desert, 2 Tundra, 3 Ocean, 4 Nuclear, 5 Abyss, 6 Cave,
 * 7 Volcano, 8 Sky, 9 Solaris, 10 Galaxy.
 */
export const exportArrayLengths = {
  /** World upgrade levels: [0] Upgrade Pickaxe, then the per-world upgrade lists. */
  regular_upgrades_array: 93,
  /** Workshop levels. Export order differs from game order around indices 18-21 and 31-33. */
  workshop_array: 37,
  /** Contract upgrade levels. */
  contracts_array: 34,
  /** Skill node levels. Index order is not the in-game order (wiki: SkillTreeMap, nodes 0-69). */
  skill_tree_nodes_array: 70,
  /** Relic levels. Export order differs from the in-game order. */
  relics_array: 31,
  /** Gem store upgrade levels. */
  gem_upgrades_array: 6,
  /** Challenge rewards: [0-17] regular (max 3), [18-26] extreme (max 3), [27-51] divine (max 1). */
  challenge_upgrades_array: 52,
  /**
   * Pet levels: 0 Crab, 1 Dwarf, 2 Duck, 3 Rabbit, 4 Penguin, 5 Axolotl, 6 Whale, 7 Totem,
   * 8 Happybot, 9 Leprechaun, 10 Starfish, 11 Dino, 12 Mr Nibbles, 13 Nagini, 14 Butterfly, 15 Rhino.
   */
  pet_array: 16,
  /** Pet quest level per pet (max 11), same order as `pet_array`. */
  pet_quest_array: 16,
  /** Regular skin owned (0/1) per pet, same order as `pet_array`. */
  pet_skin_set_a_array: 16,
  /** Quest skin owned (0/1) per pet, same order as `pet_array`. */
  pet_skin_set_b_array: 16,
  /** Sticker levels. */
  stickers_array: 12,
  /**
   * Suit owned (0/1): 0 Bomb Bear, 1 Chain, 2 Midas, 3 Frogger, 4 Veinseeker, 5 Starburst,
   * 6 Elixir, 7 Void, 8 Angler, 9 Prism, 10 Minotaur: the order the owner confirmed in game
   * (D38), as `droneSuits` has it. The Guide swaps 4 and 6.
   */
  drones_suit_owned_array: 11,
  /** Suit upgrade level (0-15), same order as `drones_suit_owned_array`. */
  drones_suit_level_array: 11,
  /** Notice levels, tier 1 then tier 2. [14] removes the World 3 game-speed penalty. */
  fishing_notices_array: 23,
  /** Fishing upgrade levels, tier 1 then tier 2. */
  fishing_upgrades_array: 18,
  /** Enhancement levels: [0-9] tier 1, [10-14] tier 2. */
  fishing_enhance_array: 15,
  /** Per dock: 0 not caught, 1 caught, 2 tribute 1 done, 3 tribute 2 done. */
  fishing_legendary_tribute_levels_array: 11,
  /** Legendary fish card per dock: 0 none, 1 base, 2 gilded, 3 polychrome, 4 infernal. */
  fishing_legendary_card_levels_array: 11,
  /** Fish card per fish, 4 fish per dock (Lake 0-3 ... Galaxy 40-43), values as above. */
  fishing_regular_card_array: 44,
  /** Star levels. */
  stars_star_level_array: 23,
  /** Stargazing upgrade levels. */
  stars_regular_upgrades_array: 16,
  /** Super star upgrade levels. */
  stars_super_star_upgrades_array: 22,
  /** Archaeology idol levels. */
  idols_array: 37,
  /** Item uptime per item (0 Apple ... 28 Frogurt). Values can be negative; unit unknown. */
  item_uptime_array: 29,
  /** Lootbug and elixir buff uptime. [7] and [10] are retired buffs. Values can be negative. */
  lootbug_and_elixir_uptime_array: 13,
} as const;
