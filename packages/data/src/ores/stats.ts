// Generated from the local wiki dump by tools/wp-b1 (outside the repo); edit the generator, not this file.
import { wikiSource } from '../schema/source';
import type { StatListing } from '../schema/stat-listing';

export const oreStatListingsSources = [
  wikiSource('Stats/Ore', 32127, null),
  wikiSource('Stats/Ore-Unlisted', 32986, null),
] as const;

/** Stats/Ore, Stats/Ore-Unlisted: 19 stats. */
export const oreStatListings = [
  {
    stat: 'Triple Rock Chance',
    menus: [
      { menu: 'Items', marker: '+', sources: [{ refs: ['Items#EyeOfNewt'] }] },
      {
        menu: 'Relics',
        marker: '+',
        sources: [{ refs: ['Chests#RareRelic_TripleRockChance'] }],
      },
      {
        menu: 'Upgrades',
        marker: '+',
        sources: [{ refs: ['Upgrades#Upgrades_W1_TripleRockChance'] }],
      },
    ],
  },
  {
    stat: 'Ore Sell Price Multiplier',
    menus: [
      {
        menu: 'Prestige',
        sources: [{ refs: ['Prestige#Artifacts_T1_OreSellPriceMultiplier'] }],
      },
      {
        menu: 'Relics',
        sources: [{ refs: ['Chests#CommonRelic_OreSellPrice'] }],
      },
      {
        menu: 'Store',
        sources: [
          { refs: ['Store#BallerSkinBundle'], marker: 'x' },
          { refs: ['Store#Gem Upgrades'] },
        ],
      },
      {
        menu: 'Skill-Tree',
        sources: [
          { refs: ['Skill-Tree#EasyProgressor'], marker: '+' },
          { refs: ['Skill-Tree#IHaveWaresIfYouHaveCoin'], marker: 'x' },
          { refs: ['Skill-Tree#PolychromePower'] },
        ],
      },
      {
        menu: 'Challenges',
        sources: [{ refs: ['Challenges#RegularReward_OreSellPrice'] }],
      },
      { menu: 'Cards', sources: [{ refs: ['Cards#CardEffects_Misc_Julk'] }] },
      { menu: 'Pets', sources: [{ refs: ['Pets#tabber-Penguin_2'] }] },
      { menu: 'Construct', sources: [{ refs: ['Construct#Salutem'] }] },
      {
        menu: 'Upgrades',
        sources: [{ refs: ['Upgrades#Upgrades_W1_OreSellPrice'] }],
      },
      {
        menu: 'Contracts',
        sources: [{ refs: ['Contracts#Upgrades_W2_OreSellPrice'] }],
      },
      { menu: 'Skins', sources: [{ refs: ['Skins#SkinReward5'] }] },
    ],
  },
  {
    stat: 'Ore Income Multiplier',
    menus: [
      {
        menu: 'Drones',
        sources: [
          { refs: ['Drones#ElixirDroneBuffs_2xOre', 'Lootbugs#Buffs'] },
        ],
      },
      {
        menu: 'Store',
        sources: [
          { refs: ['Store#Perks', 'Store#Perk Bundles'] },
          { refs: ['Store#CraftmasterBundle'] },
          { refs: ['Store#Gifts'] },
          { refs: ['Store#Founder Supply Drop'] },
        ],
      },
      { menu: 'Misc', sources: [{ refs: ['Offline#Offline_Penalties'] }] },
    ],
  },
  {
    stat: 'Golden Ore Chance',
    menus: [
      { menu: 'Items', marker: '+', sources: [{ refs: ['Items#Lasagna'] }] },
      {
        menu: 'Store',
        marker: '+',
        sources: [{ refs: ['Store#GoldenOreBundle'] }],
      },
      {
        menu: 'Skill-Tree',
        marker: '+',
        sources: [{ refs: ['Skill-Tree#IBuriedItHere'] }],
      },
      {
        menu: 'Challenges',
        marker: '+',
        sources: [{ refs: ['Challenges#tabber-Divine_2'] }],
      },
      {
        menu: 'Pets',
        marker: '+',
        sources: [{ refs: ['Pets#tabber-Nagini_2'] }],
      },
      {
        menu: 'Construct',
        marker: '+',
        sources: [
          { refs: ['Construct#Zuiqiang'], marker: '+' },
          { refs: ['Construct#Kripp'] },
        ],
      },
      {
        menu: 'Stargazing',
        marker: '+',
        sources: [
          { refs: ['Stargazing#Orion'], marker: '+' },
          { refs: ['Stargazing#GoldenOreChance_SSUpgrade'] },
        ],
      },
      {
        menu: 'Contracts',
        marker: '+',
        sources: [{ refs: ['Contracts#Upgrades_W3_GoldenOreChance'] }],
      },
    ],
  },
  {
    stat: 'Golden Ore Multiplier',
    base: { value: 5, unit: 'x' },
    menus: [
      {
        menu: 'Items',
        sources: [
          { refs: ['Items#Lasagna'], marker: 'x' },
          { refs: ['Items#GoldFlakeSteak'] },
        ],
      },
      { menu: 'Store', sources: [{ refs: ['Store#GoldenOreBundle'] }] },
      {
        menu: 'Cards',
        sources: [
          { refs: ['Cards#CardEffects_Misc_GoldenOre'] },
          { refs: ['Cards#CardEffects_Pets_Penguin'] },
        ],
      },
      { menu: 'Pets', sources: [{ refs: ['Pets#tabber-Nagini_2'] }] },
      { menu: 'Construct', sources: [{ refs: ['Construct#Zuiqiang'] }] },
      {
        menu: 'Stargazing',
        sources: [
          { refs: ['Stargazing#Hercules'], marker: 'x' },
          { refs: ['Stargazing#GoldenOreMultiplier_SSUpgrade'] },
        ],
      },
      {
        menu: 'Fishing',
        sources: [{ refs: ['Fishing#Upgrades_T2_LasagnaGoldenOreMulti'] }],
      },
      { menu: 'Arcanist', sources: [{ refs: ['Arcanist#DraconicHoard'] }] },
      {
        menu: 'Upgrades',
        sources: [{ refs: ['Upgrades#Upgrades_W3_GoldenOreMulti'] }],
      },
      { menu: 'Misc', sources: [{ refs: ['Ores#Carpetite'] }] },
    ],
  },
  {
    stat: 'Rainbow Ore Chance',
    menus: [
      { menu: 'Arcanist', sources: [{ refs: ['Arcanist#RainbowRoad'] }] },
    ],
  },
  {
    stat: 'Rainbow Ore Multi',
    base: { value: 3, unit: 'x' },
    menus: [
      {
        menu: 'Challenges',
        sources: [{ refs: ['Challenges#DivineReward_RainbowOreMulti'] }],
      },
      {
        menu: 'Cards',
        sources: [{ refs: ['Cards#CardEffects_Misc_RainbowOre'] }],
      },
      { menu: 'Arcanist', sources: [{ refs: ['Arcanist#RainbowRoad'] }] },
    ],
  },
  {
    stat: 'Golden Floor Chance',
    menus: [
      {
        menu: 'Relics',
        marker: '+',
        sources: [{ refs: ['Chests#MythicRelic_GoldenFloorChance'] }],
      },
      {
        menu: 'Misc',
        sources: [
          { refs: ['Ores#Cyrogem'] },
          { refs: ['Ores#Impactium'] },
          { refs: ['Ores#Phalanxite'] },
          { refs: ['Ores#Steamstone'] },
          { refs: ['Ores#Genevium'] },
          { refs: ['Ores#Ransomite'] },
          { refs: ['Ores#Pishalvite'] },
          { refs: ['Ores#Mateyum'] },
          { refs: ['Ores#Sinbadium'] },
          { refs: ['Ores#Lollipopite'] },
        ],
      },
    ],
  },
  {
    stat: 'Golden Floor Multiplier',
    base: { value: 5, unit: 'x' },
    menus: [
      { menu: 'Drones', sources: [{ refs: ['Drones#Drone Buffs'] }] },
      {
        menu: 'Items',
        sources: [
          { refs: ['Items#EyeOfNewt', 'Archaeology#Iris'], marker: 'x' },
          { refs: ['Items#YummyPizza'] },
        ],
      },
      {
        menu: 'Relics',
        sources: [{ refs: ['Chests#EpicRelic_GoldenFloorMulti'] }],
      },
      {
        menu: 'Store',
        sources: [{ refs: ['Store#ProgressionBoosterBundle'] }],
      },
      {
        menu: 'Skill-Tree',
        sources: [
          { refs: ['Skill-Tree#PerfectGold'], marker: 'x' },
          { refs: ['Skill-Tree#IHaveWaresIfYouHaveCoin'], marker: 'x' },
          { refs: ['Skill-Tree#LeprechaunsLegacy'] },
        ],
      },
      {
        menu: 'Challenges',
        sources: [{ refs: ['Challenges#ExtremeReward_GoldenFloorMultiplier'] }],
      },
      {
        menu: 'Cards',
        sources: [
          { refs: ['Cards#CardEffects_Misc_World1'] },
          { refs: ['Cards#CardEffects_Misc_Floor73'] },
          { refs: ['Cards#CardEffects_Drones_ChainDrone'] },
          { refs: ['Cards#CardEffects_Pets_Penguin'] },
        ],
      },
      {
        menu: 'Pets',
        sources: [
          { refs: ['Pets#tabber-Penguin_2'], marker: 'x' },
          { refs: ['Pets#tabber-Leprechaun_2'] },
          { refs: ['Pets#tabber-tabber-Penguin_2'] },
        ],
      },
      { menu: 'Construct', sources: [{ refs: ['Construct#Caulwik'] }] },
      { menu: 'Stargazing', sources: [{ refs: ['Stargazing#Gemini'] }] },
      {
        menu: 'Fishing',
        sources: [{ refs: ['Fishing#Upgrades_T1_GoldenFloorMultiplier'] }],
      },
      {
        menu: 'Upgrades',
        sources: [{ refs: ['Upgrades#Upgrades_W3_GoldenFloorMulti'] }],
      },
      {
        menu: 'Contracts',
        sources: [{ refs: ['Contracts#tabber-World_2_Upgrades'] }],
      },
    ],
  },
  {
    stat: 'Rainbow Floor Chance',
    menus: [
      {
        menu: 'Items',
        marker: '+',
        sources: [{ refs: ['Items#RainbowLollipop'] }],
      },
      {
        menu: 'Relics',
        marker: '+',
        sources: [{ refs: ['Chests#DivineRelic_RainbowFloorChance'] }],
      },
      {
        menu: 'Store',
        marker: '+',
        sources: [
          { refs: ['Store#PetTrainerBundle'] },
          { refs: ['Store#FounderT9'] },
        ],
      },
      {
        menu: 'Skill-Tree',
        marker: '+',
        sources: [
          { refs: ['Skill-Tree#OpticalPhenomenon'] },
          { refs: ['Skill-Tree#ImRunningOutOfCreativeNames'] },
        ],
      },
      {
        menu: 'Pets',
        marker: '+',
        sources: [
          { refs: ['Pets#tabber-Penguin_2'], marker: '+' },
          { refs: ['Pets#tabber-Leprechaun_2'], marker: '+' },
          { refs: ['Pets#tabber-Leprechaun_2'] },
        ],
      },
      {
        menu: 'Construct',
        marker: '+',
        sources: [
          { refs: ['Construct#SalutenPlatinized'], marker: '+' },
          { refs: ['Construct#Celio'] },
          { refs: ['Construct#Zuiqiang'] },
        ],
      },
      {
        menu: 'Fishing',
        marker: '+',
        sources: [{ refs: ['Fishing#Upgrades_T1_RainbowFloorChance'] }],
      },
      {
        menu: 'Contracts',
        marker: '+',
        sources: [{ refs: ['Contracts#Upgrades_W3_RainbowFloorChance'] }],
      },
      { menu: 'Floors', marker: '+', sources: [{ refs: ['Floors#WQ2'] }] },
    ],
  },
  {
    stat: 'Rainbow Floor Multiplier',
    base: { value: 50, unit: 'x' },
    menus: [
      { menu: 'Items', sources: [{ refs: ['Items#RainbowLollipop'] }] },
      {
        menu: 'Relics',
        sources: [{ refs: ['Chests#DivineRelic_RainbowFloorMulti'] }],
      },
      { menu: 'Store', sources: [{ refs: ['Store#HalfWayBundle'] }] },
      {
        menu: 'Challenges',
        sources: [
          { refs: ['Challenges#ExtremeReward_RainbowFloorMultiplier'] },
        ],
      },
      {
        menu: 'Cards',
        sources: [
          { refs: ['Cards#CardEffects_Misc_World2'] },
          { refs: ['Cards#CardEffects_Misc_Lute'] },
          { refs: ['Cards#CardEffects_Pets_Leprechaun'] },
          { refs: ['Cards#CardEffects_LegFish_RainbowTrout'] },
        ],
      },
      { menu: 'Pets', sources: [{ refs: ['Pets#tabber-Dino_2'] }] },
      { menu: 'Stargazing', sources: [{ refs: ['Stargazing#Pisces'] }] },
      {
        menu: 'Fishing',
        sources: [{ refs: ['Fishing#tabber-Rainbow_Trout'] }],
      },
      {
        menu: 'Arcanist',
        sources: [{ refs: ['Arcanist#ExchangeUpgrade_RainbowFloorMulti'] }],
      },
      {
        menu: 'Upgrades',
        sources: [
          { refs: ['Upgrades#Upgrades_W2_RainbowFloorMulti'] },
          { refs: ['Upgrades#Upgrades_W4_RainbowFloorMulti'] },
        ],
      },
      {
        menu: 'Contracts',
        sources: [{ refs: ['Contracts#Upgrades_W2_RainbowFloorMulti'] }],
      },
      {
        menu: 'Misc',
        sources: [
          { refs: ['Ores#Carnivorian'] },
          { refs: ['Ores#Cognite'] },
          { refs: ['Ores#MVPD-1988'] },
          { refs: ['Ores#Rumium'] },
        ],
      },
    ],
  },
  {
    stat: 'Galactic Rainbow Floor Chance',
    menus: [
      {
        menu: 'Drones',
        marker: '+',
        sources: [
          { refs: ['Drones#prismDrone'] },
          { refs: ['Drones#Drone_Suit_Upgrades'] },
        ],
      },
      {
        menu: 'Skill-Tree',
        marker: '+',
        sources: [{ refs: ['Skill-Tree#IBuriedItHere'] }],
      },
      {
        menu: 'Challenges',
        marker: '+',
        sources: [{ refs: ['Challenges#ExtremeReward_GalacticRainbowChance'] }],
      },
      {
        menu: 'Cards',
        marker: '+',
        sources: [
          { refs: ['Cards#CardEffects_Pets_Nagini'] },
          { refs: ['Cards#CardEffects_Pets_Leprechaun'] },
        ],
      },
      {
        menu: 'Pets',
        marker: '+',
        sources: [{ refs: ['Pets#tabber-Butterfly_2'] }],
      },
      {
        menu: 'Construct',
        marker: '+',
        sources: [
          { refs: ['Construct#Julk'], marker: '+' },
          { refs: ['Construct#Kripp'] },
        ],
      },
      {
        menu: 'Stargazing',
        marker: '+',
        sources: [
          { refs: ['Stargazing#Draco'], marker: '+' },
          { refs: ['Stargazing#GalacticFloorChance_SSUpgrade'], marker: '+' },
          { refs: ['Stargazing#BH5'] },
        ],
      },
      {
        menu: 'Archaeology',
        marker: '+',
        sources: [{ refs: ['Archaeology#Sisyphus'] }],
      },
      {
        menu: 'Upgrades',
        marker: '+',
        sources: [
          { refs: ['Upgrades#Upgrades_W3_GalacticRainbowChance'], marker: '+' },
          { refs: ['Upgrades#Upgrades_W4_GalacticRainbowChance'] },
        ],
      },
      { menu: 'Floors', marker: '+', sources: [{ refs: ['Floors#WQ13'] }] },
    ],
  },
  {
    stat: 'Galactic Rainbow Floor Multiplier',
    base: { value: 10, unit: 'x' },
    menus: [
      { menu: 'Cards', sources: [{ refs: ['Cards#CardEffects_Misc_World3'] }] },
      {
        menu: 'Pets',
        sources: [{ refs: ['Pets#tabber-Leprechaun_Quest_Skin'] }],
      },
      { menu: 'Stargazing', sources: [{ refs: ['Stargazing#Draco'] }] },
      { menu: 'Fishing', sources: [{ refs: ['Fishing#tabber-Megalodon'] }] },
      {
        menu: 'Upgrades',
        sources: [{ refs: ['Upgrades#Upgrades_W4_GalacticFloorMulti'] }],
      },
      { menu: 'Floors', sources: [{ refs: ['Floors#WQ27'] }] },
    ],
  },
  {
    stat: 'Prismatic Galactic Floor Chance',
    menus: [
      {
        menu: 'Drones',
        marker: '+',
        sources: [{ refs: ['Drones#Drone_Suit_Buffs'] }],
      },
      {
        menu: 'Skill-Tree',
        marker: '+',
        sources: [{ refs: ['Skill-Tree#MessWithTheBull'] }],
      },
      {
        menu: 'Cards',
        sources: [{ refs: ['Cards#CardEffects_Drones_PrismDrone'] }],
      },
      {
        menu: 'Construct',
        marker: '+',
        sources: [
          { refs: ['Construct#LuteGilded'] },
          { refs: ['Construct#Kripp'] },
        ],
      },
      {
        menu: 'Arcanist',
        sources: [
          { refs: ['Arcanist#Prismism'] },
          { refs: ['Arcanist#ExchangeUpgrade_PrismaticFloorChance'] },
        ],
      },
      {
        menu: 'Upgrades',
        marker: '+',
        sources: [{ refs: ['Upgrades#Upgrades_W4_PrismaticFloorChance'] }],
      },
      { menu: 'Floors', marker: '+', sources: [{ refs: ['Floors#WQ8'] }] },
      { menu: 'Misc', sources: [{ refs: ['Ores#Frogstone'] }] },
    ],
  },
  {
    stat: 'Prismatic Galactic Floor Multi',
    base: { value: 1, unit: 'x' },
    menus: [
      { menu: 'Drones', sources: [{ refs: ['Drones#Drone_Suit_Buffs'] }] },
      { menu: 'Pets', sources: [{ refs: ['Pets#tabber-Butterfly_2'] }] },
      { menu: 'Construct', sources: [{ refs: ['Construct#Berty'] }] },
      { menu: 'Archaeology', sources: [{ refs: ['Archaeology#Mnemosyne'] }] },
      {
        menu: 'Upgrades',
        sources: [{ refs: ['Upgrades#Upgrades_W4_PrismaticFloorMulti'] }],
      },
      {
        menu: 'Contracts',
        sources: [{ refs: ['Contracts#Upgrades_W4_PrismaticFloorMulti'] }],
      },
    ],
  },
  {
    stat: 'Pizzas Eaten',
    menus: [{ menu: 'Items', sources: [{ refs: ['Items#YummyPizza'] }] }],
  },
  {
    stat: 'Steaks Eaten',
    menus: [{ menu: 'Items', sources: [{ refs: ['Items#GoldFlakeSteak'] }] }],
  },
  {
    stat: 'All Floor Multis (Gold, Rainbow, Galactic, Prismatic)',
    menus: [
      { menu: 'Items', sources: [{ refs: ['Items#YummyPizza'] }] },
      {
        menu: 'Cards',
        sources: [
          { refs: ['Cards#CardEffects_Misc_World4'] },
          { refs: ['Cards#CardEffects_Misc_YummyPizza'] },
          { refs: ['Cards#CardEffects_Pets_Nagini'] },
        ],
      },
      { menu: 'Pets', sources: [{ refs: ['Pets#tabber-Nagini_2'] }] },
      {
        menu: 'Construct',
        sources: [
          { refs: ['Construct#Praed'] },
          { refs: ['Construct#Lute'] },
          { refs: ['Construct#LoopGilded'] },
        ],
      },
      { menu: 'Stargazing', sources: [{ refs: ['Stargazing#Eridanus'] }] },
      {
        menu: 'Fishing',
        sources: [
          { refs: ['Fishing#Upgrades_T1_AllFloorMultiplier'], marker: 'x' },
          { refs: ['Fishing#tabber-Rainbow_Trout'] },
        ],
      },
      {
        menu: 'Arcanist',
        sources: [
          { refs: ['Arcanist#BombsBlessing'] },
          { refs: ['Arcanist#ExchangeUpgrade_AllFloorMulti'] },
        ],
      },
      { menu: 'Floors', sources: [{ refs: ['Floors#WQ17'] }] },
      { menu: 'Skins', sources: [{ refs: ['Skins#SkinReward17'] }] },
    ],
  },
  {
    stat: 'Ores Per Screen',
    base: { value: 10, unit: '' },
    menus: [
      {
        menu: 'Skill-Tree',
        marker: '+',
        sources: [{ refs: ['Skill-Tree#MoreOreMoreProblems'] }],
      },
    ],
  },
] as const satisfies readonly StatListing[];

