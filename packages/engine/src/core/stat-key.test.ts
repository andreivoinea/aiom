import * as data from '@aiom/data';
import {
  challengeRewards,
  contractUpgrades,
  droneData,
  type StatEffect,
  type StatScope,
  statScopes,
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

/** A label in one of an object's label fields: one stat, or a list of them. */
interface Line {
  readonly label: string;
  readonly itemUpgrade: boolean;
}

/**
 * Every stat label in `value`'s exported data: `stat` (effects, listings, stickers, drone gates),
 * `target` (item upgrades), `effect` (founder tiers, a string), `chanceStat`/`multiplierStat`
 * (floor layers) and `capIncreaseStats`. Event guides' `eventMonsterScaling` names monster stats
 * (`max_hp`), not labels.
 */
function linesIn(value: unknown, found: Line[], seen: WeakSet<object>): Line[] {
  if (typeof value !== 'object' || value === null || seen.has(value)) {
    return found;
  }
  seen.add(value);
  const itemUpgrade = 'itemUpgrade' in value && value.itemUpgrade === true;
  for (const [field, child] of Object.entries(value)) {
    if (field === 'eventMonsterScaling') continue;
    if (typeof child === 'string' && labelFields.has(field)) {
      found.push({ label: child, itemUpgrade });
    } else if (field === 'capIncreaseStats' && Array.isArray(child)) {
      for (const label of child) {
        if (typeof label === 'string') found.push({ label, itemUpgrade });
      }
    } else {
      linesIn(child, found, seen);
    }
  }
  return found;
}
const labelFields = new Set([
  'stat',
  'target',
  'effect',
  'chanceStat',
  'multiplierStat',
]);
const linesOf = (module: object) => linesIn(module, [], new WeakSet());

/**
 * Labels the registry can't place yet, as `<scope>|<label>`. Each one needs a source that says
 * which stat it is before it gets a key.
 */
const unknown = [
  // Zeus idol "+1" each (Archaeology rev 32882): no star or vein of that rarity and no Mythic pet
  // exist, and the wiki dump defines none of the three.
  'archaeology|Legendary Star Cap',
  'archaeology|Legendary Vein Cap',
  'archaeology|Mythic Pet Cap',
  // Relic misc card (Cards/Card Effects/Misc rev 30373): Stats/Misc-Unlisted rev 31582 lists two
  // freebie relic chest chances (the first and an independent bonus one); either could be meant.
  'cards|Extra Relic Chest Chance',
];

describe('stat-key registry coverage (D30)', () => {
  it('scopes match the data packages, and every package label is walked', () => {
    expect(Object.keys(packages).sort()).toEqual([...statScopes].sort());
    const walked = new Set(
      Object.values(packages).flatMap((module) =>
        linesOf(module).map((line) => line.label),
      ),
    );
    const outside = linesOf(data)
      .map((line) => line.label)
      .filter((label) => !walked.has(label));
    expect(outside).toEqual([]);
  });

  it('resolves every effect label in packages/data except the unknown list', () => {
    const unresolved = new Set<string>();
    for (const scope of statScopes) {
      for (const { label } of linesOf(packages[scope])) {
        if (resolveStat(label, scope) === undefined) {
          unresolved.add(`${scope}|${label}`);
        }
      }
    }
    expect([...unresolved].sort()).toEqual(unknown);
  });

  it('flags the lines whose bonus itemUpgrades owns (D34 (2))', () => {
    // 17 itemUpgrades entries; Cassandra's Rock Cake raises two stats.
    const flagged = statScopes.flatMap((scope) =>
      linesOf(packages[scope])
        .filter((line) => line.itemUpgrade)
        .map((line) => `${scope}|${line.label}`),
    );
    expect(flagged.sort()).toEqual([
      'archaeology|Bomb Super Crit Chance',
      'archaeology|Bomb Ultra Crit Chance',
      'archaeology|Coal Production',
      'archaeology|Experience Gain',
      'archaeology|Fishing Drone Base Power',
      'archaeology|Game Speed',
      'archaeology|Golden Floor Multiplier',
      'archaeology|Golden Vein Multiplier',
      'archaeology|Lootbug Spawn Rate',
      'archaeology|Rainbow Lollipop Effect',
      'archaeology|Super Star Chance',
      'archaeology|Vein Income Multiplier',
      'cards|Sushi Ticks',
      'fishing|Lasagna Golden Ore Multiplier',
      'items|Sushi Fishing Ticks',
      'workshop|Hamburger Bonus',
      'workshop|Starfruit: All Star Multi',
      'workshop|Sushi Fishing Ticks',
    ]);
    expect(items.itemData.itemUpgrades).toHaveLength(17);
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
    expect(() => keyedSource(add('Mythic Pet Cap'), 1, 'archaeology')).toThrow(
      RangeError,
    );
    expect(() => keyedSource(add('Copper Ore Gain'), 1, 'cards')).toThrow(
      RangeError,
    );
    // An added amount of a speed has no reciprocal.
    expect(() => keyedSource(add('Tick Speed'), 1, 'drones')).toThrow(
      RangeError,
    );
  });
});
