import type { WikiSource } from '../schema/source';
import type {
  EventBundle,
  FoundersBundle,
  FreebieConstants,
  GemPack,
  GemUpgrade,
  GemUpgradeCapSources,
  GiftMultiplier,
  GiftRoll,
  GiftStackableRoll,
  Perk,
  PerkBundle,
  PriceItem,
  ResourcePack,
  ValuePack,
} from './schema';

// Extracted from the Store article. Small tables were typed in and checked against the page text.

export const source = {
  page: 'Store',
  revid: 31921,
  permalink: 'https://shminer.miraheze.org/w/index.php?oldid=31921',
  fetched: '2026-11-28',
  gameVersion: '2.2.23',
} as const satisfies WikiSource;

/** Freebie Pack defaults and the F2P / IAP maxima the page states (chances in %). */
export const freebieConstants = {
  cooldownSeconds: 600,
  minCooldownSecondsF2p: 364,
  minCooldownSecondsIap: 304,
  bankedBase: 2,
  bankedMaxF2p: 184,
  bankedMaxIap: 304,
  gemsBase: 5,
  gemsMaxF2p: 86,
  gemsMaxIap: 116,
  itemChests: 1,
  relicChestChance: 10,
  skillBitChance: 10,
  skillBitsPerSkillPoint: 10,
  instantRefreshMaxF2p: 6,
  instantRefreshMaxIap: 7,
  jackpotMaxF2p: 11,
  jackpotMaxIap: 17,
  jackpotRolls: 5,
  treasureHunterRelicChestsPerPercent: 250,
  stonksChance: 1,
  stonksGems: 200,
  stonksItemChests: 20,
  stonksRelicChests: 10,
  superStonksMultiplier: 2,
  ultraStonksMultiplier: 25,
  maxGiftLootMultiplier: 1500,
} satisfies FreebieConstants;

