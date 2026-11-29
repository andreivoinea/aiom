// Generated from the local wiki dump by tools/wp-b1 (outside the repo); edit the generator, not this file.
import { wikiSource } from '../schema/source';
import type { StatListing } from '../schema/stat-listing';

export const pickaxeStatListingsSources = [
  wikiSource('Stats/Pickaxe', 29802, null),
] as const;

/** Stats/Pickaxe: 11 stats. */
export const pickaxeStatListings = [
  {
    stat: 'Pickaxe Damage',
    menus: [
      {
        menu: 'Prestige',
        stacking: 'multiply',
        sources: [{ refs: ['Prestige#tabber-Tier_1'] }],
      },
      {
        menu: 'Drones',
        stacking: 'multiply',
        sources: [
          { refs: ['Drones#minotaurDrone'] },
          { refs: ['Drones#Drone_Suit_Upgrades'] },
        ],
      },
      {
        menu: 'Items',
        stacking: 'multiply',
        sources: [
          { refs: ['Items#RockCake'] },
          { refs: ['Items#PrimalMeat'] },
          { refs: ['Items#Hamburger'], stacking: 'add' },
        ],
      },
      {
        menu: 'Relics',
        stacking: 'multiply',
        sources: [
          { refs: ['Chests#CommonRelic_PickaxeDamage'] },
          { refs: ['Chests#EpicRelic_PickaxeDamage'] },
        ],
      },
      {
        menu: 'Store',
        stacking: 'multiply',
        sources: [
          { refs: ['Store#Gem_Upgrades'] },
          { refs: ['Store#Founders_Bundle'] },
        ],
      },
      {
        menu: 'Workshop',
        stacking: 'multiply',
        sources: [
          { refs: ['Workshop#Upgrades_W1_PickaxeDamage'] },
          { refs: ['Workshop#Upgrades_W3_PickaxeDamage'] },
          { refs: ['Workshop#Upgrades_W3_HamburgerBonus'] },
          { refs: ['Workshop#Upgrades_W4_PickaxeAndBombDamage'] },
        ],
      },
      {
        menu: 'Skill-Tree',
        stacking: 'multiply',
        sources: [
          { refs: ['Skill-Tree#SwingHarder'] },
          { refs: ['Skill-Tree#SuperDamage'] },
          { refs: ['Skill-Tree#RelicRampage'] },
          { refs: ['Skill-Tree#WaitMyUltraCritsCanCrit'] },
          { refs: ['Skill-Tree#TonsOfDamage'] },
          { refs: ['Skill-Tree#PolychromePower'] },
          { refs: ['Skill-Tree#IdleObeliskMincer'] },
        ],
      },
      {
        menu: 'Challenges',
        stacking: 'multiply',
        sources: [
          {
            refs: [
              'Challenges#RegularReward_PickaxeDamagePerChallengeComplete',
            ],
          },
          {
            refs: [
              'Challenges#RegularReward_PickaxeDamagePerSkillTreeNodeUnlocked',
            ],
          },
          { refs: ['Challenges#ExtremeReward_PickaxeDamagePerObeliskLevel'] },
        ],
      },
      {
        menu: 'Cards',
        stacking: 'multiply',
        sources: [
          { refs: ['Cards#CardEffects_Misc_Alex'] },
          { refs: ['Cards#CardEffects_Pets_Dwarf'] },
          { refs: ['Cards#CardEffects_Drones_BearDrone'] },
        ],
      },
      {
        menu: 'Pets',
        stacking: 'multiply',
        sources: [
          { refs: ['Pets#tabber-Dwarf_2'] },
          { refs: ['Pets#tabber-Dwarf_2'] },
          { refs: ['Pets#tabber-Whale_2'] },
          { refs: ['Pets#tabber-Dino_2'] },
          { refs: ['Pets#tabber-Rhino_2'] },
        ],
      },
      {
        menu: 'Construct',
        stacking: 'multiply',
        sources: [
          { refs: ['Construct#Xanz'] },
          { refs: ['Construct#Vydn'] },
          { refs: ['Construct#Lute'] },
          { refs: ['Construct#Kromak'] },
        ],
      },
      {
        menu: 'Stargazing',
        stacking: 'multiply',
        sources: [
          { refs: ['Stargazing#Taurus'] },
          { refs: ['Stargazing#Scorpio'] },
        ],
      },
      {
        menu: 'Fishing',
        stacking: 'multiply',
        sources: [{ refs: ['Fishing#Upgrades_T1_PickaxeAndBombDamage'] }],
      },
      {
        menu: 'Arcanist',
        stacking: 'multiply',
        sources: [{ refs: ['Arcanist#DiggyDiggyHole'] }],
      },
      {
        menu: 'Upgrades',
        stacking: 'multiply',
        sources: [
          { refs: ['Upgrades#Upgrades_All_UpgradePickaxe'] },
          { refs: ['Upgrades#Upgrades_W1_PickaxeDamage_1'] },
          { refs: ['Upgrades#Upgrades_W1_PickaxeDamage_2'] },
          { refs: ['Upgrades#Upgrades_W1_PickaxeDamage_3'] },
          { refs: ['Upgrades#Upgrades_W1_PickaxeDamage_4'] },
          { refs: ['Upgrades#Upgrades_W1_PickaxeDamage_5'] },
          { refs: ['Upgrades#Upgrades_W1_PickaxeDamagePerCardOwned'] },
          { refs: ['Upgrades#Upgrades_W2_PickaxeDamagePerStatueOwned_1'] },
          { refs: ['Upgrades#Upgrades_W2_PickaxeDamagePerStatueOwned_2'] },
          { refs: ['Upgrades#Upgrades_W2_PickaxeDamage'] },
          { refs: ['Upgrades#Upgrades_W2_PickaxeDamagePerPolyCard'] },
          { refs: ['Upgrades#Upgrades_W3_PickaxeDamage'] },
          { refs: ['Upgrades#Upgrades_W3_PickaxeAndBombDamage'] },
          { refs: ['Upgrades#Upgrades_W4_PickaxeDamage'] },
          { refs: ['Upgrades#Upgrades_W4_PickaxeAndBombDamage_1'] },
          { refs: ['Upgrades#Upgrades_W4_PickaxeAndBombDamage_2'] },
        ],
      },
      {
        menu: 'Contracts',
        stacking: 'multiply',
        sources: [
          { refs: ['Contracts#Upgrades_W1_PickaxeDamagePerContractComplete'] },
          { refs: ['Contracts#Upgrades_W1_PickaxeDamage'] },
          { refs: ['Contracts#Upgrades_W3_PickaxeAndBombDamage'] },
        ],
      },
    ],
  },
  {
    stat: 'Pickaxe Attack Speed',
    menus: [
      {
        menu: 'Items',
        stacking: 'multiply',
        sources: [{ refs: ['Items#BananaCoffee'] }],
      },
      {
        menu: 'Upgrades',
        stacking: 'multiply',
        sources: [
          {
            refs: ['Upgrades#Upgrades_W1_PickaxeAttackSpeed_1'],
            stacking: 'add',
          },
          { refs: ['Upgrades#Upgrades_W1_PickaxeAttackSpeed_2'] },
        ],
      },
    ],
  },
  {
    stat: 'Pickaxe Radius',
    menus: [
      {
        menu: 'Prestige',
        stacking: 'multiply',
        sources: [
          {
            refs: ['Prestige#Artifacts_T1_PickaxeRadius'],
            stacking: 'multiply',
          },
        ],
      },
      {
        menu: 'Items',
        stacking: 'multiply',
        sources: [{ refs: ['Items#Bread'] }],
      },
      {
        menu: 'Skill-Tree',
        stacking: 'multiply',
        sources: [{ refs: ['Skill-Tree#SuperDamage'] }],
      },
      {
        menu: 'Upgrades',
        stacking: 'multiply',
        sources: [
          {
            refs: ['Upgrades#Upgrades_W1_PickaxeRadius'],
            stacking: 'multiply',
          },
        ],
      },
    ],
  },
  {
    stat: 'Pickaxe Crit Chance',
    menus: [
      {
        menu: 'Items',
        stacking: 'multiply',
        sources: [
          { refs: ['Items#Apple'], stacking: 'add' },
          { refs: ['Items#JuicyPlums'] },
        ],
      },
      {
        menu: 'Skill-Tree',
        stacking: 'multiply',
        sources: [{ refs: ['Skill-Tree#LuckyStrikes'] }],
      },
      {
        menu: 'Upgrades',
        stacking: 'multiply',
        sources: [
          {
            refs: ['Upgrades#Upgrades_W1_PickaxeCritChance_1'],
            stacking: 'multiply',
          },
          {
            refs: ['Upgrades#Upgrades_W1_PickaxeCritChance_2'],
            stacking: 'multiply',
          },
          {
            refs: ['Upgrades#Upgrades_W1_PickaxeCritChance_3'],
            stacking: 'multiply',
          },
        ],
      },
    ],
  },
  {
    stat: 'Pickaxe Crit Damage',
    menus: [
      {
        menu: 'Items',
        stacking: 'multiply',
        sources: [
          { refs: ['Items#Pike'], stacking: 'add' },
          { refs: ['Items#JuicyPlums'] },
        ],
      },
      {
        menu: 'Skill-Tree',
        stacking: 'multiply',
        sources: [
          { refs: ['Skill-Tree#LuckyStrikes'] },
          { refs: ['Skill-Tree#SuperDamage'] },
        ],
      },
      {
        menu: 'Upgrades',
        stacking: 'multiply',
        sources: [
          {
            refs: ['Upgrades#Upgrades_W1_PickaxeCritDamage_1'],
            stacking: 'multiply',
          },
          {
            refs: ['Upgrades#Upgrades_W1_PickaxeCritDamage_2'],
            stacking: 'multiply',
          },
        ],
      },
      {
        menu: 'Contracts',
        stacking: 'multiply',
        sources: [
          {
            refs: ['Contracts#Upgrades_W1_PickaxeCritDamage'],
            stacking: 'multiply',
          },
        ],
      },
    ],
  },
  {
    stat: 'Pickaxe Super Crit Chance',
    menus: [
      {
        menu: 'Prestige',
        stacking: 'multiply',
        sources: [{ refs: ['Prestige#Artifacts_T2_PickaxeSuperCritChance'] }],
      },
      {
        menu: 'Skills',
        stacking: 'multiply',
        sources: [{ refs: ['Skill-Tree#WaitMyCritsCanCrit'] }],
      },
      {
        menu: 'Challenges',
        stacking: 'multiply',
        sources: [
          { refs: ['Challenges#RegularReward_PickaxeSuperCritChance'] },
          { refs: ['Challenges#RegularReward_PickaxeandBombSuperCritChance'] },
        ],
      },
      {
        menu: 'Cards',
        stacking: 'multiply',
        sources: [{ refs: ['Cards#CardEffects_Pets_Dwarf'] }],
      },
      {
        menu: 'Upgrades',
        stacking: 'multiply',
        sources: [
          { refs: ['Upgrades#Upgrades_W1_PickaxeSuperCritChance'] },
          { refs: ['Upgrades#Upgrades_W2_PickaxeSuperCritChance'] },
        ],
      },
      {
        menu: 'Contracts',
        stacking: 'multiply',
        sources: [{ refs: ['Contracts#Upgrades_W1_PickaxeSuperCritChance'] }],
      },
    ],
  },
  {
    stat: 'Pickaxe Super Crit Damage',
    menus: [
      {
        menu: 'Challenges',
        stacking: 'multiply',
        sources: [
          { refs: ['Challenges#RegularReward_PickaxeSuperCritDamage'] },
        ],
      },
      {
        menu: 'Upgrades',
        stacking: 'multiply',
        sources: [{ refs: ['Upgrades#Upgrades_W1_PickaxeSuperCritDamage'] }],
      },
    ],
  },
  {
    stat: 'Pickaxe Ultra Crit Chance',
    menus: [
      {
        menu: 'Skills',
        stacking: 'multiply',
        sources: [
          { refs: ['Skill-Tree#WaitMySuperCritsCanCrit'] },
          { refs: ['Skill-Tree#TonsOfDamage'] },
        ],
      },
      {
        menu: 'Cards',
        stacking: 'multiply',
        sources: [{ refs: ['Cards#CardEffects_Pets_Dwarf'] }],
      },
      {
        menu: 'Pets',
        stacking: 'multiply',
        sources: [{ refs: ['Pets#tabber-Dwarf_2'] }],
      },
      {
        menu: 'Upgrades',
        stacking: 'multiply',
        sources: [
          { refs: ['Upgrades#Upgrades_W1_PickaxeUltraCritChance'] },
          { refs: ['Upgrades#Upgrades_W2_PickaxeUltraCritChance'] },
        ],
      },
      {
        menu: 'Contracts',
        stacking: 'multiply',
        sources: [
          { refs: ['Contracts#Upgrades_W2_PickaxeAndBombUltraCritChance'] },
        ],
      },
    ],
  },
  {
    stat: 'Pickaxe Ultra Crit Damage',
    base: { value: 3, unit: 'x' },
    menus: [],
  },
  {
    stat: 'Pickaxe Omega Crit Chance',
    menus: [
      {
        menu: 'Prestige',
        stacking: 'multiply',
        sources: [{ refs: ['Prestige#Artifacts_T4_PickaxeOmegaCritChance'] }],
      },
      {
        menu: 'Skills',
        stacking: 'multiply',
        sources: [{ refs: ['Skill-Tree#WaitMyUltraCritsCanCrit'] }],
      },
      {
        menu: 'Upgrades',
        stacking: 'multiply',
        sources: [{ refs: ['Upgrades#Upgrades_W2_PickaxeOmegaCritChance'] }],
      },
      {
        menu: 'Contracts',
        stacking: 'multiply',
        sources: [
          { refs: ['Contracts#Upgrades_W3_PickaxeAndBombOmegaCritChance'] },
        ],
      },
    ],
  },
  {
    stat: 'Pickaxe Omega Crit Damage',
    base: { value: 3, unit: 'x' },
    menus: [],
  },
] as const satisfies readonly StatListing[];
