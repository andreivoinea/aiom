import * as data from '@aiom/data';
import {
  challengeRewards,
  contractUpgrades,
  droneData,
  type StatEffect,
  statLabels,
  statKeyUnknown,
  type StatScope,
  statScopes,
  type WikiEffect,
  workshopUpgrades,
} from '@aiom/data';
import * as arcanist from '@aiom/data/arcanist';
import * as archaeology from '@aiom/data/archaeology';
import * as bombs from '@aiom/data/bombs';
import * as cards from '@aiom/data/cards';
import * as challenges from '@aiom/data/challenges';
import * as chests from '@aiom/data/chests';
import * as construct from '@aiom/data/construct';
import * as contracts from '@aiom/data/contracts';
import * as drones from '@aiom/data/drones';
import * as events from '@aiom/data/events';
import * as fishing from '@aiom/data/fishing';
import * as floors from '@aiom/data/floors';
import * as items from '@aiom/data/items';
import * as lootbugs from '@aiom/data/lootbugs';
import * as obelisk from '@aiom/data/obelisk';
import * as ores from '@aiom/data/ores';
import * as pets from '@aiom/data/pets';
import * as prestige from '@aiom/data/prestige';
import * as skillTree from '@aiom/data/skill-tree';
import * as stargazing from '@aiom/data/stargazing';
import * as store from '@aiom/data/store';
import * as upgrades from '@aiom/data/upgrades';
import * as workshop from '@aiom/data/workshop';
import { describe, expect, it } from 'vitest';
import { statTotal } from './stat';
import { keyedSource, resolveStat } from './stat-key';

const packages = {
  arcanist,
  archaeology,
  bombs,
  cards,
  challenges,
  chests,
  construct,
  contracts,
  drones,
  events,
  fishing,
  floors,
  items,
  lootbugs,
  obelisk,
  ores,
  pets,
  prestige,
  'skill-tree': skillTree,
  stargazing,
  store,
  upgrades,
  workshop,
} satisfies Record<StatScope, object>;

describe('stat-key registry coverage (D30)', () => {
  it('scopes match the data packages, and every root export is walked in its own', () => {
    // @aiom/data's tests check statScopes against the package dirs.
    expect(Object.keys(packages).sort()).toEqual([...statScopes].sort());
    // A root export that holds labels is a scope package's export, so its labels are resolved in
    // that package's scope (by origin: a label text another package also has is no proof).
    const walked = new Set<unknown>(
      Object.values(packages).flatMap((module) =>
        Object.values<unknown>(module),
      ),
    );
    const outside = Object.entries(data)
      .filter(([, value]) => statLabels(value).length > 0 && !walked.has(value))
      .map(([name]) => name);
    expect(outside).toEqual([]);
  });

  it('resolves every effect label in packages/data except statKeyUnknown', () => {
    const unresolved = new Set<string>();
    for (const scope of statScopes) {
      for (const { label, entity } of statLabels(packages[scope])) {
        if (resolveStat(label, scope, entity) === undefined) {
          unresolved.add(`${scope}|${label}`);
        }
      }
    }
    expect([...unresolved].sort()).toEqual([...statKeyUnknown].sort());
  });
});

