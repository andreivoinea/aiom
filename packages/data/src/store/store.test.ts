import { Schema } from 'effect';
import { describe, expect, it } from 'vitest';
import { WikiSource } from '../schema/source';
import * as codes from './codes';
import * as founder from './founder';
import {
  EventBundle,
  FounderJackpot,
  FounderTier,
  FoundersBundle,
  FreebieConstants,
  GemPack,
  GemUpgrade,
  GemUpgradeCapSources,
  GiftMultiplier,
  GiftRoll,
  GiftStackableRoll,
  Perk,
  PerkBundle,
  PriceItem,
  ResourcePack,
  RewardCode,
  SkinConstants,
  SkinReward,
  StoreEffect,
  SupplyDrop,
  ValuePack,
} from './schema';
import * as skins from './skins';
import * as store from './store';

const decodes = (schema: Schema.ConstraintDecoder<unknown>, value: unknown) => {
  expect(() => Schema.decodeUnknownSync(schema)(value)).not.toThrow();
};

function byId<T extends { readonly id: string }>(
  rows: readonly T[],
  id: string,
): T {
  const row = rows.find((r) => r.id === id);
  if (row === undefined) throw new Error(`no row ${id}`);
  return row;
}

describe('store, founder, skin and code data decodes', () => {
  it('sources', () => {
    for (const s of [
      store.source,
      founder.source,
      skins.source,
      codes.source,
    ]) {
      expect(Schema.decodeUnknownSync(WikiSource)(s)).toEqual(s);
    }
  });

  it('tables', () => {
    decodes(FreebieConstants, store.freebieConstants);
    decodes(Schema.Array(ValuePack), store.valuePacks);
    decodes(EventBundle, store.eventBundle);
    decodes(Schema.Array(GiftRoll), store.giftRolls);
    decodes(Schema.Array(GiftMultiplier), store.giftMultipliers);
    decodes(Schema.Array(GiftStackableRoll), store.giftStackableRolls);
    decodes(Schema.Array(Perk), store.perks);
    decodes(Schema.Array(PerkBundle), store.perkBundles);
    decodes(FoundersBundle, store.foundersBundle);
    decodes(Schema.Array(ResourcePack), store.resourcePacks);
    decodes(Schema.Array(PriceItem), store.gemUnlocks);
    decodes(Schema.Array(GemUpgrade), store.gemUpgrades);
    decodes(GemUpgradeCapSources, store.gemUpgradeCapSources);
    decodes(Schema.Array(GemPack), store.gemPacks);
    decodes(Schema.Array(FounderTier), founder.founderTiers);
    decodes(Schema.Array(SupplyDrop), founder.supplyDrops);
    decodes(Schema.Array(FounderJackpot), founder.supplyDropJackpots);
    decodes(Schema.Array(SkinReward), skins.skinRewards);
    decodes(SkinConstants, skins.skinConstants);
    decodes(Schema.Array(RewardCode), codes.rewardCodes);
  });

  it('keeps the per suffix check of the effect grammar', () => {
    expect(() =>
      Schema.decodeUnknownSync(StoreEffect)({
        stat: 'Relic Chest Chance',
        operator: '+',
        value: 1,
        unit: '%',
        per: '250 Relics Opened',
      }),
    ).toThrow(/perAmount must be the leading number of per/);
  });

  it('allows compounds only on a factor line', () => {
    expect(() =>
      Schema.decodeUnknownSync(StoreEffect)({
        stat: 'Chest Meter Fill Rate',
        operator: '+',
        value: 5,
        unit: 'x',
        compounds: true,
      }),
    ).toThrow(/compounds needs a factor line/);
  });

  it('has unique ids and resolvable perk references', () => {
    for (const rows of [store.valuePacks, store.perks, store.gemUpgrades]) {
      const ids = rows.map((r) => r.id);
      expect(new Set(ids).size).toBe(ids.length);
    }
    const perkIds = store.perks.map((p) => p.id);
    for (const bundle of store.perkBundles) {
      for (const perk of bundle.perks) expect(perkIds).toContain(perk);
    }
  });
});