/** Value packs in store order (newest first); `vipPoints` null where the page has ???. */
export const valuePacks = [
  {
    id: 'spellslinger_bundle',
    name: 'Spellslinger Bundle!',
    contents: [
      { resource: 'Frogurt', amount: 25 },
      { resource: 'Divine Chests', amount: 1 },
      { resource: 'Gems', amount: 5250 },
      { resource: 'Relic Chests', amount: 425 },
    ],
    effects: [
      { stat: 'Spell Duration', operator: '+', value: 10, unit: '%' },
      { stat: 'Spell Level Up Chance', operator: '+', value: 10, unit: '%' },
      { stat: 'All Spell Power', operator: '+', value: 5, unit: '%' },
    ],
    specials: [],
    vipPoints: null,
  },
  {
    id: 'stargazing_radiant_bundle',
    name: 'Stargazing Radiant Bundle!',
    contents: [
      { resource: 'Cosmic Candy', amount: 25 },
      { resource: 'Divine Chests', amount: 1 },
      { resource: 'Gems', amount: 5250 },
      { resource: 'Relic Chests', amount: 425 },
    ],
    effects: [
      { stat: 'All Radiant Multis', operator: '+', value: 5, unit: '%' },
      { stat: 'Radiant Star Chance', operator: '+', value: 2, unit: '%' },
      { stat: 'Radiant Super Star Chance', operator: '+', value: 2, unit: '%' },
    ],
    specials: [],
    unlock: 'Radiant Star Chance >= 1%',
    vipPoints: null,
  },
  {
    id: 'arcanist_bundle',
    name: 'Arcanist Bundle!',
    contents: [
      { resource: 'Divine Chests', amount: 1 },
      { resource: 'Gems', amount: 5250 },
      { resource: 'Relic Chests', amount: 425 },
    ],
    effects: [
      { stat: 'Essence Shiny Chance', operator: '+', value: 2, unit: '%' },
      { stat: 'Essence Brittle Chance', operator: '+', value: 2, unit: '%' },
      { stat: 'Rune Craft Multi', operator: '+', value: 10, unit: '%' },
      { stat: 'Wizard Loot Multi', operator: '+', value: 10, unit: '%' },
    ],
    specials: [],
    unlock: 'Obelisk Level 70',
    vipPoints: null,
  },
  {
    id: 'omniportal_bundle',
    name: 'Omniportal Bundle!',
    contents: [
      { resource: 'Divine Chests', amount: 1 },
      { resource: 'Gems', amount: 5250 },
      { resource: 'Relic Chests', amount: 425 },
    ],
    effects: [
      { stat: 'Galactic Portal Chance', operator: '+', value: 2, unit: '%' },
      { stat: 'Rainbow Portal Chance', operator: '+', value: 2, unit: '%' },
      { stat: 'Golden Portal Chance', operator: '+', value: 2, unit: '%' },
      { stat: 'All Void Portal Multis', operator: '+', value: 2, unit: '%' },
    ],
    specials: [],
    unlock: 'Galactic Portal Chance >= 1%',
    vipPoints: null,
  },
  {
    id: 'three_quarter_bundle',
    name: 'Three Quarter Bundle!',
    contents: [
      { resource: 'Divine Chests', amount: 1 },
      { resource: 'Gems', amount: 5250 },
      { resource: 'Relic Chests', amount: 425 },
    ],
    effects: [
      { stat: 'Freebie Banked Cap', operator: '', value: 1.1, unit: 'x' },
      { stat: 'Lootbug Banked Cap', operator: '', value: 1.1, unit: 'x' },
      { stat: 'Bomb Recharge Rate', operator: '', value: 1.1, unit: 'x' },
      { stat: 'Poly Star Multi', operator: '', value: 1.1, unit: 'x' },
    ],
    specials: [],
    unlock: 'Game Completion >= 75%',
    vipPoints: null,
  },
  {
    id: 'ascension_bundle',
    name: 'Ascension Bundle!',
    contents: [
      { resource: 'Divine Chests', amount: 1 },
      { resource: 'Gems', amount: 5250 },
      { resource: 'Relic Chests', amount: 425 },
    ],
    effects: [
      { stat: 'Archaeology Exp', operator: '', value: 1.15, unit: 'x' },
      { stat: 'Crosshair Auto-Tap', operator: '+', value: 5, unit: '%' },
      { stat: 'Loot Mod Chance', operator: '+', value: 2, unit: '%' },
      { stat: 'Loot Mod Gain', operator: '+', value: 10, unit: '%' },
    ],
    specials: [],
    unlock: 'Obelisk 66',
    vipPoints: null,
  },
  {
    id: 'half_way_bundle',
    name: 'Half Way Bundle!',
    contents: [
      { resource: 'Divine Chests', amount: 1 },
      { resource: 'Gems', amount: 4250 },
      { resource: 'Relic Chests', amount: 325 },
    ],
    effects: [
      { stat: 'Rainbow Floor Multi', operator: '', value: 1.1, unit: 'x' },
      { stat: 'Novagiant Combo Multi', operator: '', value: 1.1, unit: 'x' },
      { stat: 'Fishing Rod Multi', operator: '', value: 1.1, unit: 'x' },
      { stat: 'Gems From Freebie', operator: '+', value: 2, unit: '' },
    ],
    specials: [],
    unlock: '50% completion',
    vipPoints: null,
  },
  {
    id: 'permanent_drone_bundle',
    name: 'Unlocks Permanent Drone!',
    contents: [
      { resource: 'Gems', amount: 100 },
      { resource: 'Item Chests', amount: 10 },
      { resource: 'Relic Chests', amount: 5 },
    ],
    effects: [],
    specials: ['unlocks_permanent_drone'],
    unlock: null,
    vipPoints: null,
    gemUnlockAlternative: true,
  },
  {
    id: 'mega_bomb_bundle',
    name: 'Unlocks MEGABOMB!',
    contents: [
      { resource: 'Gems', amount: 225 },
      { resource: 'Item Chests', amount: 20 },
      { resource: 'Relic Chests', amount: 10 },
    ],
    effects: [],
    specials: ['unlocks_megabomb'],
    unlock: null,
    vipPoints: null,
    gemUnlockAlternative: true,
  },
  {
    id: 'transmuter_bomb_bundle',
    name: 'Unlocks Transmuter Bomb!',
    contents: [
      { resource: 'Gems', amount: 425 },
      { resource: 'Item Chests', amount: 40 },
      { resource: 'Relic Chests', amount: 20 },
    ],
    effects: [],
    specials: ['unlocks_transmuter_bomb'],
    unlock: null,
    vipPoints: null,
    gemUnlockAlternative: true,
  },
  {
    id: 'battery_bomb_bundle',
    name: 'Unlocks Battery Bomb!',
    contents: [
      { resource: 'Gems', amount: 875 },
      { resource: 'Item Chests', amount: 85 },
      { resource: 'Relic Chests', amount: 40 },
    ],
    effects: [],
    specials: ['unlocks_battery_bomb'],
    unlock: null,
    vipPoints: null,
    gemUnlockAlternative: true,
  },
  {
    id: 'skill_surge_bundle',
    name: 'Skill Surge Bundle!',
    contents: [
      { resource: 'Skill Points', amount: 20 },
      { resource: 'Gems', amount: 1050 },
      { resource: 'Item Chests', amount: 100 },
      { resource: 'Relic Chests', amount: 50 },
    ],
    effects: [
      {
        stat: 'Freebie Pack Skill Bit Chance',
        operator: '+',
        value: 1,
        unit: '%',
      },
    ],
    specials: [],
    unlock: null,
    vipPoints: 160,
  },
  {
    id: 'investment_bundle',
    name: 'Investment Package!',
    contents: [
      { resource: 'Gems', amount: 2150 },
      { resource: 'Item Chests', amount: 175 },
      { resource: 'Relic Chests', amount: 100 },
    ],
    effects: [
      { stat: 'Freebie Jackpot Chance', operator: '+', value: 5, unit: '%' },
    ],
    specials: [],
    unlock: null,
    vipPoints: 320,
  },
  {
    id: 'progression_booster_bundle',
    name: 'Progression Booster Bundle!',
    contents: [
      { resource: 'Divine Chests', amount: 1 },
      { resource: 'Gems', amount: 3750 },
      { resource: 'Relic Chests', amount: 275 },
    ],
    effects: [
      { stat: 'Golden Floor Multi', operator: '', value: 1.2, unit: 'x' },
      { stat: 'Vein Income Multi', operator: '', value: 1.15, unit: 'x' },
      { stat: 'Bomb Recharge', operator: '', value: 1.1, unit: 'x' },
      { stat: 'Triple Star Chance', operator: '', value: 5, unit: '%' },
    ],
    specials: [],
    unlock: 'Obelisk 30',
    vipPoints: 560,
  },
  {
    id: 'gotta_go_fast_bundle',
    name: 'Gotta Go Fast Bundle!',
    contents: [
      { resource: 'Blue Cow', amount: 100 },
      { resource: 'Mythic Chests', amount: 4 },
      { resource: 'Gems', amount: 4250 },
      { resource: 'Relic Chests', amount: 325 },
    ],
    effects: [{ stat: 'Game Speed', operator: '+', value: 10, unit: '%' }],
    specials: [],
    unlock: null,
    vipPoints: 560,
  },
  {
    id: 'bomber_extraordinaire_bundle',
    name: 'Bomber Extraordinaire Bundle!',
    contents: [
      { resource: 'Divine Chests', amount: 1 },
      { resource: 'Gems', amount: 3750 },
      { resource: 'Relic Chests', amount: 275 },
    ],
    effects: [
      { stat: 'Bomb Recharge Rate', operator: '', value: 1.1, unit: 'x' },
      { stat: 'Bomb Capacity', operator: '', value: 1.1, unit: 'x' },
      { stat: 'Plenty Bomb Multi', operator: '+', value: 5, unit: 'x' },
      { stat: 'Transmuter Multi', operator: '+', value: 10, unit: 'x' },
    ],
    specials: [],
    unlock: 'Obelisk 30',
    vipPoints: 560,
  },
  {
    id: 'stargazing_supernova_bundle',
    name: 'Stargazing Supernova Bundle!',
    contents: [
      { resource: 'Mythic Chests', amount: 4 },
      { resource: 'Gems', amount: 3650 },
      { resource: 'Relic Chests', amount: 255 },
    ],
    effects: [
      { stat: 'All Supernova Chances', operator: '+', value: 3, unit: '%' },
      { stat: 'All Supernova Multis', operator: '', value: 1.1, unit: 'x' },
      { stat: 'Triple Star Chance', operator: '+', value: 3, unit: '%' },
      { stat: 'Triple Super Star Chance', operator: '+', value: 3, unit: '%' },
    ],
    specials: [],
    unlock: 'Obelisk 23',
    vipPoints: 560,
  },
  {
    id: 'archaeology_bundle',
    name: 'Archaeology Bundle!',
    contents: [
      { resource: 'Idol Tokens', amount: 30 },
      { resource: 'Mythic Chests', amount: 4 },
      { resource: 'Gems', amount: 3750 },
      { resource: 'Relic Chests', amount: 275 },
    ],
    effects: [
      { stat: 'Fragment Gain', operator: '', value: 1.25, unit: 'x' },
      { stat: 'Gem from Freebie Pack', operator: '+', value: 1, unit: '' },
    ],
    specials: [],
    unlock: 'Obelisk 30',
    vipPoints: 560,
  },
  {
    id: 'baller_skin_bundle',
    name: 'Baller Skin Bundle!',
    contents: [
      { resource: 'Divine Chests', amount: 1 },
      { resource: 'Gems', amount: 4000 },
      { resource: 'Relic Chests', amount: 285 },
    ],
    effects: [
      { stat: 'Ore Sell Price', operator: '', value: 2, unit: 'x' },
      { stat: 'Gems From Freebie', operator: '+', value: 3, unit: '' },
    ],
    specials: ['unlocks_the_baller_miner_bag_skins'],
    unlock: null,
    vipPoints: 560,
  },
  {
    id: 'golden_lootbug_bundle',
    name: 'Golden Lootbug Bundle!',
    contents: [
      { resource: 'Mythic Chests', amount: 4 },
      { resource: 'Gems', amount: 3750 },
      { resource: 'Relic Chests', amount: 255 },
    ],
    effects: [
      { stat: 'Golden Lootbug Chance', operator: '', value: 20, unit: '%' },
    ],
    specials: ['golden_lootbugs_reduce_gem_cost_to_0'],
    unlock: null,
    vipPoints: 560,
  },
  {
    id: 'capitalist_bundle',
    name: 'Capitalist Bundle!',
    contents: [
      { resource: 'Divine Chests', amount: 1 },
      { resource: 'Gems', amount: 4250 },
      { resource: 'Relic Chests', amount: 325 },
    ],
    effects: [
      { stat: 'Gems from Freebie Pack', operator: '+', value: 2, unit: '' },
      {
        stat: 'Freebie Bonus Relic Chance',
        operator: '+',
        value: 15,
        unit: '%',
      },
    ],
    specials: [],
    unlock: 'Obelisk 19',
    vipPoints: 560,
  },
  {
    id: 'vein_extractor_bundle',
    name: 'Vein Extractor Bundle!',
    contents: [
      { resource: 'Mythic Chests', amount: 4 },
      { resource: 'Gems', amount: 3250 },
      { resource: 'Relic Chests', amount: 225 },
    ],
    effects: [
      { stat: 'Vein Income Multi', operator: '', value: 1.15, unit: 'x' },
      { stat: 'Golden Vein Chance', operator: '+', value: 5, unit: '%' },
      { stat: 'Rainbow Vein Chance', operator: '+', value: 2, unit: '%' },
      { stat: 'Golden Vein Multi', operator: '', value: 1.25, unit: 'x' },
    ],
    specials: [],
    unlock: 'Obelisk 19',
    vipPoints: 560,
  },
  {
    id: 'bankers_bundle',
    name: "Banker's Bundle!",
    contents: [
      { resource: 'Mythic Chests', amount: 4 },
      { resource: 'Gems', amount: 3650 },
      { resource: 'Relic Chests', amount: 255 },
    ],
    effects: [
      { stat: 'Banked Freebie Cap', operator: '+', value: 3, unit: '' },
      { stat: 'Banked Lootbug Cap', operator: '+', value: 3, unit: '' },
      { stat: 'Gems from Freebie', operator: '+', value: 1, unit: '' },
      { stat: 'Freebie Jackpot Chance', operator: '+', value: 1, unit: '%' },
    ],
    specials: [],
    unlock: null,
    vipPoints: 560,
  },
  {
    id: 'pet_trainer_bundle',
    name: 'Pet Trainer Bundle!',
    contents: [
      { resource: 'Mythic Chests', amount: 4 },
      { resource: 'Gems', amount: 3250 },
      { resource: 'Relic Chests', amount: 225 },
    ],
    effects: [
      { stat: 'Pet Level Up Chance', operator: '', value: 1.2, unit: 'x' },
      { stat: 'Vein Spawn Rate', operator: '', value: 1.1, unit: 'x' },
      { stat: 'Experience Gain', operator: '', value: 2, unit: 'x' },
      { stat: 'Rainbow Floor Chance', operator: '+', value: 1, unit: '%' },
    ],
    specials: [],
    unlock: 'Obelisk 17',
    vipPoints: 560,
  },
  {
    id: 'gift_lovers_bundle',
    name: 'Gift Lovers Bundle!',
    contents: [
      { resource: 'Gifts', amount: 150 },
      { resource: 'Divine Chests', amount: 1 },
      { resource: 'Gems', amount: 4550 },
      { resource: 'Relic Chests', amount: 355 },
    ],
    effects: [],
    specials: [],
    unlock: 'Opened at least 100 Gifts',
    vipPoints: 560,
  },
  {
    id: 'double_divine_bundle',
    name: 'Double Divine Bundle!',
    contents: [
      { resource: 'Divine Chests', amount: 2 },
      { resource: 'Mythic Chests', amount: 4 },
      { resource: 'Gems', amount: 4250 },
      { resource: 'Relic Chests', amount: 285 },
    ],
    effects: [],
    specials: [],
    unlock: null,
    vipPoints: 560,
  },
  {
    id: 'divine_chest_bundle',
    name: 'Divine Chest Bundle!',
    contents: [
      { resource: 'Divine Chests', amount: 1 },
      { resource: 'Mythic Chests', amount: 4 },
      { resource: 'Gems', amount: 3750 },
      { resource: 'Relic Chests', amount: 250 },
    ],
    effects: [],
    specials: [],
    unlock: null,
    vipPoints: 560,
  },
  {
    id: 'skill_points_galore_bundle',
    name: 'Skill Points Galore!',
    contents: [
      { resource: 'Skill Points', amount: 100 },
      { resource: 'Mythic Chests', amount: 4 },
      { resource: 'Gems', amount: 3550 },
      { resource: 'Relic Chests', amount: 215 },
    ],
    effects: [],
    specials: [],
    unlock: 'Obelisk 4',
    vipPoints: 560,
  },
  {
    id: 'bigger_bankers_bundle',
    name: "Bigger Banker's Bundle!",
    contents: [
      { resource: 'Divine Chests', amount: 1 },
      { resource: 'Gems', amount: 4250 },
      { resource: 'Relic Chests', amount: 285 },
    ],
    effects: [
      { stat: 'Banked Freebie Cap', operator: '+', value: 5, unit: '' },
      { stat: 'Banked Lootbug Cap', operator: '+', value: 5, unit: '' },
      { stat: 'Gems from Freebie', operator: '+', value: 1, unit: '' },
      { stat: 'Freebie Instant Refresh', operator: '+', value: 1, unit: '%' },
    ],
    specials: [],
    unlock: null,
    vipPoints: 560,
  },
  {
    id: 'singularity_bundle',
    name: 'Singularity Bundle!',
    contents: [
      { resource: 'Divine Chests', amount: 1 },
      { resource: 'Gems', amount: 5250 },
      { resource: 'Relic Chests', amount: 425 },
    ],
    effects: [
      { stat: 'All Star Multi', operator: '', value: 1.1, unit: 'x' },
      { stat: 'Star Supergiant Chance', operator: '+', value: 3, unit: '%' },
      { stat: 'Novagiant Multi', operator: '', value: 1.1, unit: 'x' },
      { stat: 'Super Star 10x Chance', operator: '+', value: 3, unit: '%' },
    ],
    specials: [],
    unlock: 'Obelisk 60',
    vipPoints: 560,
  },
  {
    id: 'void_overdrive_bundle',
    name: 'Void Overdrive Bundle!',
    contents: [
      { resource: 'Divine Chests', amount: 1 },
      { resource: 'Gems', amount: 5250 },
      { resource: 'Relic Chests', amount: 425 },
    ],
    effects: [
      { stat: 'Void Base Multi', operator: '', value: 1.1, unit: 'x' },
      { stat: 'Golden Portal Multi', operator: '', value: 1.1, unit: 'x' },
      { stat: 'Golden Portal Chance', operator: '+', value: 2, unit: '%' },
      { stat: 'Fuel Duration', operator: '', value: 1.1, unit: 'x' },
    ],
    specials: [],
    unlock: 'Golden Void Portal Chance >= 1%',
    vipPoints: null,
  },
  {
    id: 'frog_frenzy_bundle',
    name: 'Frog Frenzy Bundle!',
    contents: [
      { resource: 'Frogspawn', amount: 15 },
      { resource: 'Divine Chests', amount: 1 },
      { resource: 'Gems', amount: 5250 },
      { resource: 'Relic Chests', amount: 425 },
    ],
    effects: [
      { stat: 'Lootfrog Loot Multi', operator: 'x', value: 1.2, unit: '' },
      { stat: 'Triple Frog Chance', operator: '+', value: 3, unit: '%' },
      { stat: 'Frog Capacity', operator: '+', value: 2, unit: '' },
    ],
    specials: [],
    unlock: 'Black Hole 1',
    vipPoints: 560,
  },
  {
    id: 'legendary_hauler_bundle',
    name: 'Legendary Hauler Bundle!',
    contents: [
      { resource: 'Sushi', amount: 500 },
      { resource: 'Divine Chests', amount: 1 },
      { resource: 'Gems', amount: 5250 },
      { resource: 'Relic Chests', amount: 425 },
    ],
    effects: [
      { stat: '5x Fishing Tick Chance', operator: '+', value: 3, unit: '%' },
      { stat: 'Fish Income Multi', operator: '', value: 1.1, unit: 'x' },
      { stat: 'Tier 2 Dock Power', operator: '', value: 1.1, unit: 'x' },
    ],
    specials: [],
    unlock: 'Tier 2 Fishing Docks Unlocked',
    vipPoints: null,
  },
  {
    id: 'chief_executive_bundle',
    name: 'Chief Executive Bundle!',
    contents: [
      { resource: 'Divine Chests', amount: 1 },
      { resource: 'Gems', amount: 5250 },
      { resource: 'Relic Chests', amount: 425 },
    ],
    effects: [
      { stat: 'Super Stonks Chance', operator: '+', value: 2, unit: '%' },
      { stat: 'Super Stonks Multi', operator: '', value: 1.15, unit: 'x' },
      { stat: 'Gems from Freebie', operator: '+', value: 4, unit: '' },
      { stat: 'Banked Freebie Cap', operator: '', value: 1.1, unit: 'x' },
    ],
    specials: [],
    unlock: 'Super Stonks Chance >= 1%',
    vipPoints: 560,
  },
  {
    id: 'polychrome_potency_bundle',
    name: 'Polychrome Potency Bundle!',
    contents: [
      { resource: 'Divine Chests', amount: 1 },
      { resource: 'Gems', amount: 4550 },
      { resource: 'Relic Chests', amount: 355 },
    ],
    effects: [
      { stat: 'Poly Ore Multi', operator: '', value: 1.15, unit: 'x' },
      { stat: 'Poly Vein Multi', operator: '', value: 1.15, unit: 'x' },
      { stat: 'Poly Star Multi', operator: '', value: 1.15, unit: 'x' },
      { stat: 'Poly Fish Multi', operator: '', value: 1.15, unit: 'x' },
    ],
    specials: [],
    unlock: 'Obelisk 37 Unlocked This Is Gonna Take A While.. skill',
    vipPoints: null,
  },
  {
    id: 'lootbug_bonanza_bundle',
    name: 'Lootbug Bonanza Bundle!',
    contents: [
      { resource: 'Divine Chests', amount: 1 },
      { resource: 'Gems', amount: 4550 },
      { resource: 'Relic Chests', amount: 355 },
    ],
    effects: [
      { stat: 'Lootbug Loot Multiplier', operator: '', value: 1.2, unit: 'x' },
      { stat: 'Banked Lootbug Capacity', operator: '+', value: 10, unit: '' },
    ],
    specials: [],
    unlock: 'Obelisk 32',
    vipPoints: 560,
  },
  {
    id: 'fishers_bundle',
    name: "Fisher's Bundle!",
    contents: [
      { resource: 'Sushi', amount: 100 },
      { resource: 'Divine Chests', amount: 1 },
      { resource: 'Gems', amount: 4500 },
      { resource: 'Relic Chests', amount: 325 },
    ],
    effects: [
      {
        stat: 'Triple Fishing Tick Chance',
        operator: '+',
        value: 10,
        unit: '%',
      },
    ],
    specials: [],
    unlock: 'Obelisk 37',
    vipPoints: 560,
  },
  {
    id: 'golden_ore_bundle',
    name: 'Golden Ore Bundle!',
    contents: [
      { resource: 'Mythic Chests', amount: 3 },
      { resource: 'Gems', amount: 3150 },
      { resource: 'Relic Chests', amount: 215 },
    ],
    effects: [
      { stat: 'Golden Ore Chance', operator: '+', value: 3, unit: '%' },
      { stat: 'Golden Ore Multiplier', operator: '', value: 1.25, unit: 'x' },
    ],
    specials: [],
    unlock: 'Requires Golden Ore Chance',
    vipPoints: 560,
  },
  {
    id: 'stargazing_supergiant_bundle',
    name: 'Stargazing Supergiant Bundle!',
    contents: [
      { resource: 'Divine Chests', amount: 1 },
      { resource: 'Gems', amount: 4125 },
      { resource: 'Relic Chests', amount: 285 },
    ],
    effects: [
      { stat: 'All Supergiant Chances', operator: '+', value: 3, unit: '%' },
      { stat: 'Supergiant Multis', operator: '', value: 1.1, unit: 'x' },
      { stat: 'Triple Star Chance', operator: '+', value: 3, unit: '%' },
      { stat: '10x Super Star Chance', operator: '+', value: 1, unit: '%' },
    ],
    specials: [],
    unlock: 'Requires Star Supergiant Chance',
    vipPoints: 560,
  },
  {
    id: 'craftmaster_bundle',
    name: 'Craftmaster Bundle!',
    contents: [
      { resource: 'Divine Chests', amount: 1 },
      { resource: 'Gems', amount: 4150 },
      { resource: 'Relic Chests', amount: 285 },
    ],
    effects: [
      { stat: '100x Craft Chance', operator: '+', value: 1, unit: '%' },
      { stat: '10x Craft Chance', operator: '+', value: 2, unit: '%' },
      { stat: 'Transmuter Multi', operator: '+', value: 5, unit: 'x' },
      { stat: 'Ore Income Multi', operator: '+', value: 5, unit: '%' },
    ],
    specials: [],
    unlock: 'Obelisk 35',
    vipPoints: 560,
  },
  {
    id: 'insider_trading_bundle',
    name: 'Insider Trading Bundle!',
    contents: [
      { resource: 'Divine Chests', amount: 1 },
      { resource: 'Gems', amount: 4550 },
      { resource: 'Relic Chests', amount: 355 },
    ],
    effects: [
      { stat: 'Stonks Freebie Multiplier', operator: '', value: 2, unit: 'x' },
      { stat: 'Banked Freebie Cap', operator: '+', value: 2, unit: '' },
    ],
    specials: [],
    unlock: 'Obelisk 34 Unlocked Stonks skill',
    vipPoints: 560,
  },
  {
    id: 'anglers_bundle',
    name: "Angler's Bundle!",
    contents: [
      { resource: 'Sushi', amount: 200 },
      { resource: 'Divine Chests', amount: 1 },
      { resource: 'Gems', amount: 4550 },
      { resource: 'Relic Chests', amount: 355 },
    ],
    effects: [
      { stat: 'Tiny Notice Chance', operator: '+', value: 6, unit: '%' },
    ],
    specials: [],
    unlock: 'Obelisk 39',
    vipPoints: 560,
  },
  {
    id: 'drone_catalyst_bundle',
    name: 'Drone Catalyst Bundle!',
    contents: [
      { resource: 'Fuel', amount: 1000 },
      { resource: 'Divine Chests', amount: 1 },
      { resource: 'Gems', amount: 4550 },
      { resource: 'Relic Chests', amount: 355 },
    ],
    effects: [
      { stat: 'Drone Exp Gain', operator: '', value: 1.35, unit: 'x' },
      { stat: 'Fuel Duration', operator: '', value: 1.1, unit: 'x' },
    ],
    specials: [],
    unlock: 'Obelisk 35',
    vipPoints: 560,
  },
] satisfies readonly ValuePack[];

