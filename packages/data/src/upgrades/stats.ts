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
      { menu: 'Prestige', sources: [{ refs: ['Prestige#tabber-Tier_1'] }] },
      {
        menu: 'Drones',
        sources: [
          { refs: ['Drones#minotaurDrone'] },
          { refs: ['Drones#Drone_Suit_Upgrades'] },
        ],
      },
      {
        menu: 'Items',
        sources: [
          { refs: ['Items#RockCake'] },
          { refs: ['Items#PrimalMeat'] },
          { refs: ['Items#Hamburger'], marker: '+' },
        ],
      },
      {
        menu: 'Relics',
        sources: [
          { refs: ['Chests#CommonRelic_PickaxeDamage'] },
          { refs: ['Chests#EpicRelic_PickaxeDamage'] },
        ],
      },
      {
        menu: 'Store',
        sources: [
          { refs: ['Store#Gem_Upgrades'] },
          { refs: ['Store#Founders_Bundle'] },
        ],
      },
      {
        menu: 'Workshop',
        sources: [
          { refs: ['Workshop#Upgrades_W1_PickaxeDamage'] },
          { refs: ['Workshop#Upgrades_W3_PickaxeDamage'] },
          { refs: ['Workshop#Upgrades_W3_HamburgerBonus'] },
          { refs: ['Workshop#Upgrades_W4_PickaxeAndBombDamage'] },
        ],
      },
      {
        menu: 'Skill-Tree',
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
        sources: [
          { refs: ['Cards#CardEffects_Misc_Alex'] },
          { refs: ['Cards#CardEffects_Pets_Dwarf'] },
          { refs: ['Cards#CardEffects_Drones_BearDrone'] },
        ],
      },
      {
        menu: 'Pets',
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
        sources: [
          { refs: ['Construct#Xanz'] },
          { refs: ['Construct#Vydn'] },
          { refs: ['Construct#Lute'] },
          { refs: ['Construct#Kromak'] },
        ],
      },
      {
        menu: 'Stargazing',
        sources: [
          { refs: ['Stargazing#Taurus'] },
          { refs: ['Stargazing#Scorpio'] },
        ],
      },
      {
        menu: 'Fishing',
        sources: [{ refs: ['Fishing#Upgrades_T1_PickaxeAndBombDamage'] }],
      },
      { menu: 'Arcanist', sources: [{ refs: ['Arcanist#DiggyDiggyHole'] }] },
      {
        menu: 'Upgrades',
        sources: [
          { refs: ['Upgrades#Upgrades_W1_UpgradePickaxe'] },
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
      { menu: 'Items', sources: [{ refs: ['Items#BananaCoffee'] }] },
      {
        menu: 'Upgrades',
        sources: [
          { refs: ['Upgrades#Upgrades_W1_PickaxeAttackSpeed_1'] },
          { refs: ['Upgrades#Upgrades_W1_PickaxeAttackSpeed_2'], marker: '+' },
        ],
      },
    ],
  },
  {
    stat: 'Pickaxe Radius',
    menus: [
      {
        menu: 'Prestige',
        sources: [
          { refs: ['Prestige#Artifacts_T1_PickaxeRadius'], marker: 'x' },
        ],
      },
      { menu: 'Items', sources: [{ refs: ['Items#Bread'] }] },
      { menu: 'Skill-Tree', sources: [{ refs: ['Skill-Tree#SuperDamage'] }] },
      {
        menu: 'Upgrades',
        sources: [
          { refs: ['Upgrades#Upgrades_W1_PickaxeRadius'], marker: 'x' },
        ],
      },
    ],
  },
  {
    stat: 'Pickaxe Crit Chance',
    menus: [
      {
        menu: 'Items',
        sources: [
          { refs: ['Items#Apple'] },
          { refs: ['Items#JuicyPlums'], marker: '+' },
        ],
      },
      { menu: 'Skill-Tree', sources: [{ refs: ['Skill-Tree#LuckyStrikes'] }] },
      {
        menu: 'Upgrades',
        sources: [
          { refs: ['Upgrades#Upgrades_W1_PickaxeCritChance_1'], marker: 'x' },
          { refs: ['Upgrades#Upgrades_W1_PickaxeCritChance_2'], marker: '+' },
          { refs: ['Upgrades#Upgrades_W1_PickaxeCritChance_3'], marker: '+' },
        ],
      },
    ],
  },
  {
    stat: 'Pickaxe Crit Damage',
    menus: [
      {
        menu: 'Items',
        sources: [
          { refs: ['Items#Pike'] },
          { refs: ['Items#JuicyPlums'], marker: '+' },
        ],
      },
      {
        menu: 'Skill-Tree',
        sources: [
          { refs: ['Skill-Tree#LuckyStrikes'] },
          { refs: ['Skill-Tree#SuperDamage'] },
        ],
      },
      {
        menu: 'Upgrades',
        sources: [
          { refs: ['Upgrades#Upgrades_W1_PickaxeCritDamage_1'], marker: 'x' },
          { refs: ['Upgrades#Upgrades_W1_PickaxeCritDamage_2'], marker: '+' },
        ],
      },
      {
        menu: 'Contracts',
        sources: [
          { refs: ['Contracts#Upgrades_W1_PickaxeCritDamage'], marker: 'x' },
        ],
      },
    ],
  },
  {
    stat: 'Pickaxe Super Crit Chance',
    menus: [
      {
        menu: 'Prestige',
        sources: [{ refs: ['Prestige#Artifacts_T2_PickaxeSuperCritChance'] }],
      },
      {
        menu: 'Skills',
        sources: [{ refs: ['Skill-Tree#WaitMyCritsCanCrit'] }],
      },
      {
        menu: 'Challenges',
        sources: [
          { refs: ['Challenges#RegularReward_PickaxeSuperCritChance'] },
          { refs: ['Challenges#RegularReward_PickaxeandBombSuperCritChance'] },
        ],
      },
      { menu: 'Cards', sources: [{ refs: ['Cards#CardEffects_Pets_Dwarf'] }] },
      {
        menu: 'Upgrades',
        sources: [
          { refs: ['Upgrades#Upgrades_W1_PickaxeSuperCritChance'] },
          { refs: ['Upgrades#Upgrades_W2_PickaxeSuperCritChance'] },
        ],
      },
      {
        menu: 'Contracts',
        sources: [{ refs: ['Contracts#Upgrades_W1_PickaxeSuperCritChance'] }],
      },
    ],
  },
  {
    stat: 'Pickaxe Super Crit Damage',
    menus: [
      {
        menu: 'Challenges',
        sources: [
          { refs: ['Challenges#RegularReward_PickaxeSuperCritDamage'] },
        ],
      },
      {
        menu: 'Upgrades',
        sources: [{ refs: ['Upgrades#Upgrades_W1_PickaxeSuperCritDamage'] }],
      },
    ],
  },
  {
    stat: 'Pickaxe Ultra Crit Chance',
    menus: [
      {
        menu: 'Skills',
        sources: [
          { refs: ['Skill-Tree#WaitMySuperCritsCanCrit'] },
          { refs: ['Skill-Tree#TonsOfDamage'] },
        ],
      },
      { menu: 'Cards', sources: [{ refs: ['Cards#CardEffects_Pets_Dwarf'] }] },
      { menu: 'Pets', sources: [{ refs: ['Pets#tabber-Dwarf_2'] }] },
      {
        menu: 'Upgrades',
        sources: [
          { refs: ['Upgrades#Upgrades_W1_PickaxeUltraCritChance'] },
          { refs: ['Upgrades#Upgrades_W2_PickaxeUltraCritChance'] },
        ],
      },
      {
        menu: 'Contracts',
        sources: [
          { refs: ['Contracts#Upgrades_W2_PickaxeAndBombUltraCritChance'] },
        ],
      },
    ],
  },
  { stat: 'Pickaxe Ultra Crit Damage', menus: [] },
  {
    stat: 'Pickaxe Omega Crit Chance',
    menus: [
      {
        menu: 'Prestige',
        sources: [{ refs: ['Prestige#Artifacts_T4_PickaxeOmegaCritChance'] }],
      },
      {
        menu: 'Skills',
        sources: [{ refs: ['Skill-Tree#WaitMyUltraCritsCanCrit'] }],
      },
      {
        menu: 'Upgrades',
        sources: [{ refs: ['Upgrades#Upgrades_W2_OmegaCritChance'] }],
      },
      {
        menu: 'Contracts',
        sources: [
          { refs: ['Contracts#Upgrades_W3_PickaxeAndBombOmegaCritChance'] },
        ],
      },
    ],
  },
  { stat: 'Pickaxe Omega Crit Damage', menus: [] },
] as const satisfies readonly StatListing[];
