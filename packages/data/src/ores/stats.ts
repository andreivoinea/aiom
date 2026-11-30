// Generated from the local wiki dump by tools/wp-b1 (outside the repo); edit the generator, not this file.
import { wikiSource } from '../schema/source';
import type { StatListing } from '../schema/stat-listing';

export const oreStatListingsSources = [
  wikiSource('Stats/Ore', 32127, null),
  wikiSource('Stats/Ore-Unlisted', 32986, null),
] as const;

/** Stats/Ore, Stats/Ore-Unlisted: 19 stats. */
export const oreStatListings: readonly StatListing[] = [
  {
    stat: 'Triple Rock Chance',
    menus: [
      {
        menu: 'Items',
        stacking: 'add',
        marker: 'add',
        sources: [{ refs: ['Items#EyeOfNewt'] }],
      },
      {
        menu: 'Relics',
        stacking: 'add',
        marker: 'add',
        sources: [{ refs: ['Chests#RareRelic_TripleRockChance'] }],
      },
      {
        menu: 'Upgrades',
        stacking: 'add',
        marker: 'add',
        sources: [{ refs: ['Upgrades#Upgrades_W1_TripleRockChance'] }],
      },
    ],
  },
  {
    stat: 'Ore Sell Price Multiplier',
    menus: [
      {
        menu: 'Prestige',
        stacking: 'multiply',
        sources: [{ refs: ['Prestige#Artifacts_T1_OreSellPriceMultiplier'] }],
      },
      {
        menu: 'Relics',
        stacking: 'multiply',
        sources: [{ refs: ['Chests#CommonRelic_OreSellPrice'] }],
      },
      {
        menu: 'Store',
        stacking: 'multiply',
        sources: [
          { refs: ['Store#BallerSkinBundle'], stacking: 'multiply' },
          { refs: ['Store#Gem Upgrades'] },
        ],
      },
      {
        menu: 'Skill-Tree',
        stacking: 'multiply',
        sources: [
          {
            group: [
              { refs: ['Skill-Tree#EasyProgressor'], stacking: 'add' },
              { refs: ['Skill-Tree#IHaveWaresIfYouHaveCoin'] },
            ],
            stacking: 'multiply',
          },
          { refs: ['Skill-Tree#PolychromePower'] },
        ],
      },
      {
        menu: 'Challenges',
        stacking: 'multiply',
        sources: [{ refs: ['Challenges#RegularReward_OreSellPrice'] }],
      },
      {
        menu: 'Cards',
        stacking: 'multiply',
        sources: [{ refs: ['Cards#CardEffects_Misc_Julk'] }],
      },
      {
        menu: 'Pets',
        stacking: 'multiply',
        sources: [{ refs: ['Pets#tabber-Penguin_2'] }],
      },
      {
        menu: 'Construct',
        stacking: 'multiply',
        sources: [{ refs: ['Construct#Salutem'] }],
      },
      {
        menu: 'Upgrades',
        stacking: 'multiply',
        sources: [{ refs: ['Upgrades#Upgrades_W1_OreSellPrice'] }],
      },
      {
        menu: 'Contracts',
        stacking: 'multiply',
        sources: [{ refs: ['Contracts#Upgrades_W2_OreSellPrice'] }],
      },
      {
        menu: 'Skins',
        stacking: 'multiply',
        sources: [{ refs: ['Skins#SkinReward5'] }],
      },
    ],
  },
  {
    stat: 'Ore Income Multiplier',
    menus: [
      {
        menu: 'Drones',
        stacking: 'multiply',
        sources: [
          { refs: ['Drones#ElixirDroneBuffs_2xOre', 'Lootbugs#Buffs'] },
        ],
      },
      {
        menu: 'Store',
        stacking: 'multiply',
        sources: [
          { refs: ['Store#Perks', 'Store#Perk Bundles'] },
          { refs: ['Store#CraftmasterBundle'] },
          { refs: ['Store#Gifts'] },
          { refs: ['Store#Founder Supply Drop'] },
        ],
      },
      {
        menu: 'Misc',
        stacking: 'multiply',
        sources: [{ refs: ['Offline#Offline_Penalties'] }],
      },
    ],
  },
  {
    stat: 'Golden Ore Chance',
    menus: [
      {
        menu: 'Items',
        stacking: 'add',
        marker: 'add',
        sources: [{ refs: ['Items#Lasagna'] }],
      },
      {
        menu: 'Store',
        stacking: 'add',
        marker: 'add',
        sources: [{ refs: ['Store#GoldenOreBundle'] }],
      },
      {
        menu: 'Skill-Tree',
        stacking: 'add',
        marker: 'add',
        sources: [{ refs: ['Skill-Tree#IBuriedItHere'] }],
      },
      {
        menu: 'Challenges',
        stacking: 'add',
        marker: 'add',
        sources: [{ refs: ['Challenges#tabber-Divine_2'] }],
      },
      {
        menu: 'Pets',
        stacking: 'add',
        marker: 'add',
        sources: [{ refs: ['Pets#tabber-Nagini_2'] }],
      },
      {
        menu: 'Construct',
        stacking: 'add',
        marker: 'add',
        sources: [
          { refs: ['Construct#Zuiqiang'], stacking: 'add' },
          { refs: ['Construct#Kripp'] },
        ],
      },
      {
        menu: 'Stargazing',
        stacking: 'add',
        marker: 'add',
        sources: [
          { refs: ['Stargazing#Orion'], stacking: 'add' },
          { refs: ['Stargazing#GoldenOreChance_SSUpgrade'] },
        ],
      },
      {
        menu: 'Contracts',
        stacking: 'add',
        marker: 'add',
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
        stacking: 'multiply',
        sources: [
          { refs: ['Items#Lasagna'], stacking: 'multiply' },
          { refs: ['Items#GoldFlakeSteak'] },
        ],
      },
      {
        menu: 'Store',
        stacking: 'multiply',
        sources: [{ refs: ['Store#GoldenOreBundle'] }],
      },
      {
        menu: 'Cards',
        stacking: 'multiply',
        sources: [
          { refs: ['Cards#CardEffects_Misc_GoldenOre'] },
          { refs: ['Cards#CardEffects_Pets_Penguin'] },
        ],
      },
      {
        menu: 'Pets',
        stacking: 'multiply',
        sources: [{ refs: ['Pets#tabber-Nagini_2'] }],
      },
      {
        menu: 'Construct',
        stacking: 'multiply',
        sources: [{ refs: ['Construct#Zuiqiang'] }],
      },
      {
        menu: 'Stargazing',
        stacking: 'multiply',
        sources: [
          { refs: ['Stargazing#Hercules'], stacking: 'multiply' },
          { refs: ['Stargazing#GoldenOreMultiplier_SSUpgrade'] },
        ],
      },
      {
        menu: 'Fishing',
        stacking: 'multiply',
        sources: [{ refs: ['Fishing#Upgrades_T2_LasagnaGoldenOreMulti'] }],
      },
      {
        menu: 'Arcanist',
        stacking: 'multiply',
        sources: [{ refs: ['Arcanist#DraconicHoard'] }],
      },
      {
        menu: 'Upgrades',
        stacking: 'multiply',
        sources: [{ refs: ['Upgrades#Upgrades_W3_GoldenOreMulti'] }],
      },
      {
        menu: 'Misc',
        stacking: 'multiply',
        sources: [{ refs: ['Ores#Carpetite'] }],
      },
    ],
  },
  {
    stat: 'Rainbow Ore Chance',
    menus: [
      {
        menu: 'Arcanist',
        stacking: 'multiply',
        sources: [{ refs: ['Arcanist#RainbowRoad'] }],
      },
    ],
  },
  {
    stat: 'Rainbow Ore Multi',
    base: { value: 3, unit: 'x' },
    menus: [
      {
        menu: 'Challenges',
        stacking: 'multiply',
        sources: [{ refs: ['Challenges#DivineReward_RainbowOreMulti'] }],
      },
      {
        menu: 'Cards',
        stacking: 'multiply',
        sources: [{ refs: ['Cards#CardEffects_Misc_RainbowOre'] }],
      },
      {
        menu: 'Arcanist',
        stacking: 'multiply',
        sources: [{ refs: ['Arcanist#RainbowRoad'] }],
      },
    ],
  },
  {
    stat: 'Golden Floor Chance',
    menus: [
      {
        menu: 'Relics',
        stacking: 'add',
        marker: 'add',
        sources: [{ refs: ['Chests#MythicRelic_GoldenFloorChance'] }],
      },
      {
        menu: 'Misc',
        stacking: 'multiply',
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
    factoredIn: ['All Floor Multi'],
    menus: [
      {
        menu: 'Drones',
        stacking: 'multiply',
        sources: [{ refs: ['Drones#Drone Buffs'] }],
      },
      {
        menu: 'Items',
        stacking: 'multiply',
        sources: [
          {
            refs: ['Items#EyeOfNewt', 'Archaeology#Iris'],
            stacking: 'multiply',
          },
          { refs: ['Items#YummyPizza'] },
        ],
      },
      {
        menu: 'Relics',
        stacking: 'multiply',
        sources: [{ refs: ['Chests#EpicRelic_GoldenFloorMulti'] }],
      },
      {
        menu: 'Store',
        stacking: 'multiply',
        sources: [{ refs: ['Store#ProgressionBoosterBundle'] }],
      },
      {
        menu: 'Skill-Tree',
        stacking: 'multiply',
        sources: [
          { refs: ['Skill-Tree#PerfectGold'], stacking: 'add' },
          {
            refs: ['Skill-Tree#IHaveWaresIfYouHaveCoin'],
            stacking: 'multiply',
          },
          { refs: ['Skill-Tree#LeprechaunsLegacy'] },
        ],
      },
      {
        menu: 'Challenges',
        stacking: 'multiply',
        sources: [{ refs: ['Challenges#ExtremeReward_GoldenFloorMultiplier'] }],
      },
      {
        menu: 'Cards',
        stacking: 'multiply',
        sources: [
          { refs: ['Cards#CardEffects_Misc_World1'] },
          { refs: ['Cards#CardEffects_Misc_Floor73'] },
          { refs: ['Cards#CardEffects_Drones_ChainDrone'] },
          { refs: ['Cards#CardEffects_Pets_Penguin'] },
        ],
      },
      {
        menu: 'Pets',
        stacking: 'multiply',
        sources: [
          { refs: ['Pets#tabber-Penguin_2'], stacking: 'multiply' },
          {
            group: [
              { refs: ['Pets#tabber-Leprechaun_2'], stacking: 'unknown' },
              { refs: ['Pets#tabber-tabber-Penguin_2'] },
            ],
          },
        ],
      },
      {
        menu: 'Construct',
        stacking: 'multiply',
        sources: [{ refs: ['Construct#Caulwik'] }],
      },
      {
        menu: 'Stargazing',
        stacking: 'multiply',
        sources: [{ refs: ['Stargazing#Gemini'] }],
      },
      {
        menu: 'Fishing',
        stacking: 'multiply',
        sources: [{ refs: ['Fishing#Upgrades_T1_GoldenFloorMultiplier'] }],
      },
      {
        menu: 'Upgrades',
        stacking: 'multiply',
        sources: [{ refs: ['Upgrades#Upgrades_W3_GoldenFloorMulti'] }],
      },
      {
        menu: 'Contracts',
        stacking: 'multiply',
        sources: [{ refs: ['Contracts#tabber-World_2_Upgrades'] }],
      },
    ],
  },
  {
    stat: 'Rainbow Floor Chance',
    menus: [
      {
        menu: 'Items',
        stacking: 'add',
        marker: 'add',
        sources: [{ refs: ['Items#RainbowLollipop'] }],
      },
      {
        menu: 'Relics',
        stacking: 'add',
        marker: 'add',
        sources: [{ refs: ['Chests#DivineRelic_RainbowFloorChance'] }],
      },
      {
        menu: 'Store',
        stacking: 'add',
        marker: 'add',
        sources: [
          { refs: ['Store#PetTrainerBundle'] },
          { refs: ['Store#FounderT9'] },
        ],
      },
      {
        menu: 'Skill-Tree',
        stacking: 'add',
        marker: 'add',
        sources: [
          { refs: ['Skill-Tree#OpticalPhenomenon'] },
          { refs: ['Skill-Tree#ImRunningOutOfCreativeNames'] },
        ],
      },
      {
        menu: 'Pets',
        stacking: 'add',
        marker: 'add',
        sources: [
          { refs: ['Pets#tabber-Penguin_2'], stacking: 'add' },
          { refs: ['Pets#tabber-Leprechaun_2'], stacking: 'add' },
          { refs: ['Pets#tabber-Leprechaun_2'] },
        ],
      },
      {
        menu: 'Construct',
        stacking: 'add',
        marker: 'add',
        sources: [
          { refs: ['Construct#SalutenPlatinized'], stacking: 'add' },
          { refs: ['Construct#Celio'] },
          { refs: ['Construct#Zuiqiang'] },
        ],
      },
      {
        menu: 'Fishing',
        stacking: 'add',
        marker: 'add',
        sources: [{ refs: ['Fishing#Upgrades_T1_RainbowFloorChance'] }],
      },
      {
        menu: 'Contracts',
        stacking: 'add',
        marker: 'add',
        sources: [{ refs: ['Contracts#Upgrades_W3_RainbowFloorChance'] }],
      },
      {
        menu: 'Floors',
        stacking: 'add',
        marker: 'add',
        sources: [{ refs: ['Floors#WQ2'] }],
      },
    ],
  },
  {
    stat: 'Rainbow Floor Multiplier',
    base: { value: 50, unit: 'x' },
    factoredIn: ['All Floor Multi'],
    menus: [
      {
        menu: 'Items',
        stacking: 'multiply',
        sources: [{ refs: ['Items#RainbowLollipop'] }],
      },
      {
        menu: 'Relics',
        stacking: 'multiply',
        sources: [{ refs: ['Chests#DivineRelic_RainbowFloorMulti'] }],
      },
      {
        menu: 'Store',
        stacking: 'multiply',
        sources: [{ refs: ['Store#HalfWayBundle'] }],
      },
      {
        menu: 'Challenges',
        stacking: 'multiply',
        sources: [
          { refs: ['Challenges#ExtremeReward_RainbowFloorMultiplier'] },
        ],
      },
      {
        menu: 'Cards',
        stacking: 'multiply',
        sources: [
          { refs: ['Cards#CardEffects_Misc_World2'] },
          { refs: ['Cards#CardEffects_Misc_Lute'] },
          { refs: ['Cards#CardEffects_Pets_Leprechaun'] },
          { refs: ['Cards#CardEffects_LegFish_RainbowTrout'] },
        ],
      },
      {
        menu: 'Pets',
        stacking: 'multiply',
        sources: [{ refs: ['Pets#tabber-Dino_2'] }],
      },
      {
        menu: 'Stargazing',
        stacking: 'multiply',
        sources: [{ refs: ['Stargazing#Pisces'] }],
      },
      {
        menu: 'Fishing',
        stacking: 'multiply',
        sources: [{ refs: ['Fishing#tabber-Rainbow_Trout'] }],
      },
      {
        menu: 'Arcanist',
        stacking: 'multiply',
        sources: [{ refs: ['Arcanist#ExchangeUpgrade_RainbowFloorMulti'] }],
      },
      {
        menu: 'Upgrades',
        stacking: 'multiply',
        sources: [
          { refs: ['Upgrades#Upgrades_W2_RainbowFloorMulti'] },
          { refs: ['Upgrades#Upgrades_W4_RainbowFloorMulti'] },
        ],
      },
      {
        menu: 'Contracts',
        stacking: 'multiply',
        sources: [{ refs: ['Contracts#Upgrades_W2_RainbowFloorMulti'] }],
      },
      {
        menu: 'Misc',
        stacking: 'multiply',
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
        stacking: 'add',
        marker: 'add',
        sources: [
          { refs: ['Drones#prismDrone'] },
          { refs: ['Drones#Drone_Suit_Upgrades'] },
        ],
      },
      {
        menu: 'Skill-Tree',
        stacking: 'add',
        marker: 'add',
        sources: [{ refs: ['Skill-Tree#IBuriedItHere'] }],
      },
      {
        menu: 'Challenges',
        stacking: 'add',
        marker: 'add',
        sources: [{ refs: ['Challenges#ExtremeReward_GalacticRainbowChance'] }],
      },
      {
        menu: 'Cards',
        stacking: 'add',
        marker: 'add',
        sources: [
          { refs: ['Cards#CardEffects_Pets_Nagini'] },
          { refs: ['Cards#CardEffects_Pets_Leprechaun'] },
        ],
      },
      {
        menu: 'Pets',
        stacking: 'add',
        marker: 'add',
        sources: [{ refs: ['Pets#tabber-Butterfly_2'] }],
      },
      {
        menu: 'Construct',
        stacking: 'add',
        marker: 'add',
        sources: [
          { refs: ['Construct#Julk'], stacking: 'add' },
          { refs: ['Construct#Kripp'] },
        ],
      },
      {
        menu: 'Stargazing',
        stacking: 'add',
        marker: 'add',
        sources: [
          { refs: ['Stargazing#Draco'], stacking: 'add' },
          {
            refs: ['Stargazing#GalacticFloorChance_SSUpgrade'],
            stacking: 'add',
          },
          { refs: ['Stargazing#BH5'] },
        ],
      },
      {
        menu: 'Archaeology',
        stacking: 'add',
        marker: 'add',
        sources: [{ refs: ['Archaeology#Sisyphus'] }],
      },
      {
        menu: 'Upgrades',
        stacking: 'add',
        marker: 'add',
        sources: [
          {
            refs: ['Upgrades#Upgrades_W3_GalacticRainbowChance'],
            stacking: 'add',
          },
          { refs: ['Upgrades#Upgrades_W4_GalacticRainbowChance'] },
        ],
      },
      {
        menu: 'Floors',
        stacking: 'add',
        marker: 'add',
        sources: [{ refs: ['Floors#WQ13'] }],
      },
    ],
  },
  {
    stat: 'Galactic Rainbow Floor Multiplier',
    base: { value: 10, unit: 'x' },
    factoredIn: ['All Floor Multi'],
    menus: [
      {
        menu: 'Cards',
        stacking: 'multiply',
        sources: [{ refs: ['Cards#CardEffects_Misc_World3'] }],
      },
      {
        menu: 'Pets',
        stacking: 'multiply',
        sources: [{ refs: ['Pets#tabber-Leprechaun_Quest_Skin'] }],
      },
      {
        menu: 'Stargazing',
        stacking: 'multiply',
        sources: [{ refs: ['Stargazing#Draco'] }],
      },
      {
        menu: 'Fishing',
        stacking: 'multiply',
        sources: [{ refs: ['Fishing#tabber-Megalodon'] }],
      },
      {
        menu: 'Upgrades',
        stacking: 'multiply',
        sources: [{ refs: ['Upgrades#Upgrades_W4_GalacticFloorMulti'] }],
      },
      {
        menu: 'Floors',
        stacking: 'multiply',
        sources: [{ refs: ['Floors#WQ27'] }],
      },
    ],
  },
  {
    stat: 'Prismatic Galactic Floor Chance',
    menus: [
      {
        menu: 'Drones',
        stacking: 'add',
        marker: 'add',
        sources: [{ refs: ['Drones#Drone_Suit_Buffs'] }],
      },
      {
        menu: 'Skill-Tree',
        stacking: 'add',
        marker: 'add',
        sources: [{ refs: ['Skill-Tree#MessWithTheBull'] }],
      },
      {
        menu: 'Cards',
        stacking: 'multiply',
        sources: [{ refs: ['Cards#CardEffects_Drones_PrismDrone'] }],
      },
      {
        menu: 'Construct',
        stacking: 'add',
        marker: 'add',
        sources: [
          { refs: ['Construct#LuteGilded'] },
          { refs: ['Construct#Kripp'] },
        ],
      },
      {
        menu: 'Arcanist',
        stacking: 'multiply',
        sources: [
          { refs: ['Arcanist#Prismism'] },
          { refs: ['Arcanist#ExchangeUpgrade_PrismaticFloorChance'] },
        ],
      },
      {
        menu: 'Upgrades',
        stacking: 'add',
        marker: 'add',
        sources: [{ refs: ['Upgrades#Upgrades_W4_PrismaticFloorChance'] }],
      },
      {
        menu: 'Floors',
        stacking: 'add',
        marker: 'add',
        sources: [{ refs: ['Floors#WQ8'] }],
      },
      {
        menu: 'Misc',
        stacking: 'multiply',
        sources: [{ refs: ['Ores#Frogstone'] }],
      },
    ],
  },
  {
    stat: 'Prismatic Galactic Floor Multi',
    base: { value: 1, unit: 'x' },
    factoredIn: ['All Floor Multi'],
    menus: [
      {
        menu: 'Drones',
        stacking: 'multiply',
        sources: [{ refs: ['Drones#Drone_Suit_Buffs'] }],
      },
      {
        menu: 'Pets',
        stacking: 'multiply',
        sources: [{ refs: ['Pets#tabber-Butterfly_2'] }],
      },
      {
        menu: 'Construct',
        stacking: 'multiply',
        sources: [{ refs: ['Construct#Berty'] }],
      },
      {
        menu: 'Archaeology',
        stacking: 'multiply',
        sources: [{ refs: ['Archaeology#Mnemosyne'] }],
      },
      {
        menu: 'Upgrades',
        stacking: 'multiply',
        sources: [{ refs: ['Upgrades#Upgrades_W4_PrismaticFloorMulti'] }],
      },
      {
        menu: 'Contracts',
        stacking: 'multiply',
        sources: [{ refs: ['Contracts#Upgrades_W4_PrismaticFloorMulti'] }],
      },
    ],
  },
  {
    stat: 'Pizzas Eaten',
    menus: [
      {
        menu: 'Items',
        stacking: 'multiply',
        sources: [{ refs: ['Items#YummyPizza'] }],
      },
    ],
  },
  {
    stat: 'Steaks Eaten',
    menus: [
      {
        menu: 'Items',
        stacking: 'multiply',
        sources: [{ refs: ['Items#GoldFlakeSteak'] }],
      },
    ],
  },
  {
    stat: 'All Floor Multis (Gold, Rainbow, Galactic, Prismatic)',
    menus: [
      {
        menu: 'Items',
        stacking: 'multiply',
        sources: [{ refs: ['Items#YummyPizza'] }],
      },
      {
        menu: 'Cards',
        stacking: 'multiply',
        sources: [
          { refs: ['Cards#CardEffects_Misc_World4'] },
          { refs: ['Cards#CardEffects_Misc_YummyPizza'] },
          { refs: ['Cards#CardEffects_Pets_Nagini'] },
        ],
      },
      {
        menu: 'Pets',
        stacking: 'multiply',
        sources: [{ refs: ['Pets#tabber-Nagini_2'] }],
      },
      {
        menu: 'Construct',
        stacking: 'multiply',
        sources: [
          { refs: ['Construct#Praed'] },
          { refs: ['Construct#Lute'] },
          { refs: ['Construct#LoopGilded'] },
        ],
      },
      {
        menu: 'Stargazing',
        stacking: 'multiply',
        sources: [{ refs: ['Stargazing#Eridanus'] }],
      },
      {
        menu: 'Fishing',
        stacking: 'multiply',
        sources: [
          {
            refs: ['Fishing#Upgrades_T1_AllFloorMultiplier'],
            stacking: 'multiply',
          },
          { refs: ['Fishing#tabber-Rainbow_Trout'] },
        ],
      },
      {
        menu: 'Arcanist',
        stacking: 'multiply',
        sources: [
          { refs: ['Arcanist#BombsBlessing'] },
          { refs: ['Arcanist#ExchangeUpgrade_AllFloorMulti'] },
        ],
      },
      {
        menu: 'Floors',
        stacking: 'multiply',
        sources: [{ refs: ['Floors#WQ17'] }],
      },
      {
        menu: 'Skins',
        stacking: 'multiply',
        sources: [{ refs: ['Skins#SkinReward17'] }],
      },
    ],
  },
  {
    stat: 'Ores Per Screen',
    base: { value: 10, unit: '' },
    menus: [
      {
        menu: 'Skill-Tree',
        stacking: 'add',
        marker: 'add',
        sources: [{ refs: ['Skill-Tree#MoreOreMoreProblems'] }],
      },
    ],
  },
];

export const craftingStatListingsSources = [
  wikiSource('Stats/Crafting', 30815, null),
] as const;

/** Stats/Crafting: 10 stats. */
export const craftingStatListings: readonly StatListing[] = [
  {
    stat: 'Free Craft Chance',
    menus: [
      {
        menu: 'Prestige',
        stacking: 'add',
        marker: 'add',
        sources: [{ refs: ['Prestige#Artifacts_T1_FreeCraftChance'] }],
      },
    ],
  },
  {
    stat: 'Double Craft Chance',
    menus: [
      {
        menu: 'Skill-Tree',
        stacking: 'add',
        marker: 'add',
        sources: [{ refs: ['Skill-Tree#OreEfficiency'], stacking: 'add' }],
      },
      {
        menu: 'Challenges',
        stacking: 'add',
        marker: 'add',
        sources: [{ refs: ['Challenges#RegularReward_DoubleCraftChance'] }],
      },
      {
        menu: 'Pets',
        stacking: 'add',
        marker: 'add',
        sources: [{ refs: ['Pets#tabber-Axolotl_2'] }],
      },
      {
        menu: 'Upgrades',
        stacking: 'add',
        marker: 'add',
        sources: [
          { refs: ['Upgrades#Upgrades_W1_DoubleCraftChance'], stacking: 'add' },
        ],
      },
    ],
  },
  {
    stat: 'Triple Craft Chance',
    menus: [
      {
        menu: 'Prestige',
        stacking: 'add',
        marker: 'add',
        sources: [{ refs: ['Prestige#Artifacts_T1_TripleCraftChance'] }],
      },
      {
        menu: 'Skill-Tree',
        stacking: 'add',
        marker: 'add',
        sources: [{ refs: ['Skill-Tree#HeftyHammers'] }],
      },
      {
        menu: 'Upgrades',
        stacking: 'add',
        marker: 'add',
        sources: [{ refs: ['Upgrades#Upgrades_W1_TripleCraftChance'] }],
      },
      {
        menu: 'Contracts',
        stacking: 'multiply',
        sources: [{ refs: ['Contracts#Upgrades_W1_TripleCraftChance'] }],
      },
    ],
  },
  {
    stat: '5x Craft Chance',
    menus: [
      {
        menu: 'Relics',
        stacking: 'add',
        marker: 'add',
        sources: [{ refs: ['Chests#LegendaryRelic_5xCraftChance'] }],
      },
    ],
  },
  {
    stat: '10x Craft Chance',
    menus: [
      {
        menu: 'Store',
        stacking: 'add',
        marker: 'add',
        sources: [
          { refs: ['Store#CraftmasterBundle'], stacking: 'add' },
          { refs: ['Store#Founders Bundle'], stacking: 'add' },
          { refs: ['Store#FounderT3'] },
        ],
      },
      {
        menu: 'Skill-Tree',
        stacking: 'add',
        marker: 'add',
        sources: [
          { refs: ['Skill-Tree#Skills'] },
          { refs: ['Skill-Tree#ImRunningOutOfCreativeNames'] },
        ],
      },
      {
        menu: 'Fishing',
        stacking: 'add',
        marker: 'add',
        sources: [{ refs: ['Fishing#Upgrades_T1_10xCraftChance'] }],
      },
      {
        menu: 'Upgrades',
        stacking: 'add',
        marker: 'add',
        sources: [{ refs: ['Upgrades#Upgrades_W3_10xCraftChance'] }],
      },
      {
        menu: 'Contracts',
        stacking: 'multiply',
        sources: [{ refs: ['Contracts#Upgrades_W1_10xCraftChance'] }],
      },
    ],
  },
  {
    stat: '20x Craft Chance',
    menus: [
      {
        menu: 'Relics',
        stacking: 'add',
        marker: 'add',
        sources: [{ refs: ['Chests#MythicRelic_20xCraftChance'] }],
      },
    ],
  },
  {
    stat: '100x Craft Chance',
    menus: [
      {
        menu: 'Store',
        stacking: 'add',
        marker: 'add',
        sources: [{ refs: ['Store#CraftmasterBundle'], stacking: 'add' }],
      },
      {
        menu: 'Construct',
        stacking: 'add',
        marker: 'add',
        sources: [{ refs: ['Construct#Julk'] }],
      },
      {
        menu: 'Stargazing',
        stacking: 'add',
        marker: 'add',
        sources: [{ refs: ['Stargazing#Orion'] }],
      },
      {
        menu: 'Fishing',
        stacking: 'add',
        marker: 'add',
        sources: [{ refs: ['Fishing#Upgrades_T2_100xCraftChance'] }],
      },
      {
        menu: 'Upgrades',
        stacking: 'add',
        marker: 'add',
        sources: [{ refs: ['Upgrades#Upgrades_W3_100xCraftChance'] }],
      },
    ],
  },
  {
    stat: 'Bar Output Multiplier',
    menus: [
      {
        menu: 'Prestige',
        stacking: 'multiply',
        sources: [{ refs: ['Prestige#Artifacts_T4_BarOutputMultiplier'] }],
      },
      {
        menu: 'Store',
        stacking: 'multiply',
        sources: [{ refs: ['Store#Perks', 'Store#Perk_Bundles'] }],
      },
      {
        menu: 'Cards',
        stacking: 'multiply',
        sources: [
          { refs: ['Cards#CardEffects_Pets_Axolotl'] },
          { refs: ['Cards#CardEffects_LegFish_Laviathan'] },
        ],
      },
      {
        menu: 'Upgrades',
        stacking: 'multiply',
        sources: [{ refs: ['Upgrades#Upgrades_W2_BarOutputMultiplier'] }],
      },
      {
        menu: 'Obelisk',
        stacking: 'multiply',
        sources: [{ refs: ['Obelisk#OBReward21'] }],
      },
      {
        menu: 'Floors',
        stacking: 'multiply',
        sources: [{ refs: ['Floors#WQ28'] }],
      },
      {
        menu: 'Misc',
        stacking: 'multiply',
        sources: [{ refs: ['Offline#Offline_Penalties'] }],
      },
    ],
  },
  {
    stat: 'Bar Cost Reduction',
    menus: [
      {
        menu: 'Challenges',
        stacking: 'add',
        marker: 'add',
        sources: [{ refs: ['Challenges#RegularReward_BarUpgradeCosts'] }],
      },
      {
        menu: 'Contracts',
        stacking: 'multiply',
        sources: [{ refs: ['Contracts#Upgrades_W1_UpgradeBarCost'] }],
      },
    ],
  },
  {
    stat: 'Bar Craft Cost',
    menus: [
      {
        menu: 'Skill-Tree',
        stacking: 'add',
        marker: 'add',
        sources: [
          { refs: ['Skill-Tree#MoreOreMoreProblems'], stacking: 'add' },
          { refs: ['Skill-Tree#ImRunningOutOfCreativeNames'] },
        ],
      },
      {
        menu: 'Challenges',
        stacking: 'add',
        marker: 'add',
        sources: [{ refs: ['Challenges#RegularReward_BarCraftCosts'] }],
      },
      {
        menu: 'Cards',
        stacking: 'add',
        marker: 'add',
        sources: [{ refs: ['Cards#CardEffects_Pets_Axolotl'] }],
      },
      {
        menu: 'Pets',
        stacking: 'add',
        marker: 'add',
        sources: [{ refs: ['Pets#tabber-Axolotl_2'] }],
      },
      {
        menu: 'Stargazing',
        stacking: 'add',
        marker: 'add',
        sources: [{ refs: ['Stargazing#Aquarius'] }],
      },
    ],
  },
];