/** The Limited Time Event Bundle; `byWorld[i]` is the amount at World i + 1. */
export const eventBundle = {
  fixed: [
    { resource: 'Gems', amount: 1250 },
    { resource: 'Relic Chests', amount: 100 },
    { resource: 'Mythic Chests', amount: 1 },
    { resource: 'Gifts', amount: 25 },
  ],
  byWorld: [
    { resource: 'Fuel', amounts: [null, 250, 500, 1500] },
    { resource: 'Sushi', amounts: [null, null, 100, 250] },
    { resource: 'Cosmic Candy', amounts: [null, null, null, 10] },
  ],
  maxPerEvent: 3,
} satisfies EventBundle;

/** Gift rolls: one base slot (1/12 each), then each rare roll in order, later ones replacing earlier. */
export const giftRolls = [
  {
    roll: 'base',
    slot: 1,
    reward: { kind: 'resource', resource: 'Relic Chests', min: 3, max: 5 },
    chance: 0.08333333333333333,
  },
  {
    roll: 'base',
    slot: 2,
    reward: { kind: 'resource', resource: 'Relic Chests', min: 5, max: 10 },
    chance: 0.08333333333333333,
  },
  {
    roll: 'base',
    slot: 3,
    reward: { kind: 'resource', resource: 'Gems', min: 20, max: 40 },
    chance: 0.08333333333333333,
  },
  {
    roll: 'base',
    slot: 4,
    reward: { kind: 'resource', resource: 'Gems', min: 35, max: 60 },
    chance: 0.08333333333333333,
  },
  {
    roll: 'base',
    slot: 5,
    reward: { kind: 'resource', resource: 'Skill Bits', min: 2, max: 5 },
    chance: 0.08333333333333333,
  },
  {
    roll: 'base',
    slot: 6,
    reward: { kind: 'resource', resource: 'Chaos Totem', min: 10, max: 15 },
    chance: 0.08333333333333333,
    requirement: {
      mode: 'AND',
      criteria: [
        {
          criteriaMenu: 'Obelisk',
          criteriaId: 'Level',
          operator: '<',
          criterion: 30,
        },
      ],
    },
  },
  {
    roll: 'base',
    slot: 6,
    reward: {
      kind: 'buff',
      buff: '5x Fragment Gain',
      minMinutes: 10,
      maxMinutes: 15,
    },
    chance: 0.08333333333333333,
    requirement: {
      mode: 'AND',
      criteria: [
        {
          criteriaMenu: 'Obelisk',
          criteriaId: 'Level',
          operator: '>=',
          criterion: 30,
        },
      ],
    },
  },
  {
    roll: 'base',
    slot: 7,
    reward: { kind: 'resource', resource: 'Primal Meat', min: 6, max: 12 },
    chance: 0.08333333333333333,
    requirement: {
      mode: 'AND',
      criteria: [
        {
          criteriaMenu: 'Obelisk',
          criteriaId: 'Level',
          operator: '<',
          criterion: 37,
        },
      ],
    },
  },
  {
    roll: 'base',
    slot: 7,
    reward: { kind: 'resource', resource: 'Sushi', min: 4, max: 6 },
    chance: 0.08333333333333333,
    requirement: {
      mode: 'AND',
      criteria: [
        {
          criteriaMenu: 'Obelisk',
          criteriaId: 'Level',
          operator: '>=',
          criterion: 37,
        },
      ],
    },
  },
  {
    roll: 'base',
    slot: 8,
    reward: { kind: 'resource', resource: 'Charge Magnet', min: 12, max: 20 },
    chance: 0.08333333333333333,
    requirement: {
      mode: 'AND',
      criteria: [
        {
          criteriaMenu: 'Obelisk',
          criteriaId: 'Level',
          operator: '<',
          criterion: 37,
        },
      ],
    },
  },
  {
    roll: 'base',
    slot: 8,
    reward: {
      kind: 'buff',
      buff: '5x Tick Chance',
      minMinutes: 10,
      maxMinutes: 15,
    },
    chance: 0.08333333333333333,
    requirement: {
      mode: 'AND',
      criteria: [
        {
          criteriaMenu: 'Obelisk',
          criteriaId: 'Level',
          operator: '>=',
          criterion: 37,
        },
      ],
    },
  },
  {
    roll: 'base',
    slot: 9,
    reward: { kind: 'resource', resource: 'Blue Cow', min: 2, max: 4 },
    chance: 0.08333333333333333,
    requirement: {
      mode: 'AND',
      criteria: [
        {
          criteriaMenu: 'Fishing',
          criteriaId: 'Started',
          operator: '<',
          criterion: 1,
        },
      ],
    },
  },
  {
    roll: 'base',
    slot: 9,
    reward: { kind: 'resource', resource: 'Tier 2 Items', min: 3, max: 5 },
    chance: 0.08333333333333333,
    requirement: {
      mode: 'AND',
      criteria: [
        {
          criteriaMenu: 'Fishing',
          criteriaId: 'Started',
          operator: '>=',
          criterion: 1,
        },
      ],
    },
  },
  {
    roll: 'base',
    slot: 10,
    reward: {
      kind: 'buff',
      buff: '2x Game Speed',
      minMinutes: 20,
      maxMinutes: 45,
    },
    chance: 0.08333333333333333,
    requirement: {
      mode: 'AND',
      criteria: [
        {
          criteriaMenu: 'Worlds',
          criteriaId: 'Highest World',
          operator: '<=',
          criterion: 2,
        },
      ],
    },
  },
  {
    roll: 'base',
    slot: 10,
    reward: {
      kind: 'resource',
      resource: 'Cherry Bomb Charges',
      min: 1500,
      max: 2750,
    },
    chance: 0.08333333333333333,
    requirement: {
      mode: 'AND',
      criteria: [
        {
          criteriaMenu: 'Worlds',
          criteriaId: 'Highest World',
          operator: '>=',
          criterion: 3,
        },
      ],
    },
  },
  {
    roll: 'base',
    slot: 11,
    reward: { kind: 'resource', resource: 'Item Chests', min: 25, max: 40 },
    chance: 0.08333333333333333,
    requirement: {
      mode: 'AND',
      criteria: [
        {
          criteriaMenu: 'Ore',
          criteriaId: 'Golden Ore Chance Without Lasagna',
          operator: '<',
          criterion: 3,
        },
      ],
    },
  },
  {
    roll: 'base',
    slot: 11,
    reward: { kind: 'resource', resource: 'Gold Flake Steak', min: 1, max: 2 },
    chance: 0.08333333333333333,
    requirement: {
      mode: 'AND',
      criteria: [
        {
          criteriaMenu: 'Ore',
          criteriaId: 'Golden Ore Chance Without Lasagna',
          operator: '>=',
          criterion: 3,
        },
      ],
    },
  },
  {
    roll: 'base',
    slot: 12,
    reward: {
      kind: 'buff',
      buff: '2x Ore Income',
      minMinutes: 60,
      maxMinutes: 120,
    },
    chance: 0.08333333333333333,
    requirement: {
      mode: 'AND',
      criteria: [
        {
          criteriaMenu: 'Obelisk',
          criteriaId: 'Level',
          operator: '<',
          criterion: 60,
        },
      ],
    },
  },
  {
    roll: 'base',
    slot: 12,
    reward: { kind: 'resource', resource: 'Gems', min: 90, max: 150 },
    chance: 0.08333333333333333,
    requirement: {
      mode: 'AND',
      criteria: [
        {
          criteriaMenu: 'Obelisk',
          criteriaId: 'Level',
          operator: '>=',
          criterion: 60,
        },
      ],
    },
  },
  {
    roll: 'rare',
    reward: {
      kind: 'buff',
      buff: '2x Star Spawn Rate',
      minMinutes: 120,
      maxMinutes: 180,
    },
    chance: 0.02857142857142857,
    requirement: {
      mode: 'AND',
      criteria: [
        {
          criteriaMenu: 'Obelisk',
          criteriaId: 'Level',
          operator: '>=',
          criterion: 30,
        },
        {
          criteriaMenu: 'Obelisk',
          criteriaId: 'Level',
          operator: '<=',
          criterion: 59,
        },
      ],
    },
  },
  {
    roll: 'rare',
    reward: { kind: 'resource', resource: 'Gifts', min: 3, max: 3 },
    chance: 0.025,
  },
  {
    roll: 'rare',
    reward: { kind: 'resource', resource: 'Gems', min: 80, max: 130 },
    chance: 0.022222222222222223,
  },
  {
    roll: 'rare',
    reward: { kind: 'resource', resource: 'Tier 2 Items', min: 6, max: 12 },
    chance: 0.02702702702702703,
    requirement: {
      mode: 'AND',
      criteria: [
        {
          criteriaMenu: 'Obelisk',
          criteriaId: 'Level',
          operator: '>=',
          criterion: 37,
        },
      ],
    },
  },
  {
    roll: 'rare',
    reward: { kind: 'resource', resource: 'Fuel' },
    chance: 0.03333333333333333,
  },
  {
    roll: 'rare',
    reward: { kind: 'resource', resource: 'Idol Tokens', min: 1, max: 3 },
    chance: 0.030303030303030304,
    requirement: {
      mode: 'AND',
      criteria: [
        {
          criteriaMenu: 'Obelisk',
          criteriaId: 'Level',
          operator: '>=',
          criterion: 30,
        },
      ],
    },
  },
  {
    roll: 'rare',
    reward: { kind: 'resource', resource: 'Sushi', min: 15, max: 24 },
    chance: 0.022222222222222223,
    requirement: {
      mode: 'AND',
      criteria: [
        {
          criteriaMenu: 'Obelisk',
          criteriaId: 'Level',
          operator: '>=',
          criterion: 37,
        },
      ],
    },
  },
  {
    roll: 'rare',
    reward: { kind: 'resource', resource: 'Mythic Chests', min: 1, max: 1 },
    chance: 0.01,
  },
  {
    roll: 'rare',
    reward: { kind: 'resource', resource: 'Gems', min: 15000, max: 25000 },
    chance: 0.04,
    requirement: {
      mode: 'AND',
      criteria: [
        {
          criteriaMenu: 'Obelisk',
          criteriaId: 'Level',
          operator: '>=',
          criterion: 60,
        },
      ],
    },
  },
  {
    roll: 'rare',
    reward: {
      kind: 'resource',
      resource: 'Relic Chests',
      min: 1000,
      max: 2000,
    },
    chance: 0.008,
    requirement: {
      mode: 'AND',
      criteria: [
        {
          criteriaMenu: 'Obelisk',
          criteriaId: 'Level',
          operator: '>=',
          criterion: 60,
        },
      ],
    },
  },
  {
    roll: 'rare',
    reward: { kind: 'resource', resource: 'Frogspawn', min: 1, max: 3 },
    chance: 0.04,
    requirement: {
      mode: 'AND',
      criteria: [
        {
          criteriaMenu: 'Stargazing',
          criteriaId: 'Black Hole',
          operator: '>=',
          criterion: 1,
        },
      ],
    },
  },
  {
    roll: 'rare',
    reward: { kind: 'resource', resource: 'Cosmic Candy', min: 1, max: 2 },
    chance: 0.03333333333333333,
    requirement: {
      mode: 'AND',
      criteria: [
        {
          criteriaMenu: 'Obelisk',
          criteriaId: 'Level',
          operator: '>=',
          criterion: 60,
        },
      ],
    },
  },
  {
    roll: 'rare',
    reward: { kind: 'resource', resource: 'Stickers', min: 1, max: 2 },
    chance: 0.011764705882352941,
    requirement: {
      mode: 'AND',
      criteria: [
        {
          criteriaMenu: 'Obelisk',
          criteriaId: 'Level',
          operator: '>=',
          criterion: 3,
        },
      ],
    },
  },
  {
    roll: 'rare',
    reward: { kind: 'resource', resource: 'Buttery Lobster', min: 1, max: 2 },
    chance: 0.004,
  },
  {
    roll: 'rare',
    reward: { kind: 'resource', resource: 'Sushi', min: 50, max: 60 },
    chance: 0.005714285714285714,
    requirement: {
      mode: 'AND',
      criteria: [
        {
          criteriaMenu: 'Obelisk',
          criteriaId: 'Level',
          operator: '>=',
          criterion: 37,
        },
      ],
    },
  },
  {
    roll: 'rare',
    reward: { kind: 'resource', resource: 'Gems', min: 200000, max: 300000 },
    chance: 0.004,
    requirement: {
      mode: 'AND',
      criteria: [
        {
          criteriaMenu: 'Obelisk',
          criteriaId: 'Level',
          operator: '>=',
          criterion: 70,
        },
      ],
    },
  },
  {
    roll: 'rare',
    reward: { kind: 'resource', resource: 'Forbidden Sushi', min: 1, max: 1 },
    chance: 0.001,
    requirement: {
      mode: 'AND',
      criteria: [
        {
          criteriaMenu: 'Obelisk',
          criteriaId: 'Level',
          operator: '>=',
          criterion: 60,
        },
      ],
    },
  },
  {
    roll: 'rare',
    reward: { kind: 'resource', resource: 'Miner Skin', min: 1, max: 1 },
    chance: 0.005,
    replacement: {
      when: {
        mode: 'AND',
        criteria: [
          {
            criteriaMenu: 'Skins',
            criteriaId: 'Unowned Miner Skins',
            operator: '=',
            criterion: 0,
          },
        ],
      },
      reward: { kind: 'resource', resource: 'Gems', min: 80, max: 130 },
    },
  },
  {
    roll: 'rare',
    reward: { kind: 'resource', resource: 'Gilded Miner Skin', min: 1, max: 1 },
    chance: 0.0005,
    replacement: {
      when: {
        mode: 'AND',
        criteria: [
          {
            criteriaMenu: 'Skins',
            criteriaId: 'Gildable Miner Skins',
            operator: '=',
            criterion: 0,
          },
        ],
      },
      reward: { kind: 'resource', resource: 'Gifts', min: 25, max: 25 },
    },
  },
  {
    roll: 'rare',
    reward: { kind: 'resource', resource: 'Divine Chests', min: 1, max: 1 },
    chance: 0.0004,
  },
] satisfies readonly GiftRoll[];

