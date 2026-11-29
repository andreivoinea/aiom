// Generated from the local wiki dump by tools/wp-b1 (outside the repo); edit the generator, not this file.
import { wikiSource } from '../schema/source';
import type { WorldUpgrade } from './schema';

export const worldUpgradesSource = wikiSource('Upgrades', 30772, '2.2.23');

/** Upgrade Pickaxe, then the World 1-4 tabs in page order. */
export const worldUpgrades = [
  {
    id: 'all_upgrade_pickaxe',
    anchor: 'Upgrades_All_UpgradePickaxe',
    maxLevel: 171,
    requirement: {
      mode: 'AND',
      criteria: [{ criteriaId: 'Level', operator: '>=', criterion: 1 }],
    },
  },
  {
    id: 'w1_pickaxe_radius',
    anchor: 'Upgrades_W1_PickaxeRadius',
    world: 1,
    effects: [{ stat: 'Pickaxe Radius', operator: '+', value: 8, unit: '%' }],
    maxLevel: 16,
    requirement: {
      mode: 'AND',
      criteria: [{ criteriaId: 'Level', operator: '>=', criterion: 4 }],
    },
    costResources: ['Gold Coin'],
  },
  {
    id: 'w1_pickaxe_crit_chance_1',
    anchor: 'Upgrades_W1_PickaxeCritChance_1',
    world: 1,
    effects: [
      { stat: 'Pickaxe Crit Chance', operator: '+', value: 2, unit: '%' },
    ],
    maxLevel: 16,
    requirement: {
      mode: 'AND',
      criteria: [{ criteriaId: 'Level', operator: '>=', criterion: 8 }],
    },
    costResources: ['Tin Bar', 'Copper Bar'],
  },
  {
    id: 'w1_double_craft_chance',
    anchor: 'Upgrades_W1_DoubleCraftChance',
    world: 1,
    effects: [
      { stat: 'Double Craft Chance', operator: '+', value: 2, unit: '%' },
    ],
    maxLevel: 16,
    requirement: {
      mode: 'AND',
      criteria: [{ criteriaId: 'Level', operator: '>=', criterion: 12 }],
    },
    costResources: ['Gold Coin'],
  },
  {
    id: 'w1_triple_rock_chance',
    anchor: 'Upgrades_W1_TripleRockChance',
    world: 1,
    effects: [
      { stat: 'Triple Rock Chance', operator: '+', value: 1, unit: '%' },
    ],
    maxLevel: 16,
    requirement: {
      mode: 'AND',
      criteria: [{ criteriaId: 'Level', operator: '>=', criterion: 16 }],
    },
    costResources: ['Mithril Bar'],
  },
  {
    id: 'w1_bomb_damage_1',
    anchor: 'Upgrades_W1_BombDamage_1',
    world: 1,
    effects: [{ stat: 'Bomb Damage', operator: '+', value: 20, unit: '%' }],
    maxLevel: 16,
    requirement: {
      mode: 'AND',
      criteria: [{ criteriaId: 'Level', operator: '>=', criterion: 20 }],
    },
    costResources: ['Gold Coin'],
  },
  {
    id: 'w1_ore_sell_price',
    anchor: 'Upgrades_W1_OreSellPrice',
    world: 1,
    effects: [{ stat: 'Ore Sell Price', operator: '+', value: 10, unit: '%' }],
    maxLevel: 16,
    requirement: {
      mode: 'AND',
      criteria: [{ criteriaId: 'Level', operator: '>=', criterion: 24 }],
    },
    costResources: ['Adamant Bar'],
  },
  {
    id: 'w1_pickaxe_crit_damage_1',
    anchor: 'Upgrades_W1_PickaxeCritDamage_1',
    world: 1,
    effects: [
      { stat: 'Pickaxe Crit Damage', operator: '+', value: 5, unit: '%' },
    ],
    maxLevel: 11,
    requirement: {
      mode: 'AND',
      criteria: [{ criteriaId: 'Level', operator: '>=', criterion: 28 }],
    },
    costResources: ['Gold Coin'],
  },
  {
    id: 'w1_pickaxe_damage_1',
    anchor: 'Upgrades_W1_PickaxeDamage_1',
    world: 1,
    effects: [{ stat: 'Pickaxe Damage', operator: '+', value: 10, unit: '%' }],
    maxLevel: 16,
    requirement: {
      mode: 'AND',
      criteria: [{ criteriaId: 'Level', operator: '>=', criterion: 32 }],
    },
    costResources: ['Runite Bar'],
  },
  {
    id: 'w1_free_bomb_chance',
    anchor: 'Upgrades_W1_FreeBombChance',
    world: 1,
    effects: [{ stat: 'Free Bomb Chance', operator: '+', value: 1, unit: '%' }],
    maxLevel: 16,
    requirement: {
      mode: 'AND',
      criteria: [{ criteriaId: 'Level', operator: '>=', criterion: 36 }],
    },
    costResources: ['Gold Coin'],
  },
  {
    id: 'w1_upgrade_gold_prices',
    anchor: 'Upgrades_W1_UpgradeGoldPrices',
    world: 1,
    effects: [
      { stat: 'Upgrade Gold Prices', operator: '+', value: -5, unit: '%' },
    ],
    maxLevel: 16,
    requirement: {
      mode: 'AND',
      criteria: [{ criteriaId: 'Level', operator: '>=', criterion: 40 }],
    },
    costResources: ['Citrine Bar'],
  },
  {
    id: 'w1_pickaxe_crit_chance_2',
    anchor: 'Upgrades_W1_PickaxeCritChance_2',
    world: 1,
    effects: [
      { stat: 'Pickaxe Crit Chance', operator: '+', value: 2, unit: '%' },
    ],
    maxLevel: 16,
    requirement: {
      mode: 'AND',
      criteria: [{ criteriaId: 'Level', operator: '>=', criterion: 44 }],
    },
    costResources: ['Gold Coin'],
  },
  {
    id: 'w1_pickaxe_damage_2',
    anchor: 'Upgrades_W1_PickaxeDamage_2',
    world: 1,
    effects: [{ stat: 'Pickaxe Damage', operator: '+', value: 15, unit: '%' }],
    maxLevel: 16,
    requirement: {
      mode: 'AND',
      criteria: [{ criteriaId: 'Level', operator: '>=', criterion: 48 }],
    },
    costResources: ['Amethyst Bar'],
  },
  {
    id: 'w1_pickaxe_attack_speed_1',
    anchor: 'Upgrades_W1_PickaxeAttackSpeed_1',
    world: 1,
    effects: [
      { stat: 'Pickaxe Attack Speed', operator: '+', value: 2, unit: '%' },
    ],
    maxLevel: 16,
    requirement: {
      mode: 'AND',
      criteria: [{ criteriaId: 'Level', operator: '>=', criterion: 52 }],
    },
    costResources: ['Gold Coin'],
  },
  {
    id: 'w1_pickaxe_crit_damage_2',
    anchor: 'Upgrades_W1_PickaxeCritDamage_2',
    world: 1,
    effects: [
      { stat: 'Pickaxe Crit Damage', operator: '+', value: 6, unit: '%' },
    ],
    maxLevel: 11,
    requirement: {
      mode: 'AND',
      criteria: [{ criteriaId: 'Level', operator: '>=', criterion: 56 }],
    },
    costResources: ['Topaz Bar'],
  },
  {
    id: 'w1_bomb_recharge_rate',
    anchor: 'Upgrades_W1_BombRechargeRate',
    world: 1,
    effects: [
      { stat: 'Bomb Recharge Rate', operator: '+', value: 1, unit: '%' },
    ],
    maxLevel: 16,
    requirement: {
      mode: 'AND',
      criteria: [{ criteriaId: 'Level', operator: '>=', criterion: 60 }],
    },
    costResources: ['Obsidian Bar', 'Gold Coin'],
  },
  {
    id: 'w1_pickaxe_damage_3',
    anchor: 'Upgrades_W1_PickaxeDamage_3',
    world: 1,
    effects: [{ stat: 'Pickaxe Damage', operator: '+', value: 20, unit: '%' }],
    maxLevel: 16,
    requirement: {
      mode: 'AND',
      criteria: [{ criteriaId: 'Level', operator: '>=', criterion: 62 }],
    },
    costResources: ['Demonite Bar', 'Gold Coin'],
  },
  {
    id: 'w1_bomb_damage_2',
    anchor: 'Upgrades_W1_BombDamage_2',
    world: 1,
    effects: [{ stat: 'Bomb Damage', operator: '+', value: 40, unit: '%' }],
    maxLevel: 16,
    requirement: {
      mode: 'AND',
      criteria: [{ criteriaId: 'Level', operator: '>=', criterion: 65 }],
    },
    costResources: ['VR-Tin Bar', 'Gold Coin'],
  },
  {
    id: 'w1_bomb_crit_damage_1',
    anchor: 'Upgrades_W1_BombCritDamage_1',
    world: 1,
    effects: [{ stat: 'Bomb Crit Damage', operator: '+', value: 8, unit: '%' }],
    maxLevel: 16,
    requirement: {
      mode: 'AND',
      criteria: [{ criteriaId: 'Level', operator: '>=', criterion: 68 }],
    },
    costResources: ['VR-Amethyst Bar', 'Gold Coin'],
  },
  {
    id: 'w1_pickaxe_super_crit_chance',
    anchor: 'Upgrades_W1_PickaxeSuperCritChance',
    world: 1,
    effects: [
      { stat: 'Pickaxe Super Crit Chance', operator: '+', value: 1, unit: '%' },
    ],
    maxLevel: 16,
    requirement: {
      mode: 'AND',
      criteria: [{ criteriaId: 'Level', operator: '>=', criterion: 70 }],
    },
    costResources: ['VR-Demonite Bar', 'Gold Coin'],
  },
  {
    id: 'w1_pickaxe_attack_speed_2',
    anchor: 'Upgrades_W1_PickaxeAttackSpeed_2',
    world: 1,
    effects: [
      { stat: 'Pickaxe Attack Speed', operator: '+', value: 2, unit: '%' },
    ],
    maxLevel: 16,
    requirement: {
      mode: 'AND',
      criteria: [{ criteriaId: 'Level', operator: '>=', criterion: 72 }],
    },
    costResources: ['VR-ERROR Bar', 'Gold Coin'],
  },
  {
    id: 'w1_increase_upgrade_caps',
    anchor: 'Upgrades_W1_IncreaseUpgradeCaps',
    world: 1,
    effects: [
      { stat: 'Increase Upgrade Caps', operator: '+', value: 1, unit: '' },
    ],
    maxLevel: 3,
    requirement: {
      mode: 'AND',
      criteria: [{ criteriaId: 'Level', operator: '>=', criterion: 75 }],
    },
    costResources: ['Lunarium Bar', 'Gold Coin'],
  },
  {
    id: 'w1_pickaxe_damage_4',
    anchor: 'Upgrades_W1_PickaxeDamage_4',
    world: 1,
    effects: [{ stat: 'Pickaxe Damage', operator: '+', value: 28, unit: '%' }],
    maxLevel: 16,
    requirement: {
      mode: 'AND',
      criteria: [{ criteriaId: 'Level', operator: '>=', criterion: 78 }],
    },
    costResources: ['Earth-C-137 Bar', 'Gold Coin'],
  },
  {
    id: 'w1_bomb_crit_damage_2',
    anchor: 'Upgrades_W1_BombCritDamage_2',
    world: 1,
    effects: [
      { stat: 'Bomb Crit Damage', operator: '+', value: 12, unit: '%' },
    ],
    maxLevel: 16,
    requirement: {
      mode: 'AND',
      criteria: [{ criteriaId: 'Level', operator: '>=', criterion: 80 }],
    },
    costResources: ['Meteorite Bar', 'Gold Coin'],
  },
  {
    id: 'w1_pickaxe_super_crit_damage',
    anchor: 'Upgrades_W1_PickaxeSuperCritDamage',
    world: 1,
    effects: [
      {
        stat: 'Pickaxe Super Crit Damage',
        operator: '+',
        value: 10,
        unit: '%',
      },
    ],
    maxLevel: 11,
    requirement: {
      mode: 'AND',
      criteria: [{ criteriaId: 'Level', operator: '>=', criterion: 82 }],
    },
    costResources: ['Singularity Bar', 'Gold Coin'],
  },
  {
    id: 'w1_pickaxe_crit_chance_3',
    anchor: 'Upgrades_W1_PickaxeCritChance_3',
    world: 1,
    effects: [
      { stat: 'Pickaxe Crit Chance', operator: '+', value: 2, unit: '%' },
    ],
    maxLevel: 16,
    requirement: {
      mode: 'AND',
      criteria: [{ criteriaId: 'Level', operator: '>=', criterion: 85 }],
    },
    costResources: ['Halium Bar', 'Gold Coin'],
  },
  {
    id: 'w1_pickaxe_damage_5',
    anchor: 'Upgrades_W1_PickaxeDamage_5',
    world: 1,
    effects: [{ stat: 'Pickaxe Damage', operator: '+', value: 35, unit: '%' }],
    maxLevel: 21,
    requirement: {
      mode: 'AND',
      criteria: [{ criteriaId: 'Level', operator: '>=', criterion: 88 }],
    },
    costResources: ['Blasphemite Bar', 'Gold Coin'],
  },
  {
    id: 'w1_obelisk_armor',
    anchor: 'Upgrades_W1_ObeliskArmor',
    world: 1,
    effects: [{ stat: 'Obelisk Armor', operator: '+', value: -2, unit: '%' }],
    maxLevel: 16,
    requirement: {
      mode: 'AND',
      criteria: [{ criteriaId: 'Level', operator: '>=', criterion: 90 }],
    },
    costResources: ['Angelite Bar', 'Gold Coin'],
  },
  {
    id: 'w1_pickaxe_ultra_crit_chance',
    anchor: 'Upgrades_W1_PickaxeUltraCritChance',
    world: 1,
    effects: [
      { stat: 'Pickaxe Ultra Crit Chance', operator: '+', value: 1, unit: '%' },
    ],
    maxLevel: 16,
    requirement: {
      mode: 'AND',
      criteria: [{ criteriaId: 'Level', operator: '>=', criterion: 92 }],
    },
    costResources: ['Elysium Bar', 'Gold Coin'],
  },
  {
    id: 'w1_meter_fill_rate',
    anchor: 'Upgrades_W1_MeterFillRate',
    world: 1,
    effects: [{ stat: 'Meter Fill Rate', operator: '+', value: 2, unit: 'x' }],
    maxLevel: 16,
    requirement: {
      mode: 'AND',
      criteria: [{ criteriaId: 'Level', operator: '>=', criterion: 95 }],
    },
    costResources: ['Enemite Bar', 'Gold Coin'],
  },
  {
    id: 'w1_bomb_ultra_crit_chance',
    anchor: 'Upgrades_W1_BombUltraCritChance',
    world: 1,
    effects: [
      { stat: 'Bomb Ultra Crit Chance', operator: '+', value: 1, unit: '%' },
    ],
    maxLevel: 16,
    requirement: {
      mode: 'AND',
      criteria: [{ criteriaId: 'Level', operator: '>=', criterion: 98 }],
    },
    costResources: ['Beepboopium Bar', 'Gold Coin'],
  },
  {
    id: 'w1_triple_craft_chance',
    anchor: 'Upgrades_W1_TripleCraftChance',
    world: 1,
    effects: [
      { stat: 'Triple Craft Chance', operator: '+', value: 1, unit: '%' },
    ],
    maxLevel: 16,
    requirement: {
      mode: 'AND',
      criteria: [{ criteriaId: 'Level', operator: '>=', criterion: 100 }],
    },
    costResources: ['Radion-73 Bar', 'Gold Coin'],
  },
  {
    id: 'w1_pickaxe_damage_per_card_owned',
    anchor: 'Upgrades_W1_PickaxeDamagePerCardOwned',
    world: 1,
    effects: [
      {
        stat: 'Pickaxe Damage Per Card Owned',
        operator: '+',
        value: 1,
        unit: '%',
      },
    ],
    maxLevel: 16,
    requirement: {
      mode: 'AND',
      criteria: [{ criteriaId: 'Level', operator: '>=', criterion: 102 }],
    },
    costResources: ['Cranium Bar', 'Gold Coin'],
  },
  {
    id: 'w2_bomb_damage_1',
    anchor: 'Upgrades_W2_BombDamage_1',
    world: 2,
    effects: [{ stat: 'Bomb Damage', operator: '+', value: 25, unit: '%' }],
    maxLevel: 50,
    requirement: {
      mode: 'AND',
      criteria: [{ criteriaId: 'Level', operator: '>=', criterion: 105 }],
    },
    costResources: ['Lapis Bar', 'Gold Coin'],
  },
  {
    id: 'w2_pickaxe_super_crit_chance',
    anchor: 'Upgrades_W2_PickaxeSuperCritChance',
    world: 2,
    effects: [
      { stat: 'Pickaxe Super Crit Chance', operator: '+', value: 1, unit: '%' },
    ],
    maxLevel: 21,
    requirement: {
      mode: 'AND',
      criteria: [{ criteriaId: 'Level', operator: '>=', criterion: 110 }],
    },
    costResources: ['Quartz Bar', 'Gold Coin'],
  },
  {
    id: 'w2_golden_vein_chance',
    anchor: 'Upgrades_W2_GoldenVeinChance',
    world: 2,
    effects: [
      { stat: 'Golden Vein Chance', operator: '+', value: 0.5, unit: '%' },
    ],
    maxLevel: 16,
    requirement: {
      mode: 'AND',
      criteria: [{ criteriaId: 'Level', operator: '>=', criterion: 115 }],
    },
    costResources: ['Glacialite Bar', 'Gold Coin'],
  },
  {
    id: 'w2_pickaxe_damage_per_statue_owned_1',
    anchor: 'Upgrades_W2_PickaxeDamagePerStatueOwned_1',
    world: 2,
    effects: [
      {
        stat: 'Pickaxe Damage Per Statue Owned',
        operator: '+',
        value: 5,
        unit: '%',
      },
    ],
    maxLevel: 100,
    requirement: {
      mode: 'AND',
      criteria: [{ criteriaId: 'Level', operator: '>=', criterion: 120 }],
    },
    costResources: ['Twinklestone Bar', 'Gold Coin'],
  },
  {
    id: 'w2_experience_gain',
    anchor: 'Upgrades_W2_ExperienceGain',
    world: 2,
    effects: [{ stat: 'Experience Gain', operator: '+', value: 15, unit: '%' }],
    maxLevel: 100,
    requirement: {
      mode: 'AND',
      criteria: [{ criteriaId: 'Level', operator: '>=', criterion: 125 }],
    },
    costResources: ['Sandcasium Bar', 'Gold Coin'],
  },
  {
    id: 'w2_pickaxe_ultra_crit_chance',
    anchor: 'Upgrades_W2_PickaxeUltraCritChance',
    world: 2,
    effects: [
      { stat: 'Pickaxe Ultra Crit Chance', operator: '+', value: 1, unit: '%' },
    ],
    maxLevel: 16,
    requirement: {
      mode: 'AND',
      criteria: [{ criteriaId: 'Level', operator: '>=', criterion: 130 }],
    },
    costResources: ['Clamite Bar', 'Gold Coin'],
  },
  {
    id: 'w2_bar_output_multiplier',
    anchor: 'Upgrades_W2_BarOutputMultiplier',
    world: 2,
    effects: [
      { stat: 'Bar Output Multiplier', operator: '+', value: 1, unit: '%' },
    ],
    maxLevel: 16,
    requirement: {
      mode: 'AND',
      criteria: [{ criteriaId: 'Level', operator: '>=', criterion: 135 }],
    },
    costResources: ['Thunderstone Bar', 'Gold Coin'],
  },
  {
    id: 'w2_pickaxe_omega_crit_chance',
    anchor: 'Upgrades_W2_PickaxeOmegaCritChance',
    world: 2,
    effects: [
      { stat: 'Omega Crit Chance', operator: '+', value: 1, unit: '%' },
    ],
    maxLevel: 16,
    requirement: {
      mode: 'AND',
      criteria: [{ criteriaId: 'Level', operator: '>=', criterion: 140 }],
    },
    costResources: ['Crabrock Bar', 'Gold Coin'],
  },
  {
    id: 'w2_bomb_ultra_crit_chance',
    anchor: 'Upgrades_W2_BombUltraCritChance',
    world: 2,
    effects: [
      { stat: 'Bomb Ultra Crit Chance', operator: '+', value: 1, unit: '%' },
    ],
    maxLevel: 21,
    requirement: {
      mode: 'AND',
      criteria: [{ criteriaId: 'Level', operator: '>=', criterion: 145 }],
    },
    costResources: ['Hailstone Bar', 'Gold Coin'],
  },
  {
    id: 'w2_lootbug_loot_multi',
    anchor: 'Upgrades_W2_LootbugLootMulti',
    world: 2,
    effects: [
      { stat: 'Lootbug Loot Multi', operator: '+', value: 1, unit: '%' },
    ],
    maxLevel: 21,
    requirement: {
      mode: 'AND',
      criteria: [{ criteriaId: 'Level', operator: '>=', criterion: 150 }],
    },
    costResources: ['Frostbite Bar', 'Gold Coin'],
  },
  {
    id: 'w2_pickaxe_damage_per_statue_owned_2',
    anchor: 'Upgrades_W2_PickaxeDamagePerStatueOwned_2',
    world: 2,
    effects: [
      {
        stat: 'Pickaxe Damage Per Statue Owned',
        operator: '+',
        value: 8,
        unit: '%',
      },
    ],
    maxLevel: 100,
    requirement: {
      mode: 'AND',
      criteria: [{ criteriaId: 'Level', operator: '>=', criterion: 155 }],
    },
    costResources: ['Icebloom Bar', 'Gold Coin'],
  },
  {
    id: 'w2_increase_upgrade_caps',
    anchor: 'Upgrades_W2_IncreaseUpgradeCaps',
    world: 2,
    effects: [
      { stat: 'Increase Upgrade Caps', operator: '+', value: 1, unit: '' },
    ],
    maxLevel: 3,
    requirement: {
      mode: 'AND',
      criteria: [{ criteriaId: 'Level', operator: '>=', criterion: 160 }],
    },
    costResources: ['Pinguinus Bar', 'Gold Coin'],
  },
  {
    id: 'w2_pickaxe_damage',
    anchor: 'Upgrades_W2_PickaxeDamage',
    world: 2,
    effects: [
      { stat: 'Pickaxe Damage', operator: '+', value: 0.02, unit: 'x' },
    ],
    maxLevel: 50,
    requirement: {
      mode: 'AND',
      criteria: [{ criteriaId: 'Level', operator: '>=', criterion: 165 }],
    },
    costResources: ['Macawrock Bar', 'Gold Coin'],
  },
  {
    id: 'w2_bomb_damage_2',
    anchor: 'Upgrades_W2_BombDamage_2',
    world: 2,
    effects: [{ stat: 'Bomb Damage', operator: '+', value: 0.02, unit: 'x' }],
    maxLevel: 50,
    requirement: {
      mode: 'AND',
      criteria: [{ criteriaId: 'Level', operator: '>=', criterion: 170 }],
    },
    costResources: ['Cocore Bar', 'Gold Coin'],
  },
  {
    id: 'w2_triple_contract_chance',
    anchor: 'Upgrades_W2_TripleContractChance',
    world: 2,
    effects: [
      { stat: 'Triple Contract Chance', operator: '+', value: 0.5, unit: '%' },
    ],
    maxLevel: 20,
    requirement: {
      mode: 'AND',
      criteria: [{ criteriaId: 'Level', operator: '>=', criterion: 175 }],
    },
    costResources: ['Rafflenium Bar', 'Gold Coin'],
  },
  {
    id: 'w2_10x_super_star_chance',
    anchor: 'Upgrades_W2_10xSuperStarChance',
    world: 2,
    effects: [
      { stat: '10x Super Star Chance', operator: '+', value: 0.1, unit: '%' },
    ],
    maxLevel: 20,
    requirement: {
      mode: 'AND',
      criteria: [{ criteriaId: 'Level', operator: '>=', criterion: 180 }],
    },
    costResources: ['Carnivorian Bar', 'Gold Coin'],
  },
  {
    id: 'w2_fuel_save_chance',
    anchor: 'Upgrades_W2_FuelSaveChance',
    world: 2,
    effects: [
      { stat: 'Fuel Save Chance', operator: '+', value: 0.15, unit: '%' },
    ],
    maxLevel: 50,
    requirement: {
      mode: 'AND',
      criteria: [{ criteriaId: 'Level', operator: '>=', criterion: 185 }],
    },
    costResources: ['Infernite Bar', 'Gold Coin'],
  },
  {
    id: 'w2_pickaxe_damage_per_poly_card',
    anchor: 'Upgrades_W2_PickaxeDamagePerPolyCard',
    world: 2,
    effects: [
      {
        stat: 'Pickaxe Damage Per Poly Card',
        operator: '+',
        value: 2,
        unit: '%',
      },
    ],
    maxLevel: 50,
    requirement: {
      mode: 'AND',
      criteria: [{ criteriaId: 'Level', operator: '>=', criterion: 190 }],
    },
    costResources: ['Blood-Onyx Bar', 'Gold Coin'],
  },
  {
    id: 'w2_rainbow_vein_chance',
    anchor: 'Upgrades_W2_RainbowVeinChance',
    world: 2,
    effects: [
      { stat: 'Rainbow Vein Chance', operator: '+', value: 0.25, unit: '%' },
    ],
    maxLevel: 30,
    requirement: {
      mode: 'AND',
      criteria: [{ criteriaId: 'Level', operator: '>=', criterion: 195 }],
    },
    costResources: ['Cyrogem Bar', 'Gold Coin'],
  },
  {
    id: 'w2_rainbow_floor_multi',
    anchor: 'Upgrades_W2_RainbowFloorMulti',
    world: 2,
    effects: [
      { stat: 'Rainbow Floor Multi', operator: '+', value: 0.5, unit: '%' },
    ],
    maxLevel: 40,
    requirement: {
      mode: 'AND',
      criteria: [{ criteriaId: 'Level', operator: '>=', criterion: 200 }],
    },
    costResources: ['Pinnaclite Bar', 'Gold Coin'],
  },
  {
    id: 'w3_pickaxe_damage',
    anchor: 'Upgrades_W3_PickaxeDamage',
    world: 3,
    effects: [
      { stat: 'Pickaxe Damage', operator: '+', value: 0.04, unit: 'x' },
    ],
    maxLevel: 50,
    requirement: {
      mode: 'AND',
      criteria: [{ criteriaId: 'Level', operator: '>=', criterion: 205 }],
    },
    costResources: ['Omeletite Bar', 'Gold Coin'],
  },
  {
    id: 'w3_bomb_damage',
    anchor: 'Upgrades_W3_BombDamage',
    world: 3,
    effects: [{ stat: 'Bomb Damage', operator: '+', value: 0.04, unit: 'x' }],
    maxLevel: 50,
    requirement: {
      mode: 'AND',
      criteria: [{ criteriaId: 'Level', operator: '>=', criterion: 210 }],
    },
    costResources: ['Resinite Bar', 'Gold Coin'],
  },
  {
    id: 'w3_golden_floor_multi',
    anchor: 'Upgrades_W3_GoldenFloorMulti',
    world: 3,
    effects: [
      { stat: 'Golden Floor Multi', operator: '+', value: 1, unit: '%' },
    ],
    maxLevel: 30,
    requirement: {
      mode: 'AND',
      criteria: [{ criteriaId: 'Level', operator: '>=', criterion: 215 }],
    },
    costResources: ['Impactium Bar', 'Gold Coin'],
  },
  {
    id: 'w3_pet_level_chance',
    anchor: 'Upgrades_W3_PetLevelChance',
    world: 3,
    effects: [
      { stat: 'Pet Level Chance', operator: '+', value: 0.12, unit: '%' },
    ],
    maxLevel: 50,
    requirement: {
      mode: 'AND',
      criteria: [{ criteriaId: 'Level', operator: '>=', criterion: 220 }],
    },
    costResources: ['Tricerastone Bar', 'Gold Coin'],
  },
  {
    id: 'w3_10x_craft_chance',
    anchor: 'Upgrades_W3_10xCraftChance',
    world: 3,
    effects: [
      { stat: '10x Craft Chance', operator: '+', value: 0.1, unit: '%' },
    ],
    maxLevel: 50,
    requirement: {
      mode: 'AND',
      criteria: [{ criteriaId: 'Level', operator: '>=', criterion: 225 }],
    },
    costResources: ['Duelysium Bar', 'Gold Coin'],
  },
  {
    id: 'w3_bomb_omega_crit_chance',
    anchor: 'Upgrades_W3_BombOmegaCritChance',
    world: 3,
    effects: [
      { stat: 'Bomb Omega Crit Chance', operator: '+', value: 1, unit: '%' },
    ],
    maxLevel: 50,
    requirement: {
      mode: 'AND',
      criteria: [{ criteriaId: 'Level', operator: '>=', criterion: 230 }],
    },
    costResources: ['Arcusite Bar', 'Gold Coin'],
  },
  {
    id: 'w3_golden_vein_multi',
    anchor: 'Upgrades_W3_GoldenVeinMulti',
    world: 3,
    effects: [
      { stat: 'Golden Vein Multi', operator: '+', value: 1, unit: '%' },
    ],
    maxLevel: 50,
    requirement: {
      mode: 'AND',
      criteria: [{ criteriaId: 'Level', operator: '>=', criterion: 235 }],
    },
    costResources: ['Phalanxite Bar', 'Gold Coin'],
  },
  {
    id: 'w3_galactic_rainbow_chance',
    anchor: 'Upgrades_W3_GalacticRainbowChance',
    world: 3,
    effects: [
      { stat: 'Galactic Rainbow Chance', operator: '+', value: 0.1, unit: '%' },
    ],
    maxLevel: 50,
    requirement: {
      mode: 'AND',
      criteria: [{ criteriaId: 'Level', operator: '>=', criterion: 240 }],
    },
    costResources: ['Guardium Bar', 'Gold Coin'],
  },
  {
    id: 'w3_pickaxe_and_bomb_damage',
    anchor: 'Upgrades_W3_PickaxeAndBombDamage',
    world: 3,
    effects: [
      { stat: 'Pickaxe Damage', operator: '+', value: 0.06, unit: 'x' },
      { stat: 'Bomb Damage', operator: '+', value: 0.06, unit: 'x' },
    ],
    maxLevel: 50,
    requirement: {
      mode: 'AND',
      criteria: [{ criteriaId: 'Level', operator: '>=', criterion: 245 }],
    },
    costResources: ['Cognite Bar', 'Gold Coin'],
  },
  {
    id: 'w3_golden_ore_multi',
    anchor: 'Upgrades_W3_GoldenOreMulti',
    world: 3,
    effects: [{ stat: 'Golden Ore Multi', operator: '+', value: 2, unit: '%' }],
    maxLevel: 50,
    requirement: {
      mode: 'AND',
      criteria: [{ criteriaId: 'Level', operator: '>=', criterion: 250 }],
    },
    costResources: ['Telophite Bar', 'Gold Coin'],
  },
  {
    id: 'w3_star_supergiant_chance',
    anchor: 'Upgrades_W3_StarSupergiantChance',
    world: 3,
    effects: [
      { stat: 'Star Supergiant Chance', operator: '+', value: 0.1, unit: '%' },
    ],
    maxLevel: 50,
    requirement: {
      mode: 'AND',
      criteria: [{ criteriaId: 'Level', operator: '>=', criterion: 255 }],
    },
    costResources: ['Steamstone Bar', 'Gold Coin'],
  },
  {
    id: 'w3_base_game_speed',
    anchor: 'Upgrades_W3_BaseGameSpeed',
    world: 3,
    effects: [
      { stat: 'Base Game Speed', operator: '+', value: 0.1, unit: '%' },
    ],
    maxLevel: 50,
    requirement: {
      mode: 'AND',
      criteria: [{ criteriaId: 'Level', operator: '>=', criterion: 260 }],
    },
    costResources: ['Equinine Bar', 'Gold Coin'],
  },
  {
    id: 'w3_fishing_drone_base_power',
    anchor: 'Upgrades_W3_FishingDroneBasePower',
    world: 3,
    effects: [
      { stat: 'Fishing Drone Base Power', operator: '+', value: 0.1, unit: '' },
    ],
    maxLevel: 50,
    requirement: {
      mode: 'AND',
      criteria: [{ criteriaId: 'Level', operator: '>=', criterion: 265 }],
    },
    costResources: ['Dynamite Bar', 'Gold Coin'],
  },
  {
    id: 'w3_fuel_duration',
    anchor: 'Upgrades_W3_FuelDuration',
    world: 3,
    effects: [{ stat: 'Fuel Duration', operator: '+', value: 0.15, unit: '%' }],
    maxLevel: 50,
    requirement: {
      mode: 'AND',
      criteria: [{ criteriaId: 'Level', operator: '>=', criterion: 270 }],
    },
    costResources: ['Genevium Bar', 'Gold Coin'],
  },
  {
    id: 'w3_super_star_supergiant_multi',
    anchor: 'Upgrades_W3_SuperStarSupergiantMulti',
    world: 3,
    effects: [
      {
        stat: 'Super Star Supergiant Multi',
        operator: '+',
        value: 0.2,
        unit: '%',
      },
    ],
    maxLevel: 50,
    requirement: {
      mode: 'AND',
      criteria: [{ criteriaId: 'Level', operator: '>=', criterion: 275 }],
    },
    costResources: ['Manhattite Bar', 'Gold Coin'],
  },
  {
    id: 'w3_rainbow_vein_multi',
    anchor: 'Upgrades_W3_RainbowVeinMulti',
    world: 3,
    effects: [
      { stat: 'Rainbow Vein Multi', operator: '+', value: 2, unit: '%' },
    ],
    maxLevel: 50,
    requirement: {
      mode: 'AND',
      criteria: [{ criteriaId: 'Level', operator: '>=', criterion: 280 }],
    },
    costResources: ['Rationium Bar', 'Gold Coin'],
  },
  {
    id: 'w3_pet_skin_level_up_chance',
    anchor: 'Upgrades_W3_PetSkinLevelUpChance',
    world: 3,
    effects: [
      {
        stat: 'Pet Skin Level Up Chance',
        operator: '+',
        value: 0.1,
        unit: '%',
      },
    ],
    maxLevel: 50,
    requirement: {
      mode: 'AND',
      criteria: [{ criteriaId: 'Level', operator: '>=', criterion: 285 }],
    },
    costResources: ['Vaporium Bar', 'Gold Coin'],
  },
  {
    id: 'w3_polychrome_ore_card_multi',
    anchor: 'Upgrades_W3_PolychromeOreCardMulti',
    world: 3,
    effects: [
      {
        stat: 'Polychrome Ore Card Multi',
        operator: '+',
        value: 0.05,
        unit: 'x',
      },
    ],
    maxLevel: 50,
    requirement: {
      mode: 'AND',
      criteria: [{ criteriaId: 'Level', operator: '>=', criterion: 290 }],
    },
    costResources: ['Palmite Bar', 'Gold Coin'],
  },
  {
    id: 'w3_100x_craft_chance',
    anchor: 'Upgrades_W3_100xCraftChance',
    world: 3,
    effects: [
      { stat: '100x Craft Chance', operator: '+', value: 0.03, unit: '%' },
    ],
    maxLevel: 50,
    requirement: {
      mode: 'AND',
      criteria: [{ criteriaId: 'Level', operator: '>=', criterion: 295 }],
    },
    costResources: ['Ransomite Bar', 'Gold Coin'],
  },
  {
    id: 'w3_freebie_timer',
    anchor: 'Upgrades_W3_FreebieTimer',
    world: 3,
    effects: [{ stat: 'Freebie Timer', operator: '+', value: -1, unit: 's' }],
    maxLevel: 50,
    requirement: {
      mode: 'AND',
      criteria: [{ criteriaId: 'Level', operator: '>=', criterion: 300 }],
    },
    costResources: ['MVPD-1988 Bar', 'Gold Coin'],
  },
  {
    id: 'w4_pickaxe_damage',
    anchor: 'Upgrades_W4_PickaxeDamage',
    world: 4,
    effects: [{ stat: 'Pickaxe Damage', operator: '+', value: 0.1, unit: 'x' }],
    maxLevel: 50,
    requirement: {
      mode: 'AND',
      criteria: [{ criteriaId: 'Level', operator: '>=', criterion: 305 }],
    },
    costResources: ['Chronite Bar', 'Gold Coin'],
  },
  {
    id: 'w4_bomb_damage',
    anchor: 'Upgrades_W4_BombDamage',
    world: 4,
    effects: [{ stat: 'Bomb Damage', operator: '+', value: 0.1, unit: 'x' }],
    maxLevel: 50,
    requirement: {
      mode: 'AND',
      criteria: [{ criteriaId: 'Level', operator: '>=', criterion: 310 }],
    },
    costResources: ['Hattium Bar', 'Gold Coin'],
  },
  {
    id: 'w4_galactic_rainbow_chance',
    anchor: 'Upgrades_W4_GalacticRainbowChance',
    world: 4,
    effects: [
      {
        stat: 'Galactic Rainbow Chance',
        operator: '+',
        value: 0.15,
        unit: '%',
      },
    ],
    maxLevel: 50,
    requirement: {
      mode: 'AND',
      criteria: [{ criteriaId: 'Level', operator: '>=', criterion: 315 }],
    },
    costResources: ['Pishalvite Bar', 'Gold Coin'],
  },
  {
    id: 'w4_vein_income_multiplier',
    anchor: 'Upgrades_W4_VeinIncomeMultiplier',
    world: 4,
    effects: [
      { stat: 'Vein Income Multiplier', operator: '+', value: 0.45, unit: '%' },
    ],
    maxLevel: 50,
    requirement: {
      mode: 'AND',
      criteria: [{ criteriaId: 'Level', operator: '>=', criterion: 320 }],
    },
    costResources: ['Teatimium Bar', 'Gold Coin'],
  },
  {
    id: 'w4_star_supergiant_multi',
    anchor: 'Upgrades_W4_StarSupergiantMulti',
    world: 4,
    effects: [
      { stat: 'Star Supergiant Multi', operator: '+', value: 0.3, unit: '%' },
    ],
    maxLevel: 50,
    requirement: {
      mode: 'AND',
      criteria: [{ criteriaId: 'Level', operator: '>=', criterion: 325 }],
    },
    costResources: ['Rumium Bar', 'Gold Coin'],
  },
  {
    id: 'w4_rainbow_portal_multi',
    anchor: 'Upgrades_W4_RainbowPortalMulti',
    world: 4,
    effects: [
      { stat: 'Rainbow Portal Multi', operator: '+', value: 0.5, unit: '%' },
    ],
    maxLevel: 50,
    requirement: {
      mode: 'AND',
      criteria: [{ criteriaId: 'Level', operator: '>=', criterion: 330 }],
    },
    costResources: ['Anchorium Bar', 'Gold Coin'],
  },
  {
    id: 'w4_lootfrog_loot_multi',
    anchor: 'Upgrades_W4_LootfrogLootMulti',
    world: 4,
    effects: [
      { stat: 'Lootfrog Loot Multi', operator: '+', value: 0.4, unit: '%' },
    ],
    maxLevel: 50,
    requirement: {
      mode: 'AND',
      criteria: [{ criteriaId: 'Level', operator: '>=', criterion: 335 }],
    },
    costResources: ['Mateyum Bar', 'Gold Coin'],
  },
  {
    id: 'w4_super_stonks_chance',
    anchor: 'Upgrades_W4_SuperStonksChance',
    world: 4,
    effects: [
      { stat: 'Super Stonks Chance', operator: '+', value: 0.02, unit: '%' },
    ],
    maxLevel: 50,
    requirement: {
      mode: 'AND',
      criteria: [{ criteriaId: 'Level', operator: '>=', criterion: 340 }],
    },
    costResources: ['Hookite Bar', 'Gold Coin'],
  },
  {
    id: 'w4_pickaxe_and_bomb_damage_1',
    anchor: 'Upgrades_W4_PickaxeAndBombDamage_1',
    world: 4,
    effects: [
      { stat: 'Pickaxe Damage', operator: '+', value: 0.08, unit: 'x' },
      { stat: 'Bomb Damage', operator: '+', value: 0.08, unit: 'x' },
    ],
    maxLevel: 50,
    requirement: {
      mode: 'AND',
      criteria: [{ criteriaId: 'Level', operator: '>=', criterion: 345 }],
    },
    costResources: ['Carpetite Bar', 'Gold Coin'],
  },
  {
    id: 'w4_golden_void_portal_chance',
    anchor: 'Upgrades_W4_GoldenVoidPortalChance',
    world: 4,
    effects: [
      {
        stat: 'Golden Void Portal Chance',
        operator: '+',
        value: 0.1,
        unit: '%',
      },
    ],
    maxLevel: 50,
    requirement: {
      mode: 'AND',
      criteria: [{ criteriaId: 'Level', operator: '>=', criterion: 350 }],
    },
    costResources: ['Djinnium Bar', 'Gold Coin'],
  },
  {
    id: 'w4_prismatic_floor_chance',
    anchor: 'Upgrades_W4_PrismaticFloorChance',
    world: 4,
    effects: [
      { stat: 'Prismatic Floor Chance', operator: '+', value: 0.1, unit: '%' },
    ],
    maxLevel: 50,
    requirement: {
      mode: 'AND',
      criteria: [{ criteriaId: 'Level', operator: '>=', criterion: 355 }],
    },
    costResources: ['Sinbadium Bar', 'Gold Coin'],
  },
  {
    id: 'w4_prismatic_floor_multi',
    anchor: 'Upgrades_W4_PrismaticFloorMulti',
    world: 4,
    effects: [
      { stat: 'Prismatic Floor Multi', operator: '+', value: 0.5, unit: '%' },
    ],
    maxLevel: 50,
    requirement: {
      mode: 'AND',
      criteria: [{ criteriaId: 'Level', operator: '>=', criterion: 360 }],
    },
    costResources: ['Turbanite Bar', 'Gold Coin'],
  },
  {
    id: 'w4_pickaxe_and_bomb_damage_2',
    anchor: 'Upgrades_W4_PickaxeAndBombDamage_2',
    world: 4,
    effects: [
      { stat: 'Pickaxe Damage', operator: '+', value: 0.1, unit: 'x' },
      { stat: 'Bomb Damage', operator: '+', value: 0.1, unit: 'x' },
    ],
    maxLevel: 50,
    requirement: {
      mode: 'AND',
      criteria: [{ criteriaId: 'Level', operator: '>=', criterion: 365 }],
    },
    costResources: ['Carriagum Bar', 'Gold Coin'],
  },
  {
    id: 'w4_big_frog_chance',
    anchor: 'Upgrades_W4_BigFrogChance',
    world: 4,
    effects: [
      { stat: 'Big Frog Chance', operator: '+', value: 0.02, unit: '%' },
    ],
    maxLevel: 50,
    requirement: {
      mode: 'AND',
      criteria: [{ criteriaId: 'Level', operator: '>=', criterion: 370 }],
    },
    costResources: ['Crystal-Rose Bar', 'Gold Coin'],
  },
  {
    id: 'w4_rainbow_floor_multi',
    anchor: 'Upgrades_W4_RainbowFloorMulti',
    world: 4,
    effects: [
      { stat: 'Rainbow Floor Multi', operator: '+', value: 0.15, unit: '%' },
    ],
    maxLevel: 50,
    requirement: {
      mode: 'AND',
      criteria: [{ criteriaId: 'Level', operator: '>=', criterion: 375 }],
    },
    costResources: ['Frogstone Bar', 'Gold Coin'],
  },
  {
    id: 'w4_void_portal_chance',
    anchor: 'Upgrades_W4_VoidPortalChance',
    world: 4,
    effects: [
      { stat: 'Void Portal Chance', operator: '+', value: 0.1, unit: '%' },
    ],
    maxLevel: 50,
    requirement: {
      mode: 'AND',
      criteria: [{ criteriaId: 'Level', operator: '>=', criterion: 380 }],
    },
    costResources: ['Slipperite Bar', 'Gold Coin'],
  },
  {
    id: 'w4_star_radiant_chance',
    anchor: 'Upgrades_W4_StarRadiantChance',
    world: 4,
    effects: [
      { stat: 'Star Radiant Chance', operator: '+', value: 0.08, unit: '%' },
    ],
    maxLevel: 50,
    requirement: {
      mode: 'AND',
      criteria: [{ criteriaId: 'Level', operator: '>=', criterion: 385 }],
    },
    costResources: ['Jellystone Bar', 'Gold Coin'],
  },
  {
    id: 'w4_galactic_floor_multi',
    anchor: 'Upgrades_W4_GalacticFloorMulti',
    world: 4,
    effects: [
      { stat: 'Galactic Floor Multi', operator: '+', value: 0.2, unit: '%' },
    ],
    maxLevel: 50,
    requirement: {
      mode: 'AND',
      criteria: [{ criteriaId: 'Level', operator: '>=', criterion: 390 }],
    },
    costResources: ['Lollipopite Bar', 'Gold Coin'],
  },
  {
    id: 'w4_ultra_stonks_chance',
    anchor: 'Upgrades_W4_UltraStonksChance',
    world: 4,
    effects: [
      { stat: 'Ultra Stonks Chance', operator: '+', value: 0.03, unit: '%' },
    ],
    maxLevel: 50,
    requirement: {
      mode: 'AND',
      criteria: [{ criteriaId: 'Level', operator: '>=', criterion: 395 }],
    },
    costResources: ['Mintium Bar', 'Gold Coin'],
  },
  {
    id: 'w4_all_void_portal_multis',
    anchor: 'Upgrades_W4_AllVoidPortalMultis',
    world: 4,
    effects: [
      { stat: 'All Void Portal Multis', operator: '+', value: 0.1, unit: '%' },
    ],
    maxLevel: 50,
    requirement: {
      mode: 'AND',
      criteria: [{ criteriaId: 'Level', operator: '>=', criterion: 400 }],
    },
    costResources: ['Neopolium Bar', 'Gold Coin'],
  },
] as const satisfies readonly WorldUpgrade[];

export type WorldUpgradeId = (typeof worldUpgrades)[number]['id'];