export const craftingStatListingsSources = [
  wikiSource('Stats/Crafting', 30815, null),
] as const;

/** Stats/Crafting: 10 stats. */
export const craftingStatListings = [
  {
    stat: 'Free Craft Chance',
    menus: [
      {
        menu: 'Prestige',
        marker: '+',
        sources: [{ refs: ['Prestige#Artifacts_T1_FreeCraftChance'] }],
      },
    ],
  },
  {
    stat: 'Double Craft Chance',
    menus: [
      {
        menu: 'Skill-Tree',
        marker: '+',
        sources: [{ refs: ['Skill-Tree#OreEfficiency'], marker: '+' }],
      },
      {
        menu: 'Challenges',
        marker: '+',
        sources: [{ refs: ['Challenges#RegularReward_DoubleCraftChance'] }],
      },
      {
        menu: 'Pets',
        marker: '+',
        sources: [{ refs: ['Pets#tabber-Axolotl_2'] }],
      },
      {
        menu: 'Upgrades',
        marker: '+',
        sources: [
          { refs: ['Upgrades#Upgrades_W1_DoubleCraftChance'], marker: '+' },
        ],
      },
    ],
  },
  {
    stat: 'Triple Craft Chance',
    menus: [
      {
        menu: 'Prestige',
        marker: '+',
        sources: [{ refs: ['Prestige#Artifacts_T1_TripleCraftChance'] }],
      },
      {
        menu: 'Skill-Tree',
        marker: '+',
        sources: [{ refs: ['Skill-Tree#HeftyHammers'] }],
      },
      {
        menu: 'Upgrades',
        marker: '+',
        sources: [{ refs: ['Upgrades#Upgrades_W1_TripleCraftChance'] }],
      },
      {
        menu: 'Contracts',
        sources: [{ refs: ['Contracts#Upgrades_W1_TripleCraftChance'] }],
      },
    ],
  },
  {
    stat: '5x Craft Chance',
    menus: [
      {
        menu: 'Relics',
        marker: '+',
        sources: [{ refs: ['Chests#LegendaryRelic_5xCraftChance'] }],
      },
    ],
  },
  {
    stat: '10x Craft Chance',
    menus: [
      {
        menu: 'Store',
        marker: '+',
        sources: [
          { refs: ['Store#CraftmasterBundle'], marker: '+' },
          { refs: ['Store#Founders Bundle'], marker: '+' },
          { refs: ['Store#FounderT3'] },
        ],
      },
      {
        menu: 'Skill-Tree',
        marker: '+',
        sources: [
          { refs: ['Skill-Tree#Skills'] },
          { refs: ['Skill-Tree#ImRunningOutOfCreativeNames'] },
        ],
      },
      {
        menu: 'Fishing',
        marker: '+',
        sources: [{ refs: ['Fishing#Upgrades_T1_10xCraftChance'] }],
      },
      {
        menu: 'Upgrades',
        marker: '+',
        sources: [{ refs: ['Upgrades#Upgrades_W3_10xCraftChance'] }],
      },
      {
        menu: 'Contracts',
        sources: [{ refs: ['Contracts#Upgrades_W1_10xCraftChance'] }],
      },
    ],
  },
  {
    stat: '20x Craft Chance',
    menus: [
      {
        menu: 'Relics',
        marker: '+',
        sources: [{ refs: ['Chests#MythicRelic_20xCraftChance'] }],
      },
    ],
  },
  {
    stat: '100x Craft Chance',
    menus: [
      {
        menu: 'Store',
        marker: '+',
        sources: [{ refs: ['Store#CraftmasterBundle'], marker: '+' }],
      },
      {
        menu: 'Construct',
        marker: '+',
        sources: [{ refs: ['Construct#Julk'] }],
      },
      {
        menu: 'Stargazing',
        marker: '+',
        sources: [{ refs: ['Stargazing#Orion'] }],
      },
      {
        menu: 'Fishing',
        marker: '+',
        sources: [{ refs: ['Fishing#Upgrades_T2_100xCraftChance'] }],
      },
      {
        menu: 'Upgrades',
        marker: '+',
        sources: [{ refs: ['Upgrades#Upgrades_W3_100xCraftChance'] }],
      },
    ],
  },
  {
    stat: 'Bar Output Multiplier',
    menus: [
      {
        menu: 'Prestige',
        sources: [{ refs: ['Prestige#Artifacts_T4_BarOutputMultiplier'] }],
      },
      {
        menu: 'Store',
        sources: [{ refs: ['Store#Perks', 'Store#Perk_Bundles'] }],
      },
      {
        menu: 'Cards',
        sources: [
          { refs: ['Cards#CardEffects_Pets_Axolotl'] },
          { refs: ['Cards#CardEffects_LegFish_Laviathan'] },
        ],
      },
      {
        menu: 'Upgrades',
        sources: [{ refs: ['Upgrades#Upgrades_W2_BarOutputMultiplier'] }],
      },
      { menu: 'Obelisk', sources: [{ refs: ['Obelisk#OBReward21'] }] },
      { menu: 'Floors', sources: [{ refs: ['Floors#WQ28'] }] },
      { menu: 'Misc', sources: [{ refs: ['Offline#Offline_Penalties'] }] },
    ],
  },
  {
    stat: 'Bar Cost Reduction',
    menus: [
      {
        menu: 'Challenges',
        marker: '+',
        sources: [{ refs: ['Challenges#RegularReward_BarUpgradeCosts'] }],
      },
      {
        menu: 'Contracts',
        sources: [{ refs: ['Contracts#Upgrades_W1_UpgradeBarCost'] }],
      },
    ],
  },
  {
    stat: 'Bar Craft Cost',
    menus: [
      {
        menu: 'Skill-Tree',
        marker: '+',
        sources: [
          { refs: ['Skill-Tree#MoreOreMoreProblems'], marker: '+' },
          { refs: ['Skill-Tree#ImRunningOutOfCreativeNames'] },
        ],
      },
      {
        menu: 'Challenges',
        marker: '+',
        sources: [{ refs: ['Challenges#RegularReward_BarCraftCosts'] }],
      },
      {
        menu: 'Cards',
        marker: '+',
        sources: [{ refs: ['Cards#CardEffects_Pets_Axolotl'] }],
      },
      {
        menu: 'Pets',
        marker: '+',
        sources: [{ refs: ['Pets#tabber-Axolotl_2'] }],
      },
      {
        menu: 'Stargazing',
        marker: '+',
        sources: [{ refs: ['Stargazing#Aquarius'] }],
      },
    ],
  },
] as const satisfies readonly StatListing[];
