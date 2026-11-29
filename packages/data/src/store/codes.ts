import type { WikiSource } from '../schema/source';
import type { RewardCode } from './schema';

// Extracted from the Codes article (reward codes table).

export const source = {
  page: 'Codes',
  revid: 32982,
  permalink: 'https://shminer.miraheze.org/w/index.php?oldid=32982',
  fetched: '2026-11-28',
  gameVersion: '2.2.21',
} as const satisfies WikiSource;

/** Reward codes as the page lists them; some may have expired. */
export const rewardCodes = [
  {
    code: 'CODE',
    rewards: [{ unlock: 'code_misc_card' }],
    cloudSave: false,
    requirement: {
      mode: 'AND',
      criteria: [
        {
          criteriaMenu: 'Obelisk',
          criteriaId: 'Level',
          operator: '>=',
          criterion: 15,
        },
      ],
    },
  },
  {
    code: 'WORLDTWOBABY',
    rewards: [{ resource: 'Gifts', amount: 20 }],
    cloudSave: false,
    requirement: {
      mode: 'AND',
      criteria: [
        {
          criteriaMenu: 'Construct',
          criteriaId: 'World 2 Monument',
          operator: '>=',
          criterion: 1,
        },
      ],
    },
  },
  {
    code: 'WTHREEPTWO',
    rewards: [{ resource: 'Gifts', amount: 30 }],
    cloudSave: false,
    requirement: {
      mode: 'AND',
      criteria: [
        {
          criteriaMenu: 'Construct',
          criteriaId: 'World 3 Monument',
          operator: '>=',
          criterion: 1,
        },
      ],
    },
  },
  {
    code: 'ANOTHERWORLDMAKEITSTOP',
    rewards: [{ resource: 'Gifts', amount: 40 }],
    cloudSave: false,
    requirement: {
      mode: 'AND',
      criteria: [
        {
          criteriaMenu: 'Construct',
          criteriaId: 'World 4 Monument',
          operator: '>=',
          criterion: 1,
        },
      ],
    },
  },
  {
    code: 'KOSH',
    rewards: [
      { resource: 'Relic Chests', amount: 50 },
      { resource: 'Blue Cow', amount: 10 },
    ],
    cloudSave: false,
  },
  {
    code: 'KOSHROUNDTWO',
    rewards: [
      { resource: 'Gems', amount: 250 },
      { resource: 'Skill Points', amount: 2 },
    ],
    cloudSave: false,
  },
  {
    code: 'OSRS',
    rewards: [
      { resource: 'Relic Chests', amount: 25 },
      { resource: 'Gifts', amount: 10 },
    ],
    cloudSave: false,
  },
  {
    code: 'TWENTYGIFTSPLS',
    rewards: [{ resource: 'Gifts', amount: 20 }],
    cloudSave: false,
  },
  {
    code: 'FOUNDERCODE',
    rewards: [{ resource: 'Gifts', amount: 50 }],
    cloudSave: true,
    requirement: {
      mode: 'AND',
      criteria: [
        {
          criteriaMenu: 'Founder',
          criteriaId: 'Tier',
          operator: '>=',
          criterion: 1,
        },
      ],
    },
  },
  {
    code: 'ENRQPGCJSMLVSZ',
    rewards: [{ resource: 'Gifts', amount: 10 }],
    cloudSave: true,
  },
  {
    code: 'OBELISKREDDIT',
    rewards: [{ resource: 'Gifts', amount: 5 }],
    cloudSave: true,
  },
  {
    code: 'DISCORDTWOFIVEK',
    rewards: [{ resource: 'Gifts', amount: 25 }],
    cloudSave: true,
  },
  {
    code: 'HELLOTHETOWERPLAYERS',
    rewards: [
      { resource: 'Gifts', amount: 10 },
      { resource: 'Gems', amount: 250 },
    ],
    cloudSave: true,
  },
  {
    code: 'MAIKERU',
    rewards: [
      { resource: 'Gifts', amount: 10 },
      { resource: 'Gems', amount: 100 },
    ],
    cloudSave: true,
  },
  {
    code: 'FRAY',
    rewards: [{ resource: 'Mythic Chests', amount: 1 }],
    cloudSave: true,
  },
  {
    code: 'TELLACON',
    rewards: [{ resource: 'Relic Chests', amount: 50 }],
    cloudSave: true,
  },
  {
    code: 'TELLACONCODE',
    rewards: [
      { resource: 'Gifts', amount: 10 },
      { resource: 'Blue Cow', amount: 10 },
    ],
    cloudSave: false,
  },
  {
    code: 'BIGDUMB',
    rewards: [
      { resource: 'Gems', amount: 100 },
      { resource: 'Blue Cow', amount: 10 },
    ],
    cloudSave: true,
  },
  {
    code: 'MAGOODOG',
    rewards: [{ resource: 'Relic Chests', amount: 50 }],
    cloudSave: true,
  },
  {
    code: 'VERF',
    rewards: [{ resource: 'Gifts', amount: 10 }],
    cloudSave: true,
  },
  {
    code: 'ALIEN',
    rewards: [
      { resource: 'Gifts', amount: 5 },
      { resource: 'Relic Chests', amount: 20 },
    ],
    cloudSave: true,
  },
  {
    code: 'FIVEPERCENTTOONEMILLION',
    rewards: [{ resource: 'Gifts', amount: 50 }],
    cloudSave: true,
  },
  {
    code: 'POHX',
    rewards: [{ resource: 'Gifts', amount: 5 }],
    cloudSave: true,
  },
  {
    code: 'FOUNDERTIERTEN',
    rewards: [{ resource: 'Gifts', amount: 100 }],
    cloudSave: false,
    requirement: {
      mode: 'AND',
      criteria: [
        {
          criteriaMenu: 'Founder',
          criteriaId: 'Tier',
          operator: '>=',
          criterion: 10,
        },
      ],
    },
  },
  {
    code: 'DRSWELL',
    rewards: [{ resource: 'Gifts', amount: 5 }],
    cloudSave: true,
  },
  {
    code: 'TENHOURSDOWNTENGIFTSUP',
    rewards: [{ resource: 'Gifts', amount: 10 }],
    cloudSave: true,
  },
  {
    code: 'THATSRIGHTMOREGIFTSBABY',
    rewards: [{ resource: 'Gifts', amount: 70 }],
    cloudSave: true,
  },
  {
    code: 'ITSMYBIRTHDAYBUYFOUNDERSTHANKS',
    rewards: [{ resource: 'Gifts', amount: 33 }],
    cloudSave: true,
  },
  {
    code: 'FRAYGOTAGEM',
    rewards: [{ resource: 'Gifts', amount: 5 }],
    cloudSave: true,
  },
  {
    code: 'ANYONEUPEATINGTHEYTURKEY',
    rewards: [{ resource: 'Gifts', amount: 20 }],
    cloudSave: true,
  },
] satisfies readonly RewardCode[];
