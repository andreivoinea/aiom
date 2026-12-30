import type { StatTable } from './definitions';

/*
 * Values the player can read in-game that the stats export (v2.2.20) does not contain. The owner
 * enters them by hand.
 *
 * Sources (shminer.miraheze.org, fetched 2026-11-28): "User:Painezor/Stats" rev 32012 (Stats-menu
 * rows with no export key, checked against "Guides/Working With ExportStats/example.json"
 * rev 26131), "Prestige" rev 29989 (artifacts), "Template:GetArtifactCap" rev 8823 and
 * "Template:GetTier4ArtifactCap" rev 8826 (artifact caps), "Archaeology" rev 32882 (ascension 0-2),
 * "Floors" rev 31647 (floor clears: the game checks once per second, so at most 60 per minute),
 * "Challenges" rev 32089 (100 challenges, for the count Pickaxe Damage Per Challenge Complete
 * reads). Prestige rev 29989 also says prestige resets contract completions. Floor clears scaling
 * with game speed, the Challenges tab counting every tier, and the Contracts tab showing the next
 * contract's number: in-game check, 2026-11-30 (not from the wiki).
 * Ids below are ours, except the Arcanist ids marked "wiki json_name": those copy the export key
 * the wiki lists for a newer game version, so an export that adds them can take over the id.
 * Buffs: one flag per timed buff the engine derives (`timedBuffs`), `permanent_<id>` with the id of
 * its Elixir buff ("Drones" rev 32997); the Lootbug buffs ("Lootbugs" rev 31651) are the same buffs.
 * Store: one flag per value pack with bonuses, by its `valuePacks` id, and per perk ("Store"
 * rev 31921; a perk bundle buys its perks), the Founders Bundle, the Founder tier (13 VIP Lounge
 * tiers, "Founder" rev 32612) and the miner skins owned (33 count toward skin rewards, "Skins"
 * rev 32935).
 *
 * Permalinks (https://shminer.miraheze.org/w/index.php?oldid=<rev>): 32012, 26131, 29989, 8823,
 * 8826, 32882, 31647, 32089, 32997, 31651, 31921, 32612, 32935.
 *
 * Card tiers are in `manual-cards.ts`, built from the card list. Not covered yet (need entity
 * lists from @aiom/data first): archaeology skills/upgrades, arcanist upgrades/altars/spells.
 */

const num = { min: 0 } as const;
const int = { kind: 'integer', min: 0 } as const;
const bool = { kind: 'boolean' } as const;
const artifact = {
  kind: 'integer',
  min: 0,
  description: 'Artifact level. Cap = base cap + Artifact Cap Increase.',
} as const;
const t4Artifact = {
  ...artifact,
  description:
    'Artifact level. Cap = base cap + Artifact Cap Increase + Tier 4 Artifact Cap Increase.',
} as const;
const owned = {
  kind: 'boolean',
  description: 'Yes if you bought it: its bonuses count from then on.',
} as const;
const permanent = {
  kind: 'boolean',
  description:
    'Yes if this buff never runs out: its timer keeps growing. Tools then count it as always running.',
} as const;

