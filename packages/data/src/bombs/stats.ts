// Generated from the local wiki dump by tools/wp-b1 (outside the repo); edit the generator, not this file.
import { wikiSource } from '../schema/source';
import type { StatListing } from '../schema/stat-listing';

export const bombStatListingsSources = [
  wikiSource('Stats/Bombs', 30608, null),
  wikiSource('Stats/Bombs-Unlisted', 31416, null),
] as const;

/** Stats/Bombs, Stats/Bombs-Unlisted: 27 stats. */
export const bombStatListings: readonly StatListing[] = [
  {
    stat: 'Bomb Damage',
    menus: [
      {
        menu: 'Prestige',
        stacking: 'multiply',
        sources: [
          { refs: ['Prestige#Artifacts_T1_BombDamage'], stacking: 'multiply' },
          { refs: ['Prestige#Artifacts_T2_BombDamage'], stacking: 'multiply' },
          { refs: ['Prestige#Artifacts_T3_BombDamage'], stacking: 'multiply' },
          { refs: ['Prestige#Artifacts_T4_BombDamagePerStatueOwned'] },
        ],
      },
      {
        menu: 'Drones',
        stacking: 'multiply',
        sources: [
          { refs: ['Drones#Drone_Suit_Upgrades'] },
          { refs: ['Drones#minotaurDrone'] },
          { refs: ['Drones#Drone_Suit_Upgrades'] },
        ],
      },
      {
        menu: 'Items',
        stacking: 'multiply',
        sources: [
          { refs: ['Items#ChaosTotem'], stacking: 'multiply' },
          { refs: ['Items#Hamburger'] },
        ],
      },
      {
        menu: 'Relics',
        stacking: 'multiply',
        sources: [{ refs: ['Chests#RareRelic_BombDamage'] }],
      },
      {
        menu: 'Store',
        stacking: 'multiply',
        sources: [
          { refs: ['Store#Perks', 'Store#Perk_Bundles'], stacking: 'multiply' },
          { refs: ['Store#Founders Bundle'], stacking: 'multiply' },
          { refs: ['Store#Gem Upgrades'] },
        ],
      },
      {
        menu: 'Workshop',
        stacking: 'multiply',
        sources: [
          { refs: ['Workshop#Upgrades_W2_BombDamage'], stacking: 'multiply' },
          { refs: ['Workshop#Upgrades_W3_BombDamage'], stacking: 'multiply' },
          { refs: ['Workshop#Upgrades_W4_PickaxeAndBombDamage'] },
        ],
      },
      {
        menu: 'Skill-Tree',
        stacking: 'multiply',
        sources: [
          { refs: ['Skill-Tree#BiggerBlasts'], stacking: 'add' },
          { refs: ['Skill-Tree#ArsenalAdvancement'], stacking: 'add' },
          { refs: ['Skill-Tree#AllRoundBomber'], stacking: 'add' },
          { refs: ['Skill-Tree#FlamboyantBombs'] },
        ],
      },
      {
        menu: 'Cards',
        stacking: 'multiply',
        sources: [
          {
            refs: ['Cards#CardEffects_LegFish_RadioactiveSlug'],
            stacking: 'multiply',
          },
          { refs: ['Cards#CardEffects_Misc_Bone'] },
          { refs: ['Cards#CardEffects_Drones_BearDrone'] },
        ],
      },
      {
        menu: 'Construct',
        stacking: 'multiply',
        sources: [
          { refs: ['Construct#Tor'], stacking: 'multiply' },
          { refs: ['Construct#Guard'], stacking: 'multiply' },
          { refs: ['Construct#Lute'], stacking: 'multiply' },
        ],
      },
      {
        menu: 'Fishing',
        stacking: 'multiply',
        sources: [{ refs: ['Fishing#Upgrades_T1_PickaxeAndBombDamage'] }],
      },
      {
        menu: 'Upgrades',
        stacking: 'multiply',
        sources: [
          {
            group: [
              { refs: ['Upgrades#Upgrades_W1_BombDamage_1'], stacking: 'add' },
              { refs: ['Upgrades#Upgrades_W1_BombDamage_2'], stacking: 'add' },
              { refs: ['Upgrades#Upgrades_W2_BombDamage_1'] },
            ],
            stacking: 'multiply',
          },
          { refs: ['Upgrades#Upgrades_W2_BombDamage_2'], stacking: 'multiply' },
          { refs: ['Upgrades#Upgrades_W3_BombDamage'], stacking: 'multiply' },
          {
            refs: ['Upgrades#Upgrades_W3_PickaxeAndBombDamage'],
            stacking: 'multiply',
          },
          { refs: ['Upgrades#Upgrades_W4_BombDamage'], stacking: 'multiply' },
          {
            refs: ['Upgrades#Upgrades_W4_PickaxeAndBombDamage_1'],
            stacking: 'multiply',
          },
          { refs: ['Upgrades#Upgrades_W4_PickaxeAndBombDamage_2'] },
        ],
      },
      {
        menu: 'Contracts',
        stacking: 'multiply',
        sources: [
          {
            refs: ['Contracts#Upgrades_W2_BombDamagePerContractComplete'],
            stacking: 'multiply',
          },
          { refs: ['Contracts#Upgrades_W3_PickaxeAndBombDamage'] },
        ],
      },
      {
        menu: 'Misc',
        stacking: 'multiply',
        sources: [
          { refs: ['Ores#Glacialite'] },
          { refs: ['Ores#Sandcasium'] },
          { refs: ['Ores#Macawrock'] },
        ],
      },
    ],
  },
  {
    stat: 'Bomb Crit Chance',
    menus: [
      {
        menu: 'Relics',
        stacking: 'add',
        marker: 'add',
        sources: [{ refs: ['Chests#CommonRelic_BombCritChance'] }],
      },
      {
        menu: 'Skill-Tree',
        stacking: 'add',
        marker: 'add',
        sources: [{ refs: ['Skill-Tree#AllRoundBomber'] }],
      },
    ],
  },
  {
    stat: 'Bomb Crit Damage',
    menus: [
      {
        menu: 'Relics',
        stacking: 'multiply',
        sources: [{ refs: ['Chests#CommonRelic_BombCritDamage'] }],
      },
      {
        menu: 'Skill-Tree',
        stacking: 'multiply',
        sources: [{ refs: ['Skill-Tree#DemolitionExpert'] }],
      },
      {
        menu: 'Challenges',
        stacking: 'multiply',
        sources: [{ refs: ['Challenges#RegularReward_BombCritDamage'] }],
      },
      {
        menu: 'Fishing',
        stacking: 'multiply',
        sources: [{ refs: ['Fishing#tabber-Radioactive_Slug'] }],
      },
      {
        menu: 'Upgrades',
        stacking: 'multiply',
        sources: [
          { refs: ['Upgrades#Upgrades_W1_BombCritDamage_1'], stacking: 'add' },
          { refs: ['Upgrades#Upgrades_W1_BombCritDamage_2'] },
        ],
      },
    ],
  },
  {
    stat: 'Bomb Recharge Rate',
    menus: [
      {
        menu: 'Drones',
        stacking: 'multiply',
        sources: [
          { refs: ['Drones#Elixir Drone Buffs', 'Lootbugs#Gem_Buffs'] },
          { refs: ['Drones#Drone_Suit_Buffs'] },
        ],
      },
      {
        menu: 'Items',
        stacking: 'multiply',
        sources: [{ refs: ['Items#ChaosTotem'] }],
      },
      {
        menu: 'Relics',
        stacking: 'multiply',
        sources: [{ refs: ['Chests#EpicRelic_BombRechargeSpeed'] }],
      },
      {
        menu: 'Store',
        stacking: 'multiply',
        sources: [
          { refs: ['Store#ThreeQuarterBundle'], stacking: 'multiply' },
          { refs: ['Store#ProgressionBoosterBundle'], stacking: 'multiply' },
          { refs: ['Store#BomberExtraordinaireBundle'] },
          { refs: ['Store#Founders_Bundle'] },
        ],
      },
      {
        menu: 'Workshop',
        stacking: 'multiply',
        sources: [{ refs: ['Workshop#Upgrades_W4_BombRechargeRate'] }],
      },
      {
        menu: 'Skill-Tree',
        stacking: 'multiply',
        sources: [
          { refs: ['Skill-Tree#AllRoundBomber'], stacking: 'multiply' },
          { refs: ['Skill-Tree#LeprechaunsLegacy'] },
        ],
      },
      {
        menu: 'Cards',
        stacking: 'multiply',
        sources: [{ refs: ['Cards#CardEffects_Pets_Crab'] }],
      },
      {
        menu: 'Pets',
        stacking: 'multiply',
        sources: [{ refs: ['Pets#tabber-Crab'] }],
      },
      {
        menu: 'Stargazing',
        stacking: 'multiply',
        sources: [{ refs: ['Stargazing#Virgo'] }],
      },
      {
        menu: 'Fishing',
        stacking: 'multiply',
        sources: [{ refs: ['Fishing#Upgrades_T1_BombRechargeRate'] }],
      },
      {
        menu: 'Arcanist',
        stacking: 'multiply',
        sources: [
          { refs: ['Arcanist#BombsBlessing'] },
          { refs: ['Arcanist#ExchangeUpgrade_BombRechargeSpeed'] },
        ],
      },
      {
        menu: 'Upgrades',
        stacking: 'multiply',
        sources: [{ refs: ['Upgrades#Upgrades_W1_BombRechargeRate'] }],
      },
      {
        menu: 'Contracts',
        stacking: 'multiply',
        sources: [{ refs: ['Contracts#Upgrades_W1_BombRechargeRate'] }],
      },
      {
        menu: 'Obelisk',
        stacking: 'add',
        marker: 'add',
        sources: [
          { refs: ['Obelisk#OBReward35'] },
          { refs: ['Obelisk#OBReward68'] },
        ],
      },
      {
        menu: 'Lootbugs',
        stacking: 'multiply',
        sources: [
          { refs: ['Lootbugs#Gem_Buffs', 'Drones#Elixir Drone Buffs'] },
        ],
      },
      {
        menu: 'Misc',
        stacking: 'multiply',
        sources: [
          { refs: ['Ores#Infernite'] },
          { refs: ['Ores#Arcusite'] },
          { refs: ['Ores#Chronite'] },
          { refs: ['Ores#Slipperite'] },
        ],
      },
    ],
  },
  {
    stat: 'Free Bomb Chance',
    menus: [
      {
        menu: 'Skill-Tree',
        stacking: 'add',
        marker: 'add',
        sources: [
          { refs: ['Skill-Tree#ArsenalAdvancement'], stacking: 'add' },
          { refs: ['Skill-Tree#DemolitionExpert'] },
        ],
      },
      {
        menu: 'Upgrades',
        stacking: 'add',
        marker: 'add',
        sources: [{ refs: ['Upgrades#Upgrades_W1_FreeBombChance'] }],
      },
    ],
  },
  {
    stat: 'Bomb Capacity',
    menus: [
      {
        menu: 'Bombs',
        stacking: 'add',
        marker: 'add',
        sources: [{ refs: ['Bombs#tabber-Battery_Bomb'] }],
      },
      {
        menu: 'Prestige',
        stacking: 'add',
        marker: 'add',
        sources: [{ refs: ['Prestige#Artifacts_T3_BombCapacity'] }],
      },
      {
        menu: 'Relics',
        stacking: 'add',
        marker: 'add',
        sources: [{ refs: ['Chests#EpicRelic_BombCapacity'] }],
      },
      {
        menu: 'Store',
        stacking: 'add',
        marker: 'add',
        sources: [
          { refs: ['Store#Founders Bundle'], stacking: 'add' },
          { refs: ['Store#Gem Upgrades'] },
        ],
      },
      {
        menu: 'Skill-Tree',
        stacking: 'add',
        marker: 'add',
        sources: [
          { refs: ['Skill-Tree#ArsenalAdvancement'], stacking: 'add' },
          { refs: ['Skill-Tree#Chronokeeper'], stacking: 'add' },
          { refs: ['Skill-Tree#FlamboyantBombs'] },
        ],
      },
      {
        menu: 'Challenges',
        stacking: 'add',
        marker: 'add',
        sources: [{ refs: ['Challenges#RegularReward_BombCapacity'] }],
      },
      {
        menu: 'Obelisk',
        stacking: 'add',
        marker: 'add',
        sources: [
          { refs: ['Obelisk#OBReward7'] },
          { refs: ['Obelisk#OBReward17'] },
        ],
      },
    ],
  },
  {
    stat: 'Additional Bomb Multiplier',
    menus: [
      {
        menu: 'Relics',
        stacking: 'add',
        marker: 'add',
        sources: [{ refs: ['Chests#MythicRelic_AllBombMultipliers'] }],
      },
      {
        menu: 'Workshop',
        stacking: 'add',
        marker: 'add',
        sources: [
          { refs: ['Workshop#Upgrades_W1_BasicAndChainDamage'] },
          { refs: ['Workshop#Upgrades_W1_InfinityScaling'] },
          { refs: ['Workshop#Upgrades_W2_MegabombDamageMark'] },
        ],
      },
    ],
  },
  {
    stat: 'Bomb Super Crit Chance',
    menus: [
      {
        menu: 'Prestige',
        stacking: 'add',
        marker: 'add',
        sources: [{ refs: ['Prestige#Artifacts_T3_BombSuperCritChance'] }],
      },
      {
        menu: 'Items',
        stacking: 'add',
        marker: 'add',
        sources: [{ refs: ['Items#RockCake', 'Archaeology#Cassandra'] }],
      },
      {
        menu: 'Skill-Tree',
        stacking: 'add',
        marker: 'add',
        sources: [{ refs: ['Skill-Tree#DemolitionExpert'] }],
      },
      {
        menu: 'Challenges',
        stacking: 'add',
        marker: 'add',
        sources: [
          {
            refs: ['Challenges#RegularReward_BombSuperCritAndUltraCritChance'],
            stacking: 'add',
          },
          { refs: ['Challenges#RegularReward_PickaxeandBombSuperCritChance'] },
        ],
      },
    ],
  },
  {
    stat: 'Bomb Super Crit Damage',
    menus: [
      {
        menu: 'Fishing',
        stacking: 'multiply',
        sources: [{ refs: ['Fishing#tabber-Radioactive_Slug'] }],
      },
    ],
  },
  {
    stat: 'Bomb Ultra Crit Chance',
    menus: [
      {
        menu: 'Items',
        stacking: 'add',
        marker: 'add',
        sources: [{ refs: ['Items#RockCake', 'Archaeology#Cassandra'] }],
      },
      {
        menu: 'Skill-Tree',
        stacking: 'add',
        marker: 'add',
        sources: [{ refs: ['Skill-Tree#FlamboyantBombs'] }],
      },
      {
        menu: 'Challenges',
        stacking: 'add',
        marker: 'add',
        sources: [
          {
            refs: ['Challenges#RegularReward_BombSuperCritAndUltraCritChance'],
            stacking: 'add',
          },
          { refs: ['Challenges#ExtremeReward_BombUltraCritChance'] },
        ],
      },
      {
        menu: 'Construct',
        stacking: 'add',
        marker: 'add',
        sources: [{ refs: ['Construct#TorPlatinized'] }],
      },
      {
        menu: 'Upgrades',
        stacking: 'add',
        marker: 'add',
        sources: [
          { refs: ['Upgrades#Upgrades_W1_BombUltraCritChance'] },
          { refs: ['Upgrades#Upgrades_W2_BombUltraCritChance'] },
        ],
      },
      {
        menu: 'Contracts',
        stacking: 'add',
        marker: 'add',
        sources: [
          { refs: ['Contracts#Upgrades_W2_PickaxeAndBombUltraCritChance'] },
        ],
      },
    ],
  },
  {
    stat: 'Bomb Ultra Crit Damage',
    menus: [
      {
        menu: 'Fishing',
        stacking: 'multiply',
        sources: [{ refs: ['Fishing#tabber-Radioactive_Slug'] }],
      },
    ],
  },
  {
    stat: 'Bomb Omega Crit Chance',
    menus: [
      {
        menu: 'Upgrades',
        stacking: 'add',
        marker: 'add',
        sources: [{ refs: ['Upgrades#Upgrades_W3_BombOmegaCritChance'] }],
      },
      {
        menu: 'Contracts',
        stacking: 'add',
        marker: 'add',
        sources: [
          { refs: ['Contracts#Upgrades_W3_PickaxeAndBombOmegaCritChance'] },
        ],
      },
    ],
  },
  {
    stat: 'Bomb Omega Crit Damage',
    menus: [
      {
        menu: 'Fishing',
        stacking: 'multiply',
        sources: [{ refs: ['Fishing#tabber-Radioactive_Slug'] }],
      },
    ],
  },
  {
    stat: 'Cherry Charge 3x Chance',
    menus: [
      {
        menu: 'Workshop',
        stacking: 'add',
        marker: 'add',
        sources: [{ refs: ['Workshop#Upgrades_W1_ChanceFor3xCharges'] }],
      },
    ],
  },
  {
    stat: 'Bomb Capacity Gained From Battery',
    menus: [
      {
        menu: 'Bombs',
        stacking: 'multiply',
        sources: [{ refs: ['Bombs#tabber-Battery_Bomb'] }],
      },
    ],
  },
  {
    stat: 'Bomb Cap Multiplier',
    menus: [
      {
        menu: 'Store',
        stacking: 'multiply',
        sources: [{ refs: ['Store#BomberExtraordinaireBundle'] }],
      },
      {
        menu: 'Cards',
        stacking: 'multiply',
        sources: [{ refs: ['Cards#CardEffects_Pets_Crab'] }],
      },
      {
        menu: 'Pets',
        stacking: 'multiply',
        sources: [{ refs: ['Pets#tabber-Crab'] }],
      },
      {
        menu: 'Construct',
        stacking: 'multiply',
        sources: [{ refs: ['Construct#FrozenAra'] }],
      },
      {
        menu: 'Skins',
        stacking: 'multiply',
        sources: [
          { refs: ['Skins#SkinReward13'] },
          { refs: ['Skins#Bag_Skins'] },
        ],
      },
    ],
  },
  {
    stat: 'Workshop Upgrade Cap Increase',
    menus: [
      {
        menu: 'Skill-Tree',
        stacking: 'add',
        marker: 'add',
        sources: [
          { refs: ['Skill-Tree#DoTheseUpgradesEverEnd'], stacking: 'add' },
          { refs: ['Skill-Tree#IdleObeliskMincer'] },
        ],
      },
      {
        menu: 'Pets',
        stacking: 'add',
        marker: 'add',
        sources: [{ refs: ['Pets#tabber-Crab_Skin'] }],
      },
      {
        menu: 'Construct',
        stacking: 'add',
        marker: 'add',
        sources: [
          { refs: ['Construct#World_1_Bonuses'], stacking: 'add' },
          { refs: ['Construct#World_3_Bonuses'], stacking: 'add' },
          { refs: ['Construct#World_4_Bonuses'] },
        ],
      },
      {
        menu: 'Stargazing',
        stacking: 'add',
        marker: 'add',
        sources: [{ refs: ['Stargazing#Leo'] }],
      },
      {
        menu: 'Fishing',
        stacking: 'add',
        marker: 'add',
        sources: [{ refs: ['Fishing#tabber-Radioactive_Slug'] }],
      },
    ],
  },
  {
    stat: 'Make Ores Gold',
    menus: [
      {
        menu: 'Workshop',
        stacking: 'add',
        marker: 'add',
        sources: [{ refs: ['Workshop#Upgrades_W3_TurnOresGold'] }],
      },
    ],
  },
  {
    stat: 'Transmuter Applies Bomb of Plenty Chance',
    menus: [
      {
        menu: 'Workshop',
        stacking: 'add',
        marker: 'add',
        sources: [{ refs: ['Workshop#Upgrades_W2_TransmuterGivesBoPChance'] }],
      },
      {
        menu: 'Pets',
        stacking: 'add',
        marker: 'add',
        sources: [{ refs: ['Pets#tabber-Leprechaun_2'] }],
      },
      {
        menu: 'Construct',
        stacking: 'multiply',
        marker: 'multiply',
        sources: [
          {
            refs: [
              'Bombs#Golden_Bombs',
              'Construct#tabber-World_3_Platinized_Statues',
            ],
          },
        ],
      },
    ],
  },
  {
    stat: 'Gem Bomb Gem Chance',
    menus: [
      {
        menu: 'Store',
        stacking: 'add',
        marker: 'add',
        sources: [{ refs: ['Founder#FounderT12'] }],
      },
      {
        menu: 'Pets',
        stacking: 'add',
        marker: 'add',
        sources: [{ refs: ['Pets#tabber-Whale_2'] }],
      },
      {
        menu: 'Construct',
        stacking: 'add',
        marker: 'add',
        sources: [{ refs: ['Construct#Fanq'] }],
      },
      {
        menu: 'Skins',
        stacking: 'add',
        marker: 'add',
        sources: [{ refs: ['Skins#SkinReward19'] }],
      },
      {
        menu: 'Fishing',
        stacking: 'add',
        marker: 'add',
        sources: [
          {
            refs: [
              'Bombs#Golden_Bombs',
              'Fishing#Legendary Fish',
              'Fishing#tabber-Glimmering_Geoduck',
            ],
          },
        ],
      },
    ],
  },
  {
    stat: 'Bomb of Plenty Multi',
    menus: [
      {
        menu: 'Store',
        stacking: 'multiply',
        sources: [
          { refs: ['Store#BomberExtraordinaireBundle'] },
          { refs: ['Founder#FounderT4'] },
        ],
      },
      {
        menu: 'Workshop',
        stacking: 'multiply',
        sources: [
          { refs: ['Workshop#Upgrades_W1_BombOfPlentyOreMulti'] },
          { refs: ['Workshop#Upgrades_W3_BombOfPlentyMulti'] },
          { refs: ['Workshop#Upgrades_W4_BombOfPlentyMulti'] },
        ],
      },
      {
        menu: 'Pets',
        stacking: 'multiply',
        sources: [{ refs: ['Pets#tabber-Crab'] }],
      },
      {
        menu: 'Skins',
        stacking: 'multiply',
        sources: [
          { refs: ['Skins#SkinReward8'] },
          { refs: ['Skins#SkinReward15'] },
        ],
      },
    ],
  },
  {
    stat: 'Transmuter Bomb Multi',
    base: { value: 0 },
    menus: [
      {
        menu: 'Store',
        stacking: 'add',
        sources: [
          { refs: ['Store#BomberExtraordinaireBundle'] },
          { refs: ['Store#CraftmasterBundle'] },
        ],
      },
      {
        menu: 'Workshop',
        stacking: 'add',
        sources: [
          { refs: ['Workshop#Upgrades_W1_TransmuterBarMulti'] },
          { refs: ['Workshop#Upgrades_W4_TransmuterBarMulti'] },
        ],
      },
      {
        menu: 'Construct',
        stacking: 'add',
        sources: [{ refs: ['Construct#Tor'] }],
      },
      {
        menu: 'Construct',
        stacking: 'multiply',
        sources: [
          { refs: ['Construct#JulkPlatinized', 'Bombs#tabber-Golden_3'] },
        ],
      },
      {
        menu: 'Archaeology',
        stacking: 'add',
        sources: [{ refs: ['Archaeology#Apollo'] }],
      },
    ],
  },
  {
    stat: 'Exp Bomb Multi',
    menus: [
      {
        menu: 'Workshop',
        stacking: 'multiply',
        sources: [{ refs: ['Workshop#Upgrades_W1_ExpBombBonus'] }],
      },
      {
        menu: 'Pets',
        stacking: 'multiply',
        sources: [{ refs: ['Pets#tabber-Crab'] }],
      },
    ],
  },
  {
    stat: 'Veinmorpher Morph Chance',
    menus: [
      {
        menu: 'Workshop',
        stacking: 'multiply',
        sources: [{ refs: ['Workshop#Upgrades_W3_MorphChance'] }],
      },
      {
        menu: 'Arcanist',
        stacking: 'multiply',
        sources: [
          { refs: ['Arcanist#ExchangeUpgrade_VeinmorpherMorphChance'] },
        ],
      },
    ],
  },
  {
    stat: 'D20 Max Charges',
    menus: [
      {
        menu: 'Workshop',
        stacking: 'multiply',
        sources: [{ refs: ['Workshop#Upgrades_W1_D20MaxCharges'] }],
      },
    ],
  },
  {
    stat: 'Chain Bomb Amount',
    menus: [
      {
        menu: 'Workshop',
        stacking: 'multiply',
        sources: [{ refs: ['Workshop#Upgrades_W1_ChainBombAmount'] }],
      },
      {
        menu: 'Challenges',
        stacking: 'multiply',
        sources: [{ refs: ['Challenges#RegularReward_ChainBombAmount'] }],
      },
    ],
  },
  {
    stat: 'Megabomb Damage',
    menus: [
      {
        menu: 'Workshop',
        stacking: 'multiply',
        sources: [{ refs: ['Workshop#Upgrades_W1_MegaBombDamage'] }],
      },
    ],
  },
];