describe('resolveStat', () => {
  it('matches labels case-insensitively with whitespace collapsed (D30)', () => {
    // Stats/Lootbugs writes Banked Lootbug Cap; User:Painezor/Stats names it Lootbug Bank Cap.
    expect(resolveStat('  banked   LOOTBUG cap ')).toEqual({
      key: 'lootbug_bank_cap',
      format: 'flat',
    });
    expect(resolveStat('Lootbug Bank Cap')?.key).toBe('lootbug_bank_cap');
  });

  it('gives Archaeology XP its own key (D30)', () => {
    expect(resolveStat('Archaeology Exp Gain', 'archaeology')?.key).toBe(
      'archaeology_exp_multi',
    );
    expect(resolveStat('Experience Gain', 'archaeology')?.key).toBe(
      'experience_multi',
    );
  });

  it('resolves a generic label by its package (D34 (1))', () => {
    expect(resolveStat('Damage', 'archaeology')?.key).toBe(
      'archaeology_damage',
    );
    expect(resolveStat('Damage', 'events')?.key).toBe('event_attack_damage');
    expect(resolveStat('Damage', 'ores')?.key).toBe('ore_mod_damage');
    expect(resolveStat('Damage', 'cards')).toBeUndefined();
    // The Dwarf pet's Ultra Crit Chance is the pickaxe's (Stats/Pickaxe rev 29802).
    expect(resolveStat('Ultra Crit Chance', 'pets')?.key).toBe(
      'pickaxe_ultra_crit_chance',
    );
  });

  it('reads a family label as one stat per entity', () => {
    expect(resolveStat('Copper Ore Gain', 'cards')).toEqual({
      key: 'ore_gain',
      format: 'multiplier',
      entity: 'Copper',
    });
    expect(resolveStat('Copper Ore Gain', 'ores')).toBeUndefined();
    expect(resolveStat('Ore Gain', 'cards')).toBeUndefined();
  });

  it('reads a bomb or block card’s label as its own entity’s stat', () => {
    // Cards/Card Effects/Bombs rev 23919: a bomb card's recharge bonus is for its own bomb.
    // Cards/Card Effects/Archaeology rev 26715: a block card's Health, Exp and Loot are its block's.
    const lines = (id: string) => {
      const card = cards.cards.find((c) => c.id === id);
      return (card?.effects ?? []).map(({ effect }) =>
        resolveStat(effect.stat, 'cards', card?.entity),
      );
    };
    for (const [first, second, keys] of [
      [
        'basic_bomb',
        'chain_bomb',
        ['bomb_recharge_bonus_chance', 'bomb_recharge_bonus_count'],
      ],
      [
        't1_dirt_arch',
        't2_dirt_arch',
        [
          'archaeology_block_health',
          'archaeology_block_exp',
          'archaeology_block_loot',
        ],
      ],
    ] as const) {
      const [a, b] = [lines(first), lines(second)];
      expect(a.map((stat) => stat?.key)).toEqual(keys);
      expect(b.map((stat) => stat?.key)).toEqual(keys);
      expect(new Set(a.map((stat) => stat?.entity)).size).toBe(1);
      expect(a[0]?.entity).not.toBe(b[0]?.entity);
    }
    expect(resolveStat('Health', 'cards', 't1_dirt')).toEqual({
      key: 'archaeology_block_health',
      format: 'percent',
      entity: 't1_dirt',
    });
    // Without its entity the label names no one stat.
    expect(resolveStat('Health', 'cards')).toBeUndefined();
  });

  it('reads an unnamed label only on a card of its family’s kind', () => {
    // Cards/Card Effects/Archaeology rev 26715 and Bombs rev 23919: the block's and the bomb's own.
    expect(resolveStat('Health', 'cards', 't1_dirt')?.key).toBe(
      'archaeology_block_health',
    );
    expect(resolveStat('Health', 'cards', 'tin')).toBeUndefined();
    expect(resolveStat('Health', 'cards', 'basic_bomb')).toBeUndefined();
    expect(
      resolveStat('Bomb Recharge Bonus Chance', 'cards', 'basic_bomb')?.key,
    ).toBe('bomb_recharge_bonus_chance');
    expect(
      resolveStat('Bomb Recharge Bonus Chance', 'cards', 't1_dirt'),
    ).toBeUndefined();
    expect(resolveStat('Loot', 'cards', 'crab')).toBeUndefined();
  });

  it('carries a label’s per suffix and transform (D34 (4))', () => {
    expect(resolveStat('Pickaxe Damage Per Statue Owned', 'upgrades')).toEqual({
      key: 'pickaxe_damage',
      format: 'flat',
      per: 'Statue Owned',
    });
    expect(resolveStat('Tick Speed', 'drones')?.transform).toBe('inverse');
    // A skill node writes Tick Speed in seconds: no transform outside Drones.
    expect(resolveStat('Tick Speed', 'skill-tree')?.transform).toBeUndefined();
  });

  it('keeps the two freebie relic chest rolls apart', () => {
    // Stats/Misc-Unlisted rev 31582: the first roll (base 10%, skills) and an independent bonus
    // roll (Capitalist Bundle, Relic Chest misc card).
    expect(resolveStat('Freebie Relic Chance', 'store')?.key).toBe(
      'freebie_relic_chance',
    );
    expect(resolveStat('Freebie Bonus Relic Chance', 'store')?.key).toBe(
      'freebie_bonus_relic_chance',
    );
    expect(resolveStat('Extra Relic Chest Chance', 'cards')?.key).toBe(
      'freebie_bonus_relic_chance',
    );
  });

  it('files percent Coal Capacity bonuses under the multiplier, Talos under the flat cap', () => {
    // Stats/Drones rev 31215: Gasoline Guzzler, the Vydn and Infernal Midas cards multiply coal
    // capacity; the Talos idol adds to it after every other bonus.
    expect(resolveStat('Coal Capacity', 'skill-tree')?.key).toBe(
      'coal_capacity_multi',
    );
    expect(resolveStat('Coal Capacity', 'cards')?.key).toBe(
      'coal_capacity_multi',
    );
    expect(resolveStat('Coal Capacity', 'archaeology')?.key).toBe(
      'coal_capacity',
    );
  });

  it('keeps percent Coal Production apart from the generation time', () => {
    // Bug Magnet's +9% (Arcanist rev 32861) and Drone Juice's +0.015% (Items rev 32059) are percent
    // bonuses; Gasoline Guzzler's -10s (Skill-Tree rev 32714) and the Elixir's 3x speed (Drones
    // rev 32997) change the time.
    expect(resolveStat('Coal Production', 'arcanist')).toEqual({
      key: 'coal_production_bonus',
      format: 'percent',
    });
    expect(resolveStat('Coal Production', 'items')?.key).toBe(
      'coal_production_bonus',
    );
    expect(resolveStat('Coal Production', 'skill-tree')).toEqual({
      key: 'coal_generation_seconds',
      format: 'flat',
    });
    expect(resolveStat('Coal Production Speed', 'drones')?.transform).toBe(
      'inverse',
    );
  });

  it('reads the Zeus idol caps as relic caps', () => {
    // Archaeology rev 32882: "Legendary Vein and Star, Mythic Pet and Supernova Relic Caps +1".
    const zeus = [
      'Legendary Vein Cap',
      'Legendary Star Cap',
      'Mythic Pet Cap',
      'Supernova Relic Cap',
    ].map((label) => resolveStat(label, 'archaeology')?.key);
    expect(zeus).toEqual([
      'legendary_vein_relic_cap',
      'legendary_star_relic_cap',
      'mythic_pet_relic_cap',
      'supernova_relic_cap',
    ]);
  });

  it('reads the ore modifier Rainbow multi as the rainbow floor multiplier', () => {
    // Stats/Ore rev 32127 lists the floors with Carnivorian, Cognite, MVPD-1988 and Rumium ore
    // under Rainbow Floor Multiplier, and none of them under Rainbow Ore Multiplier.
    const carnivorian = ores.ores.find((ore) => ore.id === 'carnivorian');
    expect(carnivorian?.modifier).toMatchObject({
      effect: { stat: 'Rainbow multi' },
    });
    expect(resolveStat('Rainbow multi', 'ores')?.key).toBe(
      'rainbow_floor_multi',
    );
  });
});

