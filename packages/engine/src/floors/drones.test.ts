import { describe, expect, it } from 'vitest';
import {
  droneGains,
  droneSets,
  elixirBuffs,
  voidPortalChance,
  voidPortalMulti,
  withGains,
  withoutGains,
} from './drones';

const on = { equipped: true, fueled: true };

describe('droneGains (Drones rev 32997)', () => {
  it('Chain: Golden Floor Multi +50% +10% per grade, +2620% at 257, only while fueled', () => {
    const multi = { golden_floor_multi: 5 };
    const at = (grade: number, fueled = true) =>
      withGains(
        multi,
        droneGains('chain_bomber', { ...on, level: 15, grade, fueled }),
      ).golden_floor_multi;
    expect(at(257)).toBeCloseTo(5 * 27.2);
    expect(at(0)).toBeCloseTo(5 * 1.5);
    expect(at(257, false)).toBe(5);
  });

  it('Veinseeker: spawn rate +10% and +30% at level 15, added up; Golden Vein +1710% at 166', () => {
    const stats = { vein_spawn_rate_multi: 100, golden_vein_multi: 5 };
    const seeker = { level: 15, grade: 166 };
    const both = withGains(
      stats,
      droneGains('veinseeker', { ...on, ...seeker }),
    );
    expect(both.vein_spawn_rate_multi).toBeCloseTo(140);
    expect(both.golden_vein_multi).toBeCloseTo(5 * 18.1);
    const unfueled = withGains(
      stats,
      droneGains('veinseeker', { ...seeker, equipped: true, fueled: false }),
    );
    expect(unfueled.vein_spawn_rate_multi).toBeCloseTo(140);
    expect(unfueled.golden_vein_multi).toBe(5);
    // Two exports with and without it, level 15 and grade 18 (in-game check, 2026-12-03): ×1.4, ×3.3.
    const seen = withGains(
      { vein_spawn_rate_multi: 1, golden_vein_multi: 1 },
      droneGains('veinseeker', { ...on, level: 15, grade: 18 }),
    );
    expect(seen.vein_spawn_rate_multi).toBeCloseTo(1.4, 9);
    expect(seen.golden_vein_multi).toBeCloseTo(3.3, 9);
  });

  it('Prism: Galactic Chance +0.25% and +3.75% at 15; Prismatic +17.85% and +255% at 50', () => {
    const stats = {
      galactic_floor_chance: 2,
      prismatic_floor_chance: 1,
      prismatic_floor_multi: 2,
    };
    const prism = { level: 15, grade: 50 };
    const both = withGains(stats, droneGains('prism', { ...on, ...prism }));
    expect(both.galactic_floor_chance).toBeCloseTo(6);
    expect(both.prismatic_floor_chance).toBeCloseTo(18.85);
    expect(both.prismatic_floor_multi).toBeCloseTo(2 * 3.55);
    const unfueled = droneGains('prism', { ...prism, ...on, fueled: false });
    expect(withGains(stats, unfueled)).toEqual({
      ...stats,
      galactic_floor_chance: 6,
    });
  });

  it('Minotaur: All Void Portal Multi +11.5% at grade 45, in all four portal multipliers', () => {
    const stats = {
      void_portal_multi: 100,
      golden_void_portal_multi: 100,
      rainbow_void_portal_multi: 100,
      galactic_void_portal_multi: 100,
      void_portal_base_multi: 100,
    };
    const raised = withGains(
      stats,
      droneGains('minotaur', { ...on, level: 15, grade: 45 }),
    );
    expect(Object.values(raised).map((v) => Number(v.toFixed(9)))).toEqual([
      111.5, 111.5, 111.5, 111.5, 100,
    ]);
  });

  it('takes the gains out of an exported value again', () => {
    // "Guides/Working With ExportStats/example.json" rev 26131: Minotaur fueled at grade 12, All Void
    // Portal Multi 1.1202625, so 1.085 without it; (3 + 124) × each at Void grade 124.
    const minotaur = droneGains('minotaur', { ...on, level: 11, grade: 12 });
    expect(
      withoutGains('void_portal_multi', 142.2733375, minotaur),
    ).toBeCloseTo(127 * 1.085, 9);
    const prism = droneGains('prism', { ...on, level: 15, grade: 30 });
    // Prismatic Floor Chance: 0.35% + 0.35% × 30.
    expect(withoutGains('prismatic_floor_chance', 24.5, prism)).toBeCloseTo(
      13.65,
    );
    expect(withoutGains('prismatic_floor_chance', 1, prism)).toBe(0);
    expect(withoutGains('golden_floor_multi', 7, prism)).toBe(7);
  });
});