/** Gift drop multipliers by drop type. */
export const giftMultipliers = [
  {
    drop: 'Skill Bits',
    base: 'obelisk',
    bonuses: [
      { obeliskLevel: 60, factor: 2 },
      { obeliskLevel: 64, factor: 2 },
      { obeliskLevel: 70, factor: 3 },
    ],
  },
  {
    drop: 'Relic Chests',
    base: 'obelisk',
    bonuses: [{ obeliskLevel: 64, factor: 3 }],
  },
  { drop: 'Gems', base: 'obelisk', bonuses: [{ obeliskLevel: 64, factor: 5 }] },
  {
    drop: 'Gem Chest',
    base: 'none',
    bonuses: [{ obeliskLevel: 70, factor: 2 }],
  },
  { drop: 'Idol Tokens', base: 'ascension', bonuses: [] },
  {
    drop: 'Tier 2 Items',
    base: 'none',
    bonuses: [{ obeliskLevel: 64, factor: 3 }],
  },
] satisfies readonly GiftMultiplier[];

/** Loot multiplier rolls that stack on every gift but skins. */
export const giftStackableRolls = [
  { id: 'stonks', multiplier: 3, chance: 0.05 },
  {
    id: 'super_stonks',
    multiplier: 10,
    chancePerSticker: 0.005,
    maxStickers: 150,
  },
  { id: 'ultra_stonks', multiplier: 50, chance: 0.0004 },
] satisfies readonly GiftStackableRoll[];