const only = <T>(list: readonly T[] | undefined): T => {
  expect(list).toHaveLength(1);
  return (list ?? [])[0] as T;
};

describe('keyedSource', () => {
  it('multiplies Bar Upgrade Cost across menus by key (D32)', () => {
    // Challenge reward at level 3 → ×0.85, Contract upgrade at level 12 → ×0.40; the export
    // reports bar_upgrade_cost_reduction 0.34 (Guides/Working With ExportStats/example.json
    // rev 26131).
    const challenge = only(
      challengeRewards.find((r) => r.id === 'regular_bar_upgrade_costs')
        ?.effects,
    );
    const contract = only(
      contractUpgrades.find((u) => u.id === 'w1_upgrade_bar_cost')?.effects,
    );
    const sources = [
      keyedSource(challenge, 3, 'challenges'),
      keyedSource(contract, 12, 'contracts'),
    ].flatMap((source) => source ?? []);
    expect(sources.map((s) => s.stat)).toEqual([
      'bar_upgrade_cost_reduction',
      'bar_upgrade_cost_reduction',
    ]);
    expect(statTotal('bar_upgrade_cost_reduction', 1, sources)).toBeCloseTo(
      0.34,
      12,
    );
  });

  it('divides a time stat by a speed factor', () => {
    // Elixir buff "3x Fishing Tick Speed" (Drones rev 32997): Tick Speed is in seconds.
    const buff = only<StatEffect>(
      droneData.elixirBuffs.find((b) => b.id === '3x_fishing_tick_speed')
        ?.effects,
    );
    const source = keyedSource(buff, 1, 'drones');
    expect(source?.stat).toBe('fishing_tick_speed');
    expect(source?.value).toBeCloseTo(1 / 3, 12);
  });

  it('converts minutes and flips a reversed label', () => {
    // Store lines: Freebie Pack Cooldown Minutes -1, skin bonus Lootbug Gem Price -1.
    const minutes: StatEffect = {
      stat: 'Freebie Pack Cooldown Minutes',
      operation: 'add',
      gain: -1,
    };
    const price: StatEffect = {
      stat: 'Lootbug Gem Price',
      operation: 'add',
      gain: -1,
    };
    expect(keyedSource(minutes, 1, 'store')).toEqual({
      stat: 'freebie_cooldown_seconds',
      operation: 'add',
      value: -60,
    });
    expect(keyedSource(price, 1, 'store')).toEqual({
      stat: 'lootbug_gem_cost_reduction',
      operation: 'add',
      value: 1,
    });
  });

  it('files the world game-speed penalties and what lifts them under one key', () => {
    // Stats/Misc rev 30553: World 3 (until the Tier 1 notice upgrade) and World 4 (lifted by World
    // Quests) are Game Speed Multiplier sources. Their rows are `+N%` lines of a multiplier, which a
    // caller passes as N / 100. World 4's -80% and the first quest's -10%, which lifts it, give
    // 1 - 0.80 + 0.10 = 0.30 (Guides/Progression Guide rev 32939: lowered to -70%); the notice
    // upgrade's +30% cancels World 3's -30%.
    const world = (n: number) =>
      floors.worlds.find((w) => w.world === n)?.modifier;
    const quest = floors.worldQuests.find((q) => q.number === 1)?.reward;
    const notice = fishing.noticeUpgrades.find(
      (u) => u.id === 'notice_reward_14',
    )?.effects[0];
    const rows: [WikiEffect | undefined, StatScope][] = [
      [world(4), 'floors'],
      [quest?.kind === 'effect' ? quest.effect : undefined, 'floors'],
      [world(3), 'floors'],
      [notice, 'fishing'],
    ];
    expect(rows.map(([row]) => [row?.operator, row?.unit])).toEqual(
      Array(4).fill(['+', '%']),
    );
    const sources = rows.flatMap(([row, scope]) => {
      const delta: StatEffect = {
        stat: row?.stat ?? '',
        operation: 'add',
        gain: (row?.value ?? NaN) / 100,
      };
      return keyedSource(delta, 1, scope) ?? [];
    });
    expect(sources.map((s) => s.stat)).toEqual(
      Array(4).fill('game_speed_multi'),
    );
    expect(statTotal('game_speed_multi', 1, sources.slice(0, 2))).toBeCloseTo(
      0.3,
      12,
    );
    expect(statTotal('game_speed_multi', 1, sources.slice(2))).toBeCloseTo(
      1,
      12,
    );
  });

  it('skips a line whose bonus itemUpgrades owns (D34 (2))', () => {
    const hamburger = only(
      workshopUpgrades.find((u) => u.id === 'w3_hamburger_bonus')?.effects,
    );
    expect(keyedSource(hamburger, 5, 'workshop')).toBeUndefined();
  });

  it('rejects a label it cannot file under one key', () => {
    const add = (stat: string): StatEffect => ({
      stat,
      operation: 'add',
      gain: 1,
    });
    // Zeus's Mythic Pet Cap is a relic cap in Archaeology only.
    expect(() => keyedSource(add('Mythic Pet Cap'), 1, 'cards')).toThrow(
      /no stat key/,
    );
    expect(() => keyedSource(add('Copper Ore Gain'), 1, 'cards')).toThrow(
      RangeError,
    );
    // A per-entity label that names no entity (a bomb card's).
    expect(() =>
      keyedSource(add('Bomb Recharge Bonus Chance'), 1, 'cards'),
    ).toThrow(/per-entity/);
    // An added amount of a speed has no reciprocal.
    expect(() => keyedSource(add('Tick Speed'), 1, 'drones')).toThrow(
      RangeError,
    );
  });
});