describe('voidPortalChance (Stats/Drones rev 31215)', () => {
  const suit = { level: 0, grade: 100 };
  it('is 10% and 2% per level, 40% at level 15', () => {
    expect(voidPortalChance(suit, undefined)).toBe(10);
    expect(voidPortalChance({ ...suit, level: 15 }, {})).toBe(40);
  });

  it('adds the skill, the 25th black hole, the idol and the bar upgrade', () => {
    /** An export array with `value` at `index` only. */
    const at = (index: number, value: number) =>
      Array.from({ length: index + 1 }, (_, i) => (i === index ? value : 0));
    // Skill-Tree: Portal Schmortal +5%, node 64 (SkillTreeMap).
    expect(voidPortalChance(suit, { skill_tree_nodes_array: at(64, 1) })).toBe(
      15,
    );
    // Stargazing rev 32700: Black Hole 25 gives +7.5%.
    expect(voidPortalChance(suit, { black_hole_level: 24 })).toBe(10);
    expect(voidPortalChance(suit, { black_hole_level: 25 })).toBe(17.5);
    expect(voidPortalChance(suit, { black_hole_level: 26 })).toBe(17.5);
    // Archaeology rev 32882: the first Themis, idol 31, gives +10% from Void fuel grade 100 on; more
    // add nothing here.
    expect(voidPortalChance(suit, { idols_array: at(31, 1) })).toBe(20);
    expect(voidPortalChance(suit, { idols_array: at(31, 400) })).toBe(20);
    expect(
      voidPortalChance({ ...suit, grade: 99 }, { idols_array: at(31, 400) }),
    ).toBe(10);
    // Upgrades rev 30772: the Slipperite Bar upgrade gives +0.1% per level, 50 at most.
    expect(
      voidPortalChance(suit, { regular_upgrades_array: at(88, 50) }),
    ).toBeCloseTo(15);
  });
});

describe('voidPortalMulti', () => {
  it('is 3 and 1 per grade, times All Void Portal Multi', () => {
    // "Guides/Working With ExportStats/example.json" rev 26131, Void grade 124.
    expect(voidPortalMulti(124, 1.1202625)).toBeCloseTo(142.2733375, 9);
  });
});

describe('elixirBuffs (Drones rev 32997)', () => {
  const inputs = {
    level: 15,
    grade: 45,
    critChance: 0,
    critMulti: 3,
    obeliskLevel: 37,
    permanent: new Set<string>(),
  };
  // Level 15: every 360 − 225 = 135 s, one of 10 buffs. Grade 45: +330% duration.
  const ore = (180 * 4.3) / (135 * 10);
  const speed = (120 * 4.3) / (135 * 10);

  it('runs a buff for its duration over the time until it comes again', () => {
    const buffs = elixirBuffs(inputs);
    expect(buffs.ore.factor).toBe(2);
    expect(buffs.ore.uptime).toBeCloseTo(ore);
    expect(buffs.vein.factor).toBe(3);
    expect(buffs.vein.uptime).toBeCloseTo(ore);
    // 2x Game Speed runs its own timer at the speed without itself.
    expect(buffs.speed.factor).toBe(2);
    expect(buffs.speed.uptime).toBeCloseTo(speed / (1 - speed));
    // Suit level 0, grade 0: 180 s × 1.6 every 3,600 s.
    expect(
      elixirBuffs({ ...inputs, level: 0, grade: 0 }).ore.uptime,
    ).toBeCloseTo(0.08);
  });

  it('has nine buffs before Obelisk 37: no fishing one', () => {
    expect(elixirBuffs({ ...inputs, obeliskLevel: 36 }).ore.uptime).toBeCloseTo(
      (ore * 10) / 9,
    );
  });

  it('averages the crits and never runs a buff more than all the time', () => {
    const crit = (critChance: number) =>
      elixirBuffs({ ...inputs, critChance, critMulti: 2 });
    expect(crit(50).ore.uptime).toBeCloseTo(ore * 1.5);
    // 2x Game Speed is always on from a share of a half.
    expect(crit(25).speed.uptime).toBeCloseTo(
      (speed * 1.25) / (1 - speed * 1.25),
    );
    expect(crit(50).speed.uptime).toBe(1);
    expect(crit(100).ore.uptime).toBe(1);
    // 0.08 without crits (above): 200% of 2x crits is still 2x.
    const low = { ...inputs, level: 0, grade: 0, critMulti: 2 };
    expect(elixirBuffs({ ...low, critChance: 200 }).ore.uptime).toBeCloseTo(
      0.16,
    );
  });

  it('always runs its buffs at a suit level that leaves no interval', () => {
    // 360 s − 15 s per level: 0 at level 24. The game ends at 15.
    for (const level of [24, 25]) {
      const { ore: all, vein, speed: fast } = elixirBuffs({ ...inputs, level });
      expect([all.uptime, vein.uptime, fast.uptime]).toEqual([1, 1, 1]);
    }
  });

  it('adds nothing to a permanent buff, and only to that one', () => {
    const buffs = elixirBuffs({ ...inputs, permanent: new Set(['2x_ore']) });
    expect(buffs.ore.uptime).toBe(0);
    expect(buffs.vein.uptime).toBeCloseTo(ore);
    expect(buffs.speed.uptime).toBeGreaterThan(0);
  });
});

describe('droneSets', () => {
  it('gives every set that fits with the kept drones, smaller ones first', () => {
    const owned = ['chain_bomber', 'elixir', 'void'] as const;
    expect(droneSets(owned, 2, [])).toEqual([
      [],
      ['chain_bomber'],
      ['elixir'],
      ['void'],
      ['chain_bomber', 'elixir'],
      ['chain_bomber', 'void'],
      ['elixir', 'void'],
    ]);
    expect(droneSets(owned, 2, ['elixir'])).toEqual([
      ['elixir'],
      ['chain_bomber', 'elixir'],
      ['elixir', 'void'],
    ]);
    expect(droneSets(owned, 5, [])).toHaveLength(8);
  });
});