export const manualStatTable = {
  Progress: {
    player_level: ['Player Level', { kind: 'integer', min: 1 }],
    challenges_completed: [
      'Challenges Completed',
      {
        ...int,
        max: 100,
        description:
          'Challenges completed over every tier, as the Challenges tab shows them: e.g. 68/100 there is 68. Pickaxe Damage Per Challenge Complete counts them.',
      },
    ],
  },
  Bombs: {
    chain_bomb_amount: ['Chain Bomb Amount', int],
    auto_bomber_unlocked: ['Auto-Bomber Unlocked', bool],
    gem_bomb_unlocked: ['Gem Bomb Unlocked', bool],
    veinmorpher_bomb_unlocked: ['Veinmorpher Bomb Unlocked', bool],
  },
  Crafting: {
    pickaxe_bar_cost: ['Pickaxe Bar Cost', num],
  },
  Chests: {
    divine_relic_cap: ['Divine Relic Cap', int],
    freebie_relic_chance: ['Freebie Relic Chance', num],
    skill_bit_chance: ['Skill Bit Chance', num],
    stonks_relic_chests_chance: ['Stonks Chance: 10 Relic Chests', num],
    stonks_item_chests_chance: ['Stonks Chance: 20 Item Chests', num],
    stonks_gems_chance: ['Stonks Chance: 200 Gems', num],
  },
  Contracts: {
    contract_refunds_per_prestige: ['Contract Upgrade Refunds/Prestige', int],
    contracts_completed: [
      'Contracts Completed',
      {
        ...int,
        description:
          'Contracts completed this prestige: prestiging resets them. The Contracts tab shows the next contract, so enter one less: e.g. Contract 1489 there is 1488. The Pickaxe and Bomb Damage Per Contract Complete upgrades count them.',
      },
    ],
  },
  Prestige: {
    auto_prestige_unlocked: ['Auto Prestige Unlocked', bool],
    artifact_t1_pickaxe_damage: ['T1 Artifact: Pickaxe Damage', artifact],
    artifact_t1_pickaxe_cost: ['T1 Artifact: Pickaxe Cost', artifact],
    artifact_t1_experience_gain: ['T1 Artifact: Experience Gain', artifact],
    artifact_t1_free_craft_chance: ['T1 Artifact: Free Craft Chance', artifact],
    artifact_t1_triple_craft_chance: ['T1 Artifact: Triple Craft', artifact],
    artifact_t1_pickaxe_radius: ['T1 Artifact: Pickaxe Radius', artifact],
    artifact_t1_ore_sell_price: ['T1 Artifact: Ore Sell Price', artifact],
    artifact_t1_item_duration: ['T1 Artifact: Item Duration', artifact],
    artifact_t1_bomb_damage: ['T1 Artifact: Bomb Damage', artifact],
    artifact_t1_obelisk_cooldown: ['T1 Artifact: Obelisk Cooldown', artifact],
    artifact_t2_pickaxe_damage: ['T2 Artifact: Pickaxe Damage', artifact],
    artifact_t2_bomb_damage: ['T2 Artifact: Bomb Damage', artifact],
    artifact_t2_prestige_point_gain: ['T2 Artifact: Prestige Points', artifact],
    artifact_t2_pickaxe_super_crit: [
      'T2 Artifact: Pickaxe Super Crit',
      artifact,
    ],
    artifact_t2_floor_clear_req: ['T2 Artifact: Floor Clear Req.', artifact],
    artifact_t3_pickaxe_damage: ['T3 Artifact: Pickaxe Damage', artifact],
    artifact_t3_bomb_damage: ['T3 Artifact: Bomb Damage', artifact],
    artifact_t3_bomb_super_crit: ['T3 Artifact: Bomb Super Crit', artifact],
    artifact_t3_obelisk_armor: ['T3 Artifact: Obelisk Armor Red.', artifact],
    artifact_t3_bomb_capacity: ['T3 Artifact: Bomb Capacity', artifact],
    artifact_t4_pickaxe_per_statue: ['T4 Artifact: Pickaxe/Statue', t4Artifact],
    artifact_t4_bomb_per_statue: ['T4 Artifact: Bomb/Statue', t4Artifact],
    artifact_t4_pickaxe_omega_crit: [
      'T4 Artifact: Pickaxe Omega Crit',
      t4Artifact,
    ],
    artifact_t4_bar_output: ['T4 Artifact: Bar Output', t4Artifact],
    artifact_t4_vein_spawn_rate: ['T4 Artifact: Vein Spawn Rate', t4Artifact],
  },
  Drones: {
    coal_capacity: ['Coal Capacity', int],
    chain_drone_grade_cap: ['Chain Drone Grade Cap', int],
    midas_drone_grade_cap: ['Midas Drone Grade Cap', int],
    frogger_drone_grade_cap: ['Frogger Drone Grade Cap', int],
    starburst_drone_grade_cap: ['Starburst Drone Grade Cap', int],
    veinseeker_drone_grade_cap: ['Veinseeker Drone Grade Cap', int],
    void_drone_grade_cap: ['Void Drone Grade Cap', int],
    prism_drone_grade_cap: ['Prism Drone Grade Cap', int],
    minotaur_drone_grade_cap: ['Minotaur Drone Grade Cap', int],
  },
  Fishing: {
    fishing_rod_multi: ['Fishing Rod Multiplier', num],
    abyss_dock_tick_req: ['Abyss Dock Tick Requirement', int],
    tier2_dock_tick_req: ['Tier 2 Dock Tick Requirement', int],
    tier2_items_from_expert_notices: ['Tier 2 Items From Expert Notices', int],
  },
  Stargazing: {
    follow_stars_unlocked: ['Follow Stars Unlocked', bool],
    orion_cap: ['Orion Cap', int],
    gemini_cap: ['Gemini Cap', int],
    scorpio_cap: ['Scorpio Cap', int],
    capricorn_cap: ['Capricorn Cap', int],
  },
  Items: {
    offline_items_and_relics: ['Offline Items and Relics', num],
    golden_starfruit_unlocked: ['Golden Starfruit Unlocked', bool],
  },
  Pets: {
    pet_level_cap: ['Pet Level Cap', int],
    dwarf_pet_cap: ['Dwarf Pet Cap', int],
  },
  Cards: {
    polychrome_cards_unlocked: ['Polychrome Cards Unlocked', bool],
    polychrome_ore_card_multi: ['Polychrome Ore Card Multiplier', num],
    vein_polychrome_card_bonus: ['Vein Polychrome Card Bonus', num],
    infernal_star_cards_unlocked: ['Infernal Star Cards Unlocked', bool],
    infernal_vein_cards_unlocked: ['Infernal Vein Cards Unlocked', bool],
  },
  Archaeology: {
    archaeology_ascension: ['Archaeology Ascension', { ...int, max: 2 }],
    max_stamina: ['Max Stamina', int],
    archaeology_fragment_gain: ['Archaeology Fragment Gain', num],
    speed_mod_gain: ['Speed Mod Gain', num],
    ability_cooldown: ['Ability Cooldown (s)', num],
    ability_duration: ['Ability Duration (s)', num],
    ability_instacharge_chance: ['Ability Instacharge Chance', num],
  },
  Arcanist: {
    blind_wizard_chance: ['Blind Wizard Chance', num],
    essence_brittle_chance: ['Essence Brittle Chance', num],
    essence_shiny_chance: ['Essence Shiny Chance', num],
    // wiki json_name (sic: "exchance")
    disco_wizard_exchance_chance: ['Disco Wizard Exchange Chance', num],
    // wiki json_name
    exchange_wizard_banked_cap: ['Exchange Wizard Banked Cap', int],
    // wiki json_name
    exchange_wizard_loot_multi: ['Exchange Wizard Loot Multiplier', num],
    // wiki json_name
    flashbang_wizard_exchange_chance: ['Flashbang Wizard Exchange Chance', num],
    // wiki json_name
    mana_regen_per_minute: ['Mana Regen Per Minute', num],
    // wiki json_name
    party_wizard_chance: ['Party Wizard Chance', num],
    // wiki json_name
    rune_craft_multi: ['Rune Craft Multiplier', num],
    // wiki json_name
    spell_duration_multi: ['Spell Duration Multiplier', num],
  },
  Buffs: {
    permanent_2x_game_speed: ['Permanent 2x Game Speed', permanent],
    permanent_10x_bomb_recharge: ['Permanent 10x Bomb Recharge', permanent],
    permanent_3x_coal_production_speed: [
      'Permanent 3x Coal Production Speed',
      permanent,
    ],
    permanent_2x_ore: ['Permanent 2x Ore', permanent],
    permanent_3x_vein_spawn_rate: ['Permanent 3x Vein Spawn Rate', permanent],
    permanent_100_percent_star_autocatch: [
      'Permanent 100% Star Auto-Catch',
      permanent,
    ],
    permanent_2x_star_spawn_rate: ['Permanent 2x Star Spawn Rate', permanent],
    permanent_3x_experience: ['Permanent 3x Experience', permanent],
    permanent_3x_super_star_spawn_rate: [
      'Permanent 3x Super Star Spawn Rate',
      permanent,
    ],
  },
  Store: {
    founder_tier: [
      'Founder Tier',
      {
        ...int,
        max: 13,
        description:
          'Your VIP Lounge tier, 0 to 13: 0 if you have none. Each tier unlocks a Founder perk, and every later tier raises it.',
      },
    ],
    founders_bundle: ['Founders Bundle', owned],
    spellslinger_bundle: ['Spellslinger Bundle', owned],
    stargazing_radiant_bundle: ['Stargazing Radiant Bundle', owned],
    arcanist_bundle: ['Arcanist Bundle', owned],
    omniportal_bundle: ['Omniportal Bundle', owned],
    three_quarter_bundle: ['Three Quarter Bundle', owned],
    ascension_bundle: ['Ascension Bundle', owned],
    half_way_bundle: ['Half Way Bundle', owned],
    skill_surge_bundle: ['Skill Surge Bundle', owned],
    investment_bundle: ['Investment Package', owned],
    progression_booster_bundle: ['Progression Booster Bundle', owned],
    gotta_go_fast_bundle: ['Gotta Go Fast Bundle', owned],
    bomber_extraordinaire_bundle: ['Bomber Extraordinaire Bundle', owned],
    stargazing_supernova_bundle: ['Stargazing Supernova Bundle', owned],
    archaeology_bundle: ['Archaeology Bundle', owned],
    baller_skin_bundle: ['Baller Skin Bundle', owned],
    golden_lootbug_bundle: ['Golden Lootbug Bundle', owned],
    capitalist_bundle: ['Capitalist Bundle', owned],
    vein_extractor_bundle: ['Vein Extractor Bundle', owned],
    bankers_bundle: ["Banker's Bundle", owned],
    pet_trainer_bundle: ['Pet Trainer Bundle', owned],
    bigger_bankers_bundle: ["Bigger Banker's Bundle", owned],
    singularity_bundle: ['Singularity Bundle', owned],
    void_overdrive_bundle: ['Void Overdrive Bundle', owned],
    frog_frenzy_bundle: ['Frog Frenzy Bundle', owned],
    legendary_hauler_bundle: ['Legendary Hauler Bundle', owned],
    chief_executive_bundle: ['Chief Executive Bundle', owned],
    polychrome_potency_bundle: ['Polychrome Potency Bundle', owned],
    lootbug_bonanza_bundle: ['Lootbug Bonanza Bundle', owned],
    fishers_bundle: ["Fisher's Bundle", owned],
    golden_ore_bundle: ['Golden Ore Bundle', owned],
    stargazing_supergiant_bundle: ['Stargazing Supergiant Bundle', owned],
    craftmaster_bundle: ['Craftmaster Bundle', owned],
    insider_trading_bundle: ['Insider Trading Bundle', owned],
    anglers_bundle: ["Angler's Bundle", owned],
    drone_catalyst_bundle: ['Drone Catalyst Bundle', owned],
    perk_2x_ore_income: ['Perk: 2x Ore Income', owned],
    perk_2x_prestige_point_income: ['Perk: 2x Prestige Point Income', owned],
    perk_2x_bar_income: ['Perk: 2x Bar Income', owned],
    perk_3x_bomb_damage: ['Perk: 3x Bomb Damage', owned],
    miner_skins_owned: [
      'Miner Skins Owned',
      {
        ...int,
        max: 33,
        description:
          'Miner skins in the Stats menu’s Skins screen, without the default skin and Easter Egg skins: up to 33. Skin rewards count them.',
      },
    ],
  },
  Misc: {
    floors_cleared_per_minute: [
      'Floors Cleared per Minute',
      {
        min: 0,
        max: 60,
        description:
          'Floor clears per minute at 1x game speed, at most 60: up to about 48 on auto with bombs or drones, more when tapping by hand. Enter the 1x rate, not what you see at your game speed; the star gain estimator multiplies it by your Game Speed Multiplier. E.g. at 4.05x, 195 a minute on auto is 48 at 1x, and 238 by hand is about 58.8.',
      },
    ],
  },
} as const satisfies StatTable;