// Store rev 31921, Founder rev 32612, Skins rev 32935, Codes rev 32982.
describe('store values match the wiki', () => {
  it('value packs', () => {
    expect(store.valuePacks).toHaveLength(43);
    expect(byId(store.valuePacks, 'spellslinger_bundle').contents).toEqual([
      { resource: 'Frogurt', amount: 25 },
      { resource: 'Divine Chests', amount: 1 },
      { resource: 'Gems', amount: 5250 },
      { resource: 'Relic Chests', amount: 425 },
    ]);
    expect(byId(store.valuePacks, 'drone_catalyst_bundle')).toMatchObject({
      effects: [
        { stat: 'Drone Exp Gain', value: 1.35, unit: 'x' },
        { stat: 'Fuel Duration', value: 1.1, unit: 'x' },
      ],
      unlock: 'Obelisk 35',
      vipPoints: 560,
    });
  });

  it('effects keep how they apply: a factor, an added amount, a compounding factor', () => {
    const effects = byId(
      store.valuePacks,
      'bomber_extraordinaire_bundle',
    ).effects;
    // `Bomb Capacity 1.10x` is ×1.10; `+5x Plenty Bomb Multi` adds 5 to the multiplier.
    expect(effects).toContainEqual({
      stat: 'Bomb Capacity',
      operator: '',
      value: 1.1,
      unit: 'x',
    });
    expect(effects).toContainEqual({
      stat: 'Plenty Bomb Multi',
      operator: '+',
      value: 5,
      unit: 'x',
    });
    // `5x per level (multiplicative)`: ×5 per level, compounding.
    expect(byId(store.gemUpgrades, 'chest_meter_fill_rate').perLevel).toEqual([
      {
        stat: 'Chest Meter Fill Rate',
        operator: '',
        value: 5,
        unit: 'x',
        compounds: true,
      },
    ]);
  });

  it('gift rolls: 12 base slots at 1/12 and 20 rare rolls', () => {
    const base = store.giftRolls.filter((r) => r.roll === 'base');
    expect(new Set(base.map((r) => r.slot)).size).toBe(12);
    expect(base).toHaveLength(19);
    for (const r of base) expect(r.chance).toBeCloseTo(1 / 12, 15);
    const rare = store.giftRolls.filter((r) => r.roll === 'rare');
    expect(rare).toHaveLength(20);
    expect(rare.at(-1)).toMatchObject({
      reward: { resource: 'Divine Chests' },
      chance: 1 / 2500,
    });
  });

  it('the skin rolls keep their place and chance and fall back to 80-130 Gems or 25 Gifts', () => {
    const none = (criteriaId: string) => ({
      mode: 'AND',
      criteria: [
        { criteriaMenu: 'Skins', criteriaId, operator: '=', criterion: 0 },
      ],
    });
    const rare = store.giftRolls.filter((r) => r.roll === 'rare');
    const replaced = rare.filter((r) => 'replacement' in r);
    expect(replaced.map((r) => rare.indexOf(r))).toEqual([17, 18]);
    expect(replaced).toMatchObject([
      {
        reward: { resource: 'Miner Skin' },
        chance: 1 / 200,
        replacement: {
          when: none('Unowned Miner Skins'),
          reward: { kind: 'resource', resource: 'Gems', min: 80, max: 130 },
        },
      },
      {
        reward: { resource: 'Gilded Miner Skin' },
        chance: 1 / 2000,
        replacement: {
          when: none('Gildable Miner Skins'),
          reward: { kind: 'resource', resource: 'Gifts', min: 25, max: 25 },
        },
      },
    ]);
  });

  it('gem upgrades, packs and freebie values', () => {
    expect(byId(store.gemUpgrades, 'pickaxe_damage')).toEqual({
      id: 'pickaxe_damage',
      name: 'Pickaxe Damage',
      perLevel: [
        { stat: 'Pickaxe Damage', operator: '+', value: 0.2, unit: 'x' },
      ],
      baseMaxLevel: 10,
      gemCost: 200,
    });
    expect(
      byId(store.resourcePacks, 'mythic_gift_pack').contents,
    ).toContainEqual({ resource: 'Gifts', amount: 20, maxAmount: 25 });
    expect(byId(store.gemPacks, 'huge_gem_pack')).toEqual({
      id: 'huge_gem_pack',
      gems: 5250,
      bonusPercent: 40,
    });
    expect(store.freebieConstants).toMatchObject({
      cooldownSeconds: 600,
      bankedMaxF2p: 184,
      gemsMaxIap: 116,
      maxGiftLootMultiplier: 1500,
    });
  });

  it('founder tiers grow by their per-tier step to the tier-13 value', () => {
    expect(founder.founderTiers).toHaveLength(13);
    for (const t of founder.founderTiers) {
      if (t.perTier !== null) {
        expect(t.base + t.perTier * (13 - t.tier)).toBeCloseTo(t.atTier13, 12);
      }
    }
    expect(founder.highestWorldMultiplier).toEqual([1, 2, 4, 25]);
    expect(founder.supplyDropJackpots).toHaveLength(10);
  });

  it('skin rewards and codes', () => {
    expect(skins.skinRewards).toHaveLength(22);
    expect(skins.skinRewards[0]).toEqual({
      skins: 1,
      mythicRelicChance: 1 / 98,
    });
    expect(skins.skinRewards.at(-1)).toEqual({
      skins: 22,
      unlockItem: 'golden_chaos_totem',
    });
    expect(codes.rewardCodes).toHaveLength(30);
    expect(codes.rewardCodes.find((c) => c.code === 'KOSH')?.rewards).toEqual([
      { resource: 'Relic Chests', amount: 50 },
      { resource: 'Blue Cow', amount: 10 },
    ]);
  });
});
