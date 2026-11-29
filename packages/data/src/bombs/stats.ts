// Generated from the local wiki dump by tools/wp-b1 (outside the repo); edit the generator, not this file.
import { wikiSource } from '../schema/source';
import type { StatListing } from '../schema/stat-listing';

export const bombStatListingsSources = [
  wikiSource('Stats/Bombs', 30608, null),
  wikiSource('Stats/Bombs-Unlisted', 31416, null),
] as const;

/** Stats/Bombs, Stats/Bombs-Unlisted: 27 stats. */
export const bombStatListings = [
  {
    stat: 'Bomb Damage',
    menus: [
      {
        menu: 'Prestige',
        sources: [
          { refs: ['Prestige#Artifacts_T1_BombDamage'], marker: 'x' },
          { refs: ['Prestige#Artifacts_T2_BombDamage'], marker: 'x' },
          { refs: ['Prestige#Artifacts_T3_BombDamage'], marker: 'x' },
          { refs: ['Prestige#Artifacts_T4_BombDamagePerStatueOwned'] },
        ],
      },
      {
        menu: 'Drones',
        sources: [
          { refs: ['Drones#Drone_Suit_Upgrades'] },
          { refs: ['Drones#minotaurDrone'] },
          { refs: ['Drones#Drone_Suit_Upgrades'] },
        ],
      },
      {
        menu: 'Items',
        sources: [
          { refs: ['Items#ChaosTotem'], marker: 'x' },
          { refs: ['Items#Hamburger'] },
        ],
      },
      { menu: 'Relics', sources: [{ refs: ['Chests#RareRelic_BombDamage'] }] },
      {
        menu: 'Store',
        sources: [
          { refs: ['Store#Perks', 'Store#Perk_Bundles'], marker: 'x' },
          { refs: ['Store#Founders Bundle'], marker: 'x' },
          { refs: ['Store#Gem Upgrades'] },
        ],
      },
      {
        menu: 'Workshop',
        sources: [
          { refs: ['Workshop#Upgrades_W2_BombDamage'], marker: 'x' },
          { refs: ['Workshop#Upgrades_W3_BombDamage'], marker: 'x' },
          { refs: ['Workshop#Upgrades_W4_PickaxeAndBombDamage'] },
        ],
      },
      {
        menu: 'Skill-Tree',
        sources: [
          { refs: ['Skill-Tree#BiggerBlasts'], marker: '+' },
          { refs: ['Skill-Tree#ArsenalAdvancement'], marker: '+' },
          { refs: ['Skill-Tree#AllRoundBomber'], marker: '+' },
          { refs: ['Skill-Tree#FlamboyantBombs'] },
        ],
      },
      {
        menu: 'Cards',
        sources: [
          { refs: ['Cards#CardEffects_LegFish_RadioactiveSlug'], marker: 'x' },
          { refs: ['Cards#CardEffects_Misc_Bone'] },
          { refs: ['Cards#CardEffects_Drones_BearDrone'] },
        ],
      },
      {
        menu: 'Construct',
        sources: [
          { refs: ['Construct#Tor'], marker: 'x' },
          { refs: ['Construct#Guard'], marker: 'x' },
          { refs: ['Construct#Lute'], marker: 'x' },
        ],
      },
      {
        menu: 'Fishing',
        sources: [{ refs: ['Fishing#Upgrades_T1_PickaxeAndBombDamage'] }],
      },
      {
        menu: 'Upgrades',
        sources: [
          { refs: ['Upgrades#Upgrades_W1_BombDamage_1'], marker: '+' },
          { refs: ['Upgrades#Upgrades_W1_BombDamage_2'], marker: '+' },
          { refs: ['Upgrades#Upgrades_W2_BombDamage_1'], marker: 'x' },
          { refs: ['Upgrades#Upgrades_W2_BombDamage_2'], marker: 'x' },
          { refs: ['Upgrades#Upgrades_W3_BombDamage'], marker: 'x' },
          { refs: ['Upgrades#Upgrades_W3_PickaxeAndBombDamage'], marker: 'x' },
          { refs: ['Upgrades#Upgrades_W4_BombDamage'], marker: 'x' },
          {
            refs: ['Upgrades#Upgrades_W4_PickaxeAndBombDamage_1'],
            marker: 'x',
          },
          { refs: ['Upgrades#Upgrades_W4_PickaxeAndBombDamage_2'] },
        ],
      },
      {
        menu: 'Contracts',
        sources: [
          {
            refs: ['Contracts#Upgrades_W2_BombDamagePerContractComplete'],
            marker: 'x',
          },
          { refs: ['Contracts#Upgrades_W3_PickaxeAndBombDamage'] },
        ],
      },
      {
        menu: 'Misc',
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
        marker: '+',
        sources: [{ refs: ['Chests#CommonRelic_BombCritChance'] }],
      },
      {
        menu: 'Skill-Tree',
        marker: '+',
        sources: [{ refs: ['Skill-Tree#AllRoundBomber'] }],
      },
    ],
  },
  {
    stat: 'Bomb Crit Damage',
    menus: [
      {
        menu: 'Relics',
        sources: [{ refs: ['Chests#CommonRelic_BombCritDamage'] }],
      },
      {
        menu: 'Skill-Tree',
        sources: [{ refs: ['Skill-Tree#DemolitionExpert'] }],
      },
      {
        menu: 'Challenges',
        sources: [{ refs: ['Challenges#RegularReward_BombCritDamage'] }],
      },
      {
        menu: 'Fishing',
        sources: [{ refs: ['Fishing#tabber-Radioactive_Slug'] }],
      },
      {
        menu: 'Upgrades',
        sources: [
          { refs: ['Upgrades#Upgrades_W1_BombCritDamage_1'], marker: '+' },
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
        sources: [
          { refs: ['Drones#Elixir Drone Buffs', 'Lootbugs#Gem_Buffs'] },
          { refs: ['Drones#Drone_Suit_Buffs'] },
        ],
      },
      { menu: 'Items', sources: [{ refs: ['Items#ChaosTotem'] }] },
      {
        menu: 'Relics',
        sources: [{ refs: ['Chests#EpicRelic_BombRechargeSpeed'] }],
      },
      {
        menu: 'Store',
        sources: [
          { refs: ['Store#ThreeQuarterBundle'], marker: 'x' },
          { refs: ['Store#ProgressionBoosterBundle'], marker: 'x' },
          { refs: ['Store#BomberExtraordinaireBundle'] },
          { refs: ['Store#Founders_Bundle'] },
        ],
      },
      {
        menu: 'Workshop',
        sources: [{ refs: ['Workshop#Upgrades_W4_BombRechargeRate'] }],
      },
      {
        menu: 'Skill-Tree',
        sources: [
          { refs: ['Skill-Tree#AllRoundBomber'], marker: 'x' },
          { refs: ['Skill-Tree#LeprechaunsLegacy'] },
        ],
      },
      { menu: 'Cards', sources: [{ refs: ['Cards#CardEffects_Pets_Crab'] }] },
      { menu: 'Pets', sources: [{ refs: ['Pets#tabber-Crab'] }] },
      { menu: 'Stargazing', sources: [{ refs: ['Stargazing#Virgo'] }] },
      {
        menu: 'Fishing',
        sources: [{ refs: ['Fishing#Upgrades_T1_BombRechargeRate'] }],
      },
      {
        menu: 'Arcanist',
        sources: [
          { refs: ['Arcanist#BombsBlessing'] },
          { refs: ['Arcanist#ExchangeUpgrade_BombRechargeSpeed'] },
        ],
      },
      { menu: 'Upgrades', sources: [{ refs: ['Upgrades#World_1_Upgrades'] }] },
      {
        menu: 'Contracts',
        sources: [{ refs: ['Contracts#Upgrades_W1_BombRechargeRate'] }],
      },
      {
        menu: 'Obelisk',
        marker: '+',
        sources: [
          { refs: ['Obelisk#OBReward35'] },
          { refs: ['Obelisk#OBReward68'] },
        ],
      },
      {
        menu: 'Lootbugs',
        sources: [
          { refs: ['Lootbugs#Gem_Buffs', 'Drones#Elixir Drone Buffs'] },
        ],
      },
      {
        menu: 'Misc',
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
        marker: '+',
        sources: [
          { refs: ['Skill-Tree#ArsenalAdvancement'], marker: '+' },
          { refs: ['Skill-Tree#DemolitionExpert'] },
        ],
      },
      {
        menu: 'Upgrades',
        marker: '+',
        sources: [{ refs: ['Upgrades#Upgrades_W1_FreeBombChance'] }],
      },
    ],
  },
  {
    stat: 'Bomb Capacity',
    menus: [
      {
        menu: 'Bombs',
        marker: '+',
        sources: [{ refs: ['Bombs#tabber-Battery_Bomb'] }],
      },
      {
        menu: 'Prestige',
        marker: '+',
        sources: [{ refs: ['Prestige#Artifacts_T3_BombCapacity'] }],
      },
      {
        menu: 'Relics',
        marker: '+',
        sources: [{ refs: ['Chests#EpicRelic_BombCapacity'] }],
      },
      {
        menu: 'Store',
        marker: '+',
        sources: [
          { refs: ['Store#Founders Bundle'], marker: '+' },
          { refs: ['Store#Gem Upgrades'] },
        ],
      },
      {
        menu: 'Skill-Tree',
        marker: '+',
        sources: [
          { refs: ['Skill-Tree#ArsenalAdvancement'], marker: '+' },
          { refs: ['Skill-Tree#Chronokeeper'], marker: '+' },
          { refs: ['Skill-Tree#FlamboyantBombs'] },
        ],
      },
      {
        menu: 'Challenges',
        marker: '+',
        sources: [{ refs: ['Challenges#RegularReward_BombCapacity'] }],
      },
      {
        menu: 'Obelisk',
        marker: '+',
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
        marker: '+',
        sources: [{ refs: ['Chests#MythicRelic_AllBombMultipliers'] }],
      },
      {
        menu: 'Workshop',
        marker: '+',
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
        marker: '+',
        sources: [{ refs: ['Prestige#Artifacts_T3_BombSuperCritChance'] }],
      },
      {
        menu: 'Items',
        marker: '+',
        sources: [{ refs: ['Items#RockCake', 'Archaeology#Cassandra'] }],
      },
      {
        menu: 'Skill-Tree',
        marker: '+',
        sources: [{ refs: ['Skill-Tree#DemolitionExpert'] }],
      },
      {
        menu: 'Challenges',
        marker: '+',
        sources: [
          {
            refs: ['Challenges#RegularReward_BombSuperCritAndUltraCritChance'],
            marker: '+',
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
        sources: [{ refs: ['Fishing#tabber-Radioactive_Slug'] }],
      },
    ],
  },
  {
    stat: 'Bomb Ultra Crit Chance',
    menus: [
      {
        menu: 'Items',
        marker: '+',
        sources: [{ refs: ['Items#RockCake', 'Archaeology#Cassandra'] }],
      },
      {
        menu: 'Skill-Tree',
        marker: '+',
        sources: [{ refs: ['Skill-Tree#FlamboyantBombs'] }],
      },
      {
        menu: 'Challenges',
        marker: '+',
        sources: [
          {
            refs: ['Challenges#RegularReward_BombSuperCritAndUltraCritChance'],
            marker: '+',
          },
          { refs: ['Challenges#ExtremeReward_BombUltraCritChance'] },
        ],
      },
      {
        menu: 'Construct',
        marker: '+',
        sources: [{ refs: ['Construct#TorPlatinized'] }],
      },
      {
        menu: 'Upgrades',
        marker: '+',
        sources: [
          { refs: ['Upgrades#Upgrades_W1_BombUltraCritChance'] },
          { refs: ['Upgrades#Upgrades_W2_BombUltraCritChance'] },
        ],
      },
      {
        menu: 'Contracts',
        marker: '+',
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
        sources: [{ refs: ['Fishing#tabber-Radioactive_Slug'] }],
      },
    ],
  },
  {
    stat: 'Bomb Omega Crit Chance',
    menus: [
      {
        menu: 'Upgrades',
        marker: '+',
        sources: [{ refs: ['Upgrades#Upgrades_W3_BombOmegaCritChance'] }],
      },
      {
        menu: 'Contracts',
        marker: '+',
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
        sources: [{ refs: ['Fishing#tabber-Radioactive_Slug'] }],
      },
    ],
  },
  {
    stat: 'Cherry Charge 3x Chance',
    menus: [
      {
        menu: 'Workshop',
        marker: '+',
        sources: [{ refs: ['Workshop#Upgrades_W1_ChanceFor3xCharges'] }],
      },
    ],
  },
  {
    stat: 'Bomb Capacity Gained From Battery',
    menus: [
      { menu: 'Bombs', sources: [{ refs: ['Bombs#tabber-Battery_Bomb'] }] },
    ],
  },
  {
    stat: 'Bomb Cap Multiplier',
    menus: [
      {
        menu: 'Store',
        sources: [{ refs: ['Store#BomberExtraordinaireBundle'] }],
      },
      { menu: 'Cards', sources: [{ refs: ['Cards#CardEffects_Pets_Crab'] }] },
      { menu: 'Pets', sources: [{ refs: ['Pets#tabber-Crab'] }] },
      { menu: 'Construct', sources: [{ refs: ['Construct#FrozenAra'] }] },
      {
        menu: 'Skins',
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
        marker: '+',
        sources: [
          { refs: ['Skill-Tree#DoTheseUpgradesEverEnd'], marker: '+' },
          { refs: ['Skill-Tree#IdleObeliskMincer'] },
        ],
      },
      {
        menu: 'Pets',
        marker: '+',
        sources: [{ refs: ['Pets#tabber-Crab_Skin'] }],
      },
      {
        menu: 'Construct',
        marker: '+',
        sources: [
          { refs: ['Construct#World_1_Bonuses'], marker: '+' },
          { refs: ['Construct#World_3_Bonuses'], marker: '+' },
          { refs: ['Construct#World_4_Bonuses'] },
        ],
      },
      {
        menu: 'Stargazing',
        marker: '+',
        sources: [{ refs: ['Stargazing#Leo'] }],
      },
      {
        menu: 'Fishing',
        marker: '+',
        sources: [{ refs: ['Fishing#tabber-Radioactive_Slug'] }],
      },
    ],
  },
  {
    stat: 'Make Ores Gold',
    menus: [
      {
        menu: 'Workshop',
        marker: '+',
        sources: [{ refs: ['Workshop#Upgrades_W3_TurnOresGold'] }],
      },
    ],
  },
  {
    stat: 'Transmuter Applies Bomb of Plenty Chance',
    menus: [
      {
        menu: 'Workshop',
        marker: '+',
        sources: [{ refs: ['Workshop#Upgrades_W2_TransmuterGivesBoPChance'] }],
      },
      {
        menu: 'Pets',
        marker: '+',
        sources: [{ refs: ['Pets#tabber-Leprechaun_2'] }],
      },
      {
        menu: 'Construct',
        marker: 'x',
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
        marker: '+',
        sources: [{ refs: ['Founder#FounderT12'] }],
      },
      {
        menu: 'Pets',
        marker: '+',
        sources: [{ refs: ['Pets#tabber-Whale_2'] }],
      },
      {
        menu: 'Construct',
        marker: '+',
        sources: [{ refs: ['Construct#Fanq'] }],
      },
      {
        menu: 'Skins',
        marker: '+',
        sources: [{ refs: ['Skins#SkinReward19'] }],
      },
      {
        menu: 'Fishing',
        marker: '+',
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
        sources: [
          { refs: ['Store#BomberExtraordinaireBundle'] },
          { refs: ['Founder#FounderT4'] },
        ],
      },
      {
        menu: 'Workshop',
        sources: [
          { refs: ['Workshop#Upgrades_W1_BombOfPlentyOreMulti'] },
          { refs: ['Workshop#Upgrades_W3_BombOfPlentyMulti'] },
          { refs: ['Workshop#Upgrades_W4_BombOfPlentyMulti'] },
        ],
      },
      { menu: 'Pets', sources: [{ refs: ['Pets#tabber-Crab'] }] },
      {
        menu: 'Skins',
        sources: [
          { refs: ['Skins#SkinReward8'] },
          { refs: ['Skins#SkinReward15'] },
        ],
      },
    ],
  },
  {
    stat: 'Transmuter Bomb Multi',
    menus: [
      {
        menu: 'Store',
        sources: [
          { refs: ['Store#BomberExtraordinaireBundle'] },
          { refs: ['Store#CraftmasterBundle'] },
        ],
      },
      {
        menu: 'Workshop',
        sources: [
          { refs: ['Workshop#Upgrades_W1_TransmuterBarMulti'] },
          { refs: ['Workshop#Upgrades_W4_TransmuterBarMulti'] },
        ],
      },
      {
        menu: 'Construct',
        sources: [
          { refs: ['Construct#Tor'] },
          { refs: ['Construct#JulkPlatinized', 'Bombs#tabber-Golden_3'] },
        ],
      },
      { menu: 'Archaeology', sources: [{ refs: ['Archaeology#Apollo'] }] },
    ],
  },
  {
    stat: 'Exp Bomb Multi',
    menus: [
      {
        menu: 'Workshop',
        sources: [{ refs: ['Workshop#Upgrades_W1_ExpBombBonus'] }],
      },
      { menu: 'Pets', sources: [{ refs: ['Pets#tabber-Crab'] }] },
    ],
  },
  {
    stat: 'Veinmorpher Morph Chance',
    menus: [
      {
        menu: 'Workshop',
        sources: [{ refs: ['Workshop#Upgrades_W3_MorphChance'] }],
      },
      {
        menu: 'Arcanist',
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
        sources: [{ refs: ['Workshop#Upgrades_W1_D20MaxCharges'] }],
      },
    ],
  },
  {
    stat: 'Chain Bomb Amount',
    menus: [
      {
        menu: 'Workshop',
        sources: [{ refs: ['Workshop#Upgrades_W1_ChainBombAmount'] }],
      },
      {
        menu: 'Challenges',
        sources: [{ refs: ['Challenges#RegularReward_ChainBombAmount'] }],
      },
    ],
  },
  {
    stat: 'Megabomb Damage',
    menus: [
      {
        menu: 'Workshop',
        sources: [{ refs: ['Workshop#Upgrades_W1_ChainBombAmount'] }],
      },
    ],
  },
] as const satisfies readonly StatListing[];
