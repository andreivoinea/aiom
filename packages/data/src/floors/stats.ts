// Generated from the local wiki dump by tools/wp-b1 (outside the repo); edit the generator, not this file.
import { wikiSource } from '../schema/source';
import type { StatListing } from '../schema/stat-listing';

export const veinStatListingsSources = [
  wikiSource('Stats/Veins', 29813, null),
] as const;

/** Stats/Veins: 8 stats. */
export const veinStatListings = [
  {
    stat: 'Vein Spawn Rate Multiplier',
    menus: [
      {
        menu: 'Prestige',
        sources: [{ refs: ['Prestige#Artifacts_T4_VeinSpawnRateMultiplier'] }],
      },
      {
        menu: 'Drones',
        sources: [
          { refs: ['Drones#veinseekerDrone'], marker: 'x' },
          { refs: ['Drones#Drone_Suit_Upgrades'], marker: 'x' },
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
        sources: [{ refs: ['Store#PetTrainerBundle'], marker: 'x' }],
      },
      { menu: 'Cards', sources: [{ refs: ['Cards#CardEffects_Pets_Totem'] }] },
      { menu: 'Pets', sources: [{ refs: ['Pets#tabber-Totem_2'] }] },
      { menu: 'Construct', sources: [{ refs: ['Construct#Jolly'] }] },
      { menu: 'Stargazing', sources: [{ refs: ['Stargazing#Aries'] }] },
    ],
  },
  {
    stat: 'Vein Income Multiplier',
    menus: [
      {
        menu: 'Items',
        sources: [{ refs: ['Items#IceCream', 'Archaeology#Chione'] }],
      },
      {
        menu: 'Relics',
        sources: [{ refs: ['Chests#LegendaryRelic_VeinIncomeMultiplier'] }],
      },
      {
        menu: 'Store',
        sources: [
          { refs: ['Store#ProgressionBoosterBundle'], marker: 'x' },
          { refs: ['Store#VeinExtractorBundle'], marker: 'x' },
        ],
      },
      {
        menu: 'Skill-Tree',
        sources: [{ refs: ['Skill-Tree#LeprechaunsLegacy'] }],
      },
      {
        menu: 'Cards',
        sources: [
          { refs: ['Cards#CardEffects_Misc_Tellacon'] },
          { refs: ['Cards#CardEffects_Drones_VeinseekerDrone'] },
          { refs: ['Cards#CardEffects_Pets_Duck'] },
        ],
      },
      { menu: 'Pets', sources: [{ refs: ['Pets#tabber-Duck_2'] }] },
      { menu: 'Construct', sources: [{ refs: ['Construct#Xanz'] }] },
      {
        menu: 'Upgrades',
        sources: [{ refs: ['Upgrades#Upgrades_W4_VeinIncomeMultiplier'] }],
      },
      {
        menu: 'Contracts',
        sources: [{ refs: ['Contracts#Upgrades_W2_VeinIncomeMultiplier'] }],
      },
      { menu: 'Floors', sources: [{ refs: ['Floors#WQ10'] }] },
      { menu: 'Misc', sources: [{ refs: ['Offline#Offline_Penalties'] }] },
    ],
  },
  {
    stat: 'Golden Vein Chance',
    menus: [
      {
        menu: 'Store',
        marker: '+',
        sources: [{ refs: ['Store#VeinExtractorBundle'] }],
      },
      {
        menu: 'Pets',
        marker: '+',
        sources: [{ refs: ['Pets#tabber-Totem_2'] }],
      },
      {
        menu: 'Construct',
        marker: '+',
        sources: [{ refs: ['Construct#Jolly'] }],
      },
      {
        menu: 'Stargazing',
        marker: '+',
        sources: [{ refs: ['Stargazing#Aries'] }],
      },
      {
        menu: 'Upgrades',
        marker: '+',
        sources: [{ refs: ['Upgrades#Upgrades_W2_GoldenVeinChance'] }],
      },
      {
        menu: 'Contracts',
        marker: '+',
        sources: [{ refs: ['Contracts#Upgrades_W2_GoldenVeinChance'] }],
      },
    ],
  },
  {
    stat: 'Golden Vein Multiplier',
    base: { value: 5, unit: 'x' },
    menus: [
      { menu: 'Drones', sources: [{ refs: ['Drones#Drone_Suit_Buffs'] }] },
      {
        menu: 'Items',
        sources: [{ refs: ['Items#Strawberries', 'Archaeology#Demeter'] }],
      },
      { menu: 'Store', sources: [{ refs: ['Store#VeinExtractorBundle'] }] },
      {
        menu: 'Challenges',
        sources: [{ refs: ['Challenges#RegularReward_GoldenVeinMulti'] }],
      },
      {
        menu: 'Cards',
        sources: [{ refs: ['Cards#CardEffects_Misc_GoldenVein'] }],
      },
      {
        menu: 'Pets',
        sources: [
          { refs: ['Pets#tabber-Duck_2'], marker: 'x' },
          { refs: ['Pets#tabber-Totem_2'] },
        ],
      },
      { menu: 'Construct', sources: [{ refs: ['Construct#GuardGilded'] }] },
      {
        menu: 'Fishing',
        sources: [{ refs: ['Fishing#Upgrades_T1_GoldenVeinMultiplier'] }],
      },
      {
        menu: 'Upgrades',
        sources: [{ refs: ['Upgrades#Upgrades_W3_GoldenVeinMulti'] }],
      },
    ],
  },
  {
    stat: 'Rainbow Vein Chance',
    menus: [
      {
        menu: 'Store',
        marker: '+',
        sources: [{ refs: ['Store#VeinExtractorBundle'] }],
      },
      {
        menu: 'Pets',
        marker: '+',
        sources: [{ refs: ['Pets#tabber-Totem_2'] }],
      },
      {
        menu: 'Construct',
        marker: '+',
        sources: [
          { refs: ['Construct#JollyPlatinized'], marker: '+' },
          { refs: ['Construct#Fanq'] },
        ],
      },
      {
        menu: 'Stargazing',
        marker: '+',
        sources: [{ refs: ['Stargazing#RainbowVeinChance_SSUpgrade'] }],
      },
      {
        menu: 'Arcanist',
        marker: '+',
        sources: [{ refs: ['Arcanist#Veinboyant'] }],
      },
      {
        menu: 'Upgrades',
        marker: '+',
        sources: [{ refs: ['Upgrades#Upgrades_W2_RainbowVeinChance'] }],
      },
      { menu: 'Floors', marker: '+', sources: [{ refs: ['Floors#WQ16'] }] },
    ],
  },
  {
    stat: 'Rainbow Vein Multiplier',
    base: { value: 20, unit: 'x' },
    menus: [
      {
        menu: 'Skill-Tree',
        sources: [{ refs: ['Skill-Tree#InsaneInTheVeinGain'] }],
      },
      {
        menu: 'Cards',
        sources: [
          { refs: ['Cards#CardEffects_Misc_RainbowVein'] },
          { refs: ['Cards#CardEffects_LegFish_GlacialShellstealer'] },
          { refs: ['Cards#CardEffects_Pets_Totem'] },
        ],
      },
      {
        menu: 'Fishing',
        sources: [{ refs: ['Fishing#Upgrades_T1_RainbowVeinMultiplier'] }],
      },
      {
        menu: 'Arcanist',
        marker: '+',
        sources: [{ refs: ['Arcanist#Veinboyant'] }],
      },
      {
        menu: 'Upgrades',
        sources: [{ refs: ['Upgrades#Upgrades_W3_RainbowVeinMulti'] }],
      },
      {
        menu: 'Contracts',
        sources: [{ refs: ['Contracts#Upgrades_W4_RainbowVeinMultiplier'] }],
      },
    ],
  },
  {
    stat: 'Gleaming Vein Chance',
    menus: [
      {
        menu: 'Cards',
        marker: '+',
        sources: [{ refs: ['Cards#CardEffects_Pets_Dino'] }],
      },
      {
        menu: 'Stargazing',
        marker: '+',
        sources: [{ refs: ['Stargazing#BH14'] }],
      },
      {
        menu: 'Fishing',
        marker: '+',
        sources: [{ refs: ['Fishing#tabber-Glacial_Shellstealer'] }],
      },
      {
        menu: 'Arcanist',
        marker: '+',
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
        sources: [{ refs: ['Drones#CoalUpgrades_GleamingVeinMultiplier'] }],
      },
      {
        menu: 'Cards',
        sources: [{ refs: ['Cards#CardEffects_Misc_GleamingVein'] }],
      },
      {
        menu: 'Fishing',
        sources: [{ refs: ['Fishing#tabber-Glacial_Shellstealer'] }],
      },
    ],
  },
] as const satisfies readonly StatListing[];