export const perks = [
  {
    id: '2x_ore_income',
    name: '2x Ore Income',
    effects: [{ stat: 'Ore Income', operator: '', value: 2, unit: 'x' }],
  },
  {
    id: '2x_prestige_point_income',
    name: '2x Prestige Point Income',
    effects: [
      { stat: 'Prestige Point Income', operator: '', value: 2, unit: 'x' },
    ],
  },
  {
    id: '2x_bar_income',
    name: '2x Bar Income',
    effects: [{ stat: 'Bar Income', operator: '', value: 2, unit: 'x' }],
  },
  {
    id: '3x_bomb_damage',
    name: '3x Bomb Damage',
    effects: [{ stat: 'Bomb Damage', operator: '', value: 3, unit: 'x' }],
  },
] satisfies readonly Perk[];

export const perkBundles = [
  {
    id: 'ore_and_prestige_point_income',
    perks: ['2x_ore_income', '2x_prestige_point_income'],
    bonusGems: 525,
  },
  {
    id: 'bar_income_and_bomb_damage',
    perks: ['2x_bar_income', '3x_bomb_damage'],
    bonusGems: 375,
  },
] satisfies readonly PerkBundle[];

export const foundersBundle = {
  contents: [
    { resource: 'Gems', amount: 3500 },
    { resource: 'Relic Chests', amount: 250 },
    { resource: 'Mythic Chests', amount: 4 },
  ],
  effects: [
    { stat: 'Pickaxe Damage', operator: 'x', value: 1.25, unit: '' },
    { stat: 'Bomb Damage', operator: 'x', value: 1.25, unit: '' },
    { stat: 'Exp Gain', operator: 'x', value: 1.25, unit: '' },
    { stat: 'Bomb Recharge Rate', operator: 'x', value: 1.1, unit: '' },
    { stat: '10x Craft Chance', operator: '+', value: 2, unit: '%' },
    { stat: 'Bomb Capacity', operator: '+', value: 100, unit: '' },
    {
      stat: 'Freebie Pack Cooldown Minutes',
      operator: '+',
      value: -1,
      unit: '',
    },
    { stat: 'Offline Cap Hours', operator: '+', value: 12, unit: '' },
  ],
} satisfies FoundersBundle;

