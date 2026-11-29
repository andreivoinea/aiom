import { Schema } from 'effect';
import { describe, expect, it } from 'vitest';
import { CostSpecShape } from '../schema/cost';
import { WikiSource } from '../schema/source';
import * as costs from './costs';
import * as data from './events';
import * as guide from './guide';
import {
  EmporiumOffer,
  EventConstants,
  EventMonsterScaling,
  EventSeason,
  EventUpgrade,
  EventWaveReward,
} from './schema';

const decodes = (schema: Schema.ConstraintDecoder<unknown>, value: unknown) => {
  expect(() => Schema.decodeUnknownSync(schema)(value)).not.toThrow();
};

describe('event data decodes', () => {
  it('sources', () => {
    for (const s of [data.source, costs.source, guide.source]) {
      expect(Schema.decodeUnknownSync(WikiSource)(s)).toEqual(s);
    }
  });

  it('tables and cost specs', () => {
    decodes(Schema.Array(EventSeason), data.eventSeasons);
    decodes(Schema.Array(EventWaveReward), data.eventWaveRewards);
    decodes(Schema.Array(EventUpgrade), data.eventUpgrades);
    decodes(Schema.Array(EmporiumOffer), data.emporiumOffers);
    decodes(Schema.Array(EventMonsterScaling), guide.eventMonsterScaling);
    decodes(EventConstants, guide.eventConstants);
    const specs = [
      ...Object.values(costs.eventUpgradeCosts),
      ...Object.values(data.emporiumCosts),
    ];
    expect(specs).toHaveLength(39);
    for (const spec of specs) decodes(CostSpecShape, spec);
  });

  it('keys every cost series by an existing id', () => {
    const upgradeIds = data.eventUpgrades.map((u) => u.id);
    expect(new Set(upgradeIds).size).toBe(37);
    expect(Object.keys(costs.eventUpgradeCosts)).toEqual(upgradeIds);
    const offerIds = data.emporiumOffers.map((o) => o.id);
    for (const id of Object.keys(data.emporiumCosts)) {
      expect(offerIds).toContain(id);
    }
    for (const upgrade of data.eventUpgrades) {
      const spec = Object.entries(costs.eventUpgradeCosts).find(
        ([id]) => id === upgrade.id,
      )?.[1];
      expect(spec?.resources[0].resource).toBe(upgrade.currency);
    }
  });
});

// Events rev 32654, Guides/Events Guide rev 32652.
describe('event values match the wiki', () => {
  it('wave rewards add up to the rewards summary', () => {
    const totals = new Map<string, number>();
    for (const { reward } of data.eventWaveRewards) {
      if (reward.kind === 'resource') {
        totals.set(
          reward.resource,
          (totals.get(reward.resource) ?? 0) + reward.amount,
        );
      }
    }
    expect(Object.fromEntries(totals)).toEqual({
      Gems: 655,
      'Skill Bits': 72,
      Gifts: 60,
      'Charge Magnet': 10,
      'Blue Cow': 8,
      'Primal Meat': 5,
      'Item Chests': 71,
      'Relic Chests': 65,
      'Mythic Chests': 2,
    });
    expect(data.eventWaveRewards).toHaveLength(40);
  });

  it('upgrades and seasons', () => {
    expect(data.eventSeasons.map((e) => e.id)).toEqual([
      'valentines',
      'easter',
      'magma',
      'summer',
      'halloween',
      'christmas',
    ]);
    const tier = (t: EventUpgrade['tier']) =>
      data.eventUpgrades.filter((u) => u.tier === t).length;
    expect([tier('gem'), tier(1), tier(2), tier(3), tier(4)]).toEqual([
      4, 10, 7, 8, 8,
    ]);
    expect(data.eventUpgrades[4]).toMatchObject({
      id: 't1_1_attack_damage',
      baseMaxLevel: 50,
      currency: 'Event Currency A',
    });
  });

  it('monster scaling and player constants', () => {
    expect(guide.eventMonsterScaling[0]).toEqual({
      stat: 'max_hp',
      base: 11,
      perWave: 7,
    });
    expect(guide.eventConstants).toMatchObject({
      playerBaseMaxHp: 100,
      playerBaseAttackDamage: 10,
      prestigeStep: 0.1,
      firstPrestigeWave: 10,
      wavesPerPrestigeRank: 5,
    });
  });
});
