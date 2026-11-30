// Generated from the local wiki dump by tools/wp-b1 (outside the repo); edit the generator, not this file.
import { wikiSource } from '../schema/source';
import type { StatListing } from '../schema/stat-listing';

export const veinStatListingsSources = [
  wikiSource('Stats/Veins', 29813, null),
] as const;

/** Stats/Veins: 8 stats. */
export const veinStatListings: readonly StatListing[] = [
  {
    stat: 'Vein Spawn Rate Multiplier',
    menus: [
      {
        menu: 'Prestige',
        stacking: 'multiply',
        sources: [{ refs: ['Prestige#Artifacts_T4_VeinSpawnRateMultiplier'] }],
      },
      {
        menu: 'Drones',
        stacking: 'multiply',
        sources: [
          { refs: ['Drones#veinseekerDrone'], stacking: 'multiply' },
          { refs: ['Drones#Drone_Suit_Upgrades'], stacking: 'multiply' },
          {
            refs: [
              'Drones#ElixirDroneBuffs_3xVeinSpawnRate',
              'Lootbugs#Buffs',
              'Founder#Founder_Supply_Drop',
            ],
          },
        ],
      },
      {
        menu: 'Store',
        stacking: 'multiply',
        sources: [{ refs: ['Store#PetTrainerBundle'], stacking: 'multiply' }],
      },
      {
        menu: 'Cards',
        stacking: 'multiply',
        sources: [{ refs: ['Cards#CardEffects_Pets_Totem'] }],
      },
      {
        menu: 'Pets',
        stacking: 'multiply',
        sources: [{ refs: ['Pets#tabber-Totem_2'] }],
      },
      {
        menu: 'Construct',
        stacking: 'multiply',
        sources: [{ refs: ['Construct#Jolly'] }],
      },
      {
        menu: 'Stargazing',
        stacking: 'multiply',
        sources: [{ refs: ['Stargazing#Aries'] }],
      },
    ],
  },
  {
    stat: 'Vein Income Multiplier',
    menus: [
      {
        menu: 'Items',
        stacking: 'multiply',
        sources: [{ refs: ['Items#IceCream', 'Archaeology#Chione'] }],
      },
      {
        menu: 'Relics',
        stacking: 'multiply',
        sources: [{ refs: ['Chests#LegendaryRelic_VeinIncomeMultiplier'] }],
      },
      {
        menu: 'Store',
        stacking: 'multiply',
        sources: [
          { refs: ['Store#ProgressionBoosterBundle'], stacking: 'multiply' },
          { refs: ['Store#VeinExtractorBundle'], stacking: 'multiply' },
        ],
      },
      {
        menu: 'Skill-Tree',
        stacking: 'multiply',
        sources: [{ refs: ['Skill-Tree#LeprechaunsLegacy'] }],
      },
      {
        menu: 'Cards',
        stacking: 'multiply',
        sources: [
          { refs: ['Cards#CardEffects_Misc_Tellacon'] },
          { refs: ['Cards#CardEffects_Drones_VeinseekerDrone'] },
          { refs: ['Cards#CardEffects_Pets_Duck'] },
        ],
      },
      {
        menu: 'Pets',
        stacking: 'multiply',
        sources: [{ refs: ['Pets#tabber-Duck_2'] }],
      },
      {
        menu: 'Construct',
        stacking: 'multiply',
        sources: [{ refs: ['Construct#Xanz'] }],
      },
      {
        menu: 'Upgrades',
        stacking: 'multiply',
        sources: [{ refs: ['Upgrades#Upgrades_W4_VeinIncomeMultiplier'] }],
      },
      {
        menu: 'Contracts',
        stacking: 'multiply',
        sources: [{ refs: ['Contracts#Upgrades_W2_VeinIncomeMultiplier'] }],
      },
      {
        menu: 'Floors',
        stacking: 'multiply',
        sources: [{ refs: ['Floors#WQ10'] }],
      },
      {
        menu: 'Misc',
        stacking: 'multiply',
        sources: [{ refs: ['Offline#Offline_Penalties'] }],
      },
    ],
  },
  {
    stat: 'Golden Vein Chance',
    menus: [
      {
        menu: 'Store',
        stacking: 'add',
        marker: 'add',
        sources: [{ refs: ['Store#VeinExtractorBundle'] }],
      },
      {
        menu: 'Pets',
        stacking: 'add',
        marker: 'add',
        sources: [{ refs: ['Pets#tabber-Totem_2'] }],
      },
      {
        menu: 'Construct',
        stacking: 'add',
        marker: 'add',
        sources: [{ refs: ['Construct#Jolly'] }],
      },
      {
        menu: 'Stargazing',
        stacking: 'add',
        marker: 'add',
        sources: [{ refs: ['Stargazing#Aries'] }],
      },
      {
        menu: 'Upgrades',
        stacking: 'add',
        marker: 'add',
        sources: [{ refs: ['Upgrades#Upgrades_W2_GoldenVeinChance'] }],
      },
      {
        menu: 'Contracts',
        stacking: 'add',
        marker: 'add',
        sources: [{ refs: ['Contracts#Upgrades_W2_GoldenVeinChance'] }],
      },
    ],
  },
  {
    stat: 'Golden Vein Multiplier',
    base: { value: 5, unit: 'x' },
    menus: [
      {
        menu: 'Drones',
        stacking: 'multiply',
        sources: [{ refs: ['Drones#Drone_Suit_Buffs'] }],
      },
      {
        menu: 'Items',
        stacking: 'multiply',
        sources: [{ refs: ['Items#Strawberries', 'Archaeology#Demeter'] }],
      },
      {
        menu: 'Store',
        stacking: 'multiply',
        sources: [{ refs: ['Store#VeinExtractorBundle'] }],
      },
      {
        menu: 'Challenges',
        stacking: 'multiply',
        sources: [{ refs: ['Challenges#RegularReward_GoldenVeinMulti'] }],
      },
      {
        menu: 'Cards',
        stacking: 'multiply',
        sources: [{ refs: ['Cards#CardEffects_Misc_GoldenVein'] }],
      },
      {
        menu: 'Pets',
        stacking: 'multiply',
        sources: [
          { refs: ['Pets#tabber-Duck_2'], stacking: 'multiply' },
          { refs: ['Pets#tabber-Totem_2'] },
        ],
      },
      {
        menu: 'Construct',
        stacking: 'multiply',
        sources: [{ refs: ['Construct#GuardGilded'] }],
      },
      {
        menu: 'Fishing',
        stacking: 'multiply',
        sources: [{ refs: ['Fishing#Upgrades_T1_GoldenVeinMultiplier'] }],
      },
      {
        menu: 'Upgrades',
        stacking: 'multiply',
        sources: [{ refs: ['Upgrades#Upgrades_W3_GoldenVeinMulti'] }],
      },
    ],
  },
  {
    stat: 'Rainbow Vein Chance',
    menus: [
      {
        menu: 'Store',
        stacking: 'add',
        marker: 'add',
        sources: [{ refs: ['Store#VeinExtractorBundle'] }],
      },
      {
        menu: 'Pets',
        stacking: 'add',
        marker: 'add',
        sources: [{ refs: ['Pets#tabber-Totem_2'] }],
      },
      {
        menu: 'Construct',
        stacking: 'add',
        marker: 'add',
        sources: [
          { refs: ['Construct#JollyPlatinized'], stacking: 'add' },
          { refs: ['Construct#Fanq'] },
        ],
      },
      {
        menu: 'Stargazing',
        stacking: 'add',
        marker: 'add',
        sources: [{ refs: ['Stargazing#RainbowVeinChance_SSUpgrade'] }],
      },
      {
        menu: 'Arcanist',
        stacking: 'add',
        marker: 'add',
        sources: [{ refs: ['Arcanist#Veinboyant'] }],
      },
      {
        menu: 'Upgrades',
        stacking: 'add',
        marker: 'add',
        sources: [{ refs: ['Upgrades#Upgrades_W2_RainbowVeinChance'] }],
      },
      {
        menu: 'Floors',
        stacking: 'add',
        marker: 'add',
        sources: [{ refs: ['Floors#WQ16'] }],
      },
    ],
  },
  {
    stat: 'Rainbow Vein Multiplier',
    base: { value: 20, unit: 'x' },
    menus: [
      {
        menu: 'Skill-Tree',
        stacking: 'multiply',
        sources: [{ refs: ['Skill-Tree#InsaneInTheVeinGain'] }],
      },
      {
        menu: 'Cards',
        stacking: 'multiply',
        sources: [
          { refs: ['Cards#CardEffects_Misc_RainbowVein'] },
          { refs: ['Cards#CardEffects_LegFish_GlacialShellstealer'] },
          { refs: ['Cards#CardEffects_Pets_Totem'] },
        ],
      },
      {
        menu: 'Fishing',
        stacking: 'multiply',
        sources: [{ refs: ['Fishing#Upgrades_T1_RainbowVeinMultiplier'] }],
      },
      {
        menu: 'Arcanist',
        stacking: 'add',
        marker: 'add',
        sources: [{ refs: ['Arcanist#Veinboyant'] }],
      },
      {
        menu: 'Upgrades',
        stacking: 'multiply',
        sources: [{ refs: ['Upgrades#Upgrades_W3_RainbowVeinMulti'] }],
      },
      {
        menu: 'Contracts',
        stacking: 'multiply',
        sources: [{ refs: ['Contracts#Upgrades_W4_RainbowVeinMultiplier'] }],
      },
    ],
  },
  {
    stat: 'Gleaming Vein Chance',
    menus: [
      {
        menu: 'Cards',
        stacking: 'add',
        marker: 'add',
        sources: [{ refs: ['Cards#CardEffects_Pets_Dino'] }],
      },
      {
        menu: 'Stargazing',
        stacking: 'add',
        marker: 'add',
        sources: [{ refs: ['Stargazing#BH14'] }],
      },
      {
        menu: 'Fishing',
        stacking: 'add',
        marker: 'add',
        sources: [{ refs: ['Fishing#tabber-Glacial_Shellstealer'] }],
      },
      {
        menu: 'Arcanist',
        stacking: 'add',
        marker: 'add',
        sources: [
          { refs: ['Arcanist#PartyFever'] },
          { refs: ['Arcanist#ExchangeUpgrade_GleamingVeinChance'] },
        ],
      },
    ],
  },
  {
    stat: 'Gleaming Vein Multiplier',
    base: { value: 5, unit: 'x' },
    menus: [
      {
        menu: 'Drones',
        stacking: 'multiply',
        sources: [{ refs: ['Drones#CoalUpgrades_GleamingVeinMultiplier'] }],
      },
      {
        menu: 'Cards',
        stacking: 'multiply',
        sources: [{ refs: ['Cards#CardEffects_Misc_GleamingVein'] }],
      },
      {
        menu: 'Fishing',
        stacking: 'multiply',
        sources: [{ refs: ['Fishing#tabber-Glacial_Shellstealer'] }],
      },
    ],
  },
];