/** `price` null: free or real money. */
export const resourcePacks = [
  {
    id: 'freebie_pack',
    price: null,
    contents: [
      { resource: 'Gems', amount: 5 },
      { resource: 'Item Chests', amount: 1 },
    ],
  },
  {
    id: 'resource_pack',
    price: { resource: 'Gems', amount: 150 },
    contents: [
      { resource: 'Item Chests', amount: 10 },
      { resource: 'Relic Chests', amount: 3 },
    ],
  },
  {
    id: 'large_resource_pack',
    price: { resource: 'Gems', amount: 375 },
    contents: [
      { resource: 'Item Chests', amount: 30 },
      { resource: 'Relic Chests', amount: 10 },
    ],
  },
  {
    id: 'skill_point_pack',
    price: { resource: 'Gems', amount: 125 },
    contents: [{ resource: 'Skill Points', amount: 1 }],
  },
  {
    id: 'mythic_gift_pack',
    price: null,
    contents: [
      { resource: 'Relic Chests', amount: 120 },
      { resource: 'Gifts', amount: 20, maxAmount: 25 },
      { resource: 'Mythic Chests', amount: 1 },
    ],
  },
] satisfies readonly ResourcePack[];

export const gemUnlocks = [
  { id: 'permanent_drone', gemCost: 200 },
  { id: 'megabomb', gemCost: 500 },
  { id: 'transmuter_bomb', gemCost: 750 },
  { id: 'battery_bomb', gemCost: 1000 },
] satisfies readonly PriceItem[];

/** Gem upgrades with their base cap and per-level gem cost. */
export const gemUpgrades = [
  {
    id: 'pickaxe_damage',
    name: 'Pickaxe Damage',
    perLevel: [
      { stat: 'Pickaxe Damage', operator: '+', value: 0.2, unit: 'x' },
    ],
    baseMaxLevel: 10,
    gemCost: 200,
  },
  {
    id: 'bomb_damage_and_bomb_capacity',
    name: 'Bomb Damage & Bomb Capacity',
    perLevel: [
      { stat: 'Bomb Damage', operator: '+', value: 20, unit: '%' },
      { stat: 'Bomb Capacity', operator: '+', value: 10, unit: '' },
    ],
    baseMaxLevel: 10,
    gemCost: 225,
  },
  {
    id: 'banked_freebie_cap',
    name: 'Banked Freebie Cap',
    perLevel: [
      { stat: 'Banked Freebie Cap', operator: '+', value: 1, unit: '' },
    ],
    baseMaxLevel: 2,
    gemCost: 250,
  },
  {
    id: 'chest_meter_fill_rate',
    name: 'Chest Meter Fill Rate',
    perLevel: [
      {
        stat: 'Chest Meter Fill Rate',
        operator: '',
        value: 5,
        unit: 'x',
        compounds: true,
      },
    ],
    baseMaxLevel: 5,
    gemCost: 300,
  },
  {
    id: 'items_contained_in_chests',
    name: 'Items Contained In Chests',
    perLevel: [
      { stat: 'Items Contained In Chests', operator: '+', value: 1, unit: '' },
    ],
    baseMaxLevel: 5,
    gemCost: 650,
  },
  {
    id: 'ore_sell_price',
    name: 'Ore Sell Price',
    perLevel: [
      { stat: 'Ore Sell Price', operator: '+', value: 100, unit: '%' },
    ],
    baseMaxLevel: 2,
    gemCost: 850,
  },
] satisfies readonly GemUpgrade[];

/** Gem upgrade cap increases: statue base/gilded/platinized, Minos idol. */
export const gemUpgradeCapSources = {
  statueOfHygiene: [1, 2, 4],
  statueOfCraftmanship: [1, 2, 3],
  minosPerLevel: 1,
  minosMax: 5,
} satisfies GemUpgradeCapSources;

export const gemPacks = [
  { id: 'small_gem_pack', gems: 75, bonusPercent: null },
  { id: 'medium_gem_pack', gems: 395, bonusPercent: 6 },
  { id: 'large_gem_pack', gems: 1860, bonusPercent: 24 },
  { id: 'huge_gem_pack', gems: 5250, bonusPercent: 40 },
] satisfies readonly GemPack[];
