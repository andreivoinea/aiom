import {
  bombStatListings,
  chestStats,
  oreStatListings,
  type Stacking,
  type StatFormat,
  type StatListing,
  type StatListingTerm,
  type StatScope,
} from '@aiom/data';
import { describe, expect, it } from 'vitest';
import { resolveStat } from '../core/stat-key';
import {
  evaluateListing,
  type LineValue,
  type ListingLine,
  type ListingMenu,
  type ListingTerm,
} from './listing';

const line = (
  label: string,
  values: LineValue[],
  more: Partial<ListingLine> = {},
): ListingLine => ({ label, values, ...more });
const menu = (
  name: string,
  stacking: Stacking,
  ...terms: ListingTerm[]
): ListingMenu => ({ menu: name, stacking, terms });
const value = (format: StatFormat, menus: ListingMenu[], base?: number) => {
  const result = evaluateListing({
    format,
    menus,
    ...(base === undefined ? {} : { base }),
  });
  return 'value' in result ? result.value : result.unresolved;
};

/**
 * The value of the committed listing of `stat` in `scope`, in its registry format, with each line
 * given the values `values` holds for its name or a ref. Lines without one are left out: sources
 * the player doesn't have.
 */
const committed = (
  listings: readonly StatListing[],
  stat: string,
  scope: StatScope,
  values: Readonly<Record<string, LineValue>>,
) => {
  const listing = listings.find((l) => l.stat === stat);
  const format = resolveStat(stat, scope)?.format;
  if (listing === undefined || format === undefined) {
    throw new Error(`no listing or key for ${stat}`);
  }
  const terms = (sources: readonly StatListingTerm[]): ListingTerm[] =>
    sources.flatMap((term): ListingTerm[] => {
      const marked =
        term.stacking === undefined ? {} : { stacking: term.stacking };
      if ('group' in term) {
        const group = terms(term.group);
        return group.length === 0 ? [] : [{ group, ...marked }];
      }
      const ids = [
        ...(term.name === undefined ? [] : [term.name]),
        ...(term.refs ?? []),
      ];
      const own = ids.flatMap((id) => values[id] ?? []);
      if (own.length === 0) return [];
      return [
        {
          label: ids[0] ?? '',
          values: own,
          ...marked,
          ...(term.everything === undefined
            ? {}
            : { everything: term.everything }),
        },
      ];
    });
  const result = evaluateListing({
    format,
    ...(listing.base === undefined ? {} : { base: listing.base.value }),
    menus: listing.menus.map(({ menu, stacking, sources }) => ({
      menu,
      stacking,
      terms: terms(sources),
    })),
  });
  return 'value' in result ? result.value : result.unresolved;
};

describe('the committed listings', () => {
  it('applies the 21st Miner Skin Reward to all of Banked Freebie Cap: 13.2', () => {
    // Stats/Chests rev 30618: base 2, and the 21st reward "Multiplies ALL Freebie Cap". Bigger
    // Banker's Bundle +5 (Store rev 31921), Chronokeeper +1 and Saving For A Rainy Day +2
    // (Skill-Tree rev 32714), the 14th reward +2 and the 21st +10% (Skins rev 32935):
    // (2 + 5 + 1 + 2 + 2) × 1.10. Within the Skins menu alone it would be 12.2.
    expect(
      committed(chestStats.chestStatMenus, 'Banked Freebie Cap', 'chests', {
        "Bigger Banker's Bundle": { amount: 5 },
        'Chronokeeper Skill': { amount: 1 },
        'Saving For A Rainy Day Skill': { amount: 2 },
        '14th Miner Skin Reward': { amount: 2 },
        '21st Miner Skin Reward (Multiplies ALL Freebie Cap)': { factor: 1.1 },
      }),
    ).toBeCloseTo(13.2, 12);
  });

  it('gives Transmuter Bomb Multi no base of its own: (5 + 1) × 2 = 12', () => {
    // Stats/Bombs-Unlisted rev 31416 footnote: all sources add into the base multi, which the
    // Golden Transmuter Bomb doubles. Craftmaster Bundle +5x (Store rev 31921), normal Tor +1x
    // (Construct rev 32710), the golden bomb's 2x (User:Painezor/Bombs/Data rev 29636): 12, as in
    // bombs.test.ts. A multiplier's implicit base 1 would give (1 + 5 + 1) × 2 = 14.
    expect(
      committed(bombStatListings, 'Transmuter Bomb Multi', 'bombs', {
        'Store#CraftmasterBundle': { toBase: 5 },
        'Construct#Tor': { toBase: 1 },
        'Bombs#tabber-Golden_3': { factor: 2 },
      }),
    ).toBe(12);
  });

  it('adds Perfect Gold to the Golden Floor Multiplier base: 5 + 2 = 7', () => {
    // Stats/Ore rev 32127: the Perfect Gold line "Adds to the 5x base multiplier", though it is
    // marked ×. Its Golden Floor Ore Multiplier +2x (Skill-Tree rev 32714) is a base add.
    expect(
      committed(oreStatListings, 'Golden Floor Multiplier', 'ores', {
        'Skill-Tree#PerfectGold': { toBase: 2 },
      }),
    ).toBe(7);
  });
});

describe('evaluateListing (D32)', () => {
  it('multiplies the menus of Bar Upgrade Cost: 0.85 × 0.40 = 0.34', () => {
    // Stats/Crafting rev 30815: Challenges (marked +) at level 3, Contracts at level 12; the value
    // of Guides/Working With ExportStats/example.json rev 26131. A multiplier (the registry).
    expect(
      value('multiplier', [
        menu(
          'Challenges',
          'add',
          line('Bar Upgrade Costs', [{ factor: 0.85 }]),
        ),
        menu(
          'Contracts',
          'multiply',
          line('Upgrade Bar Cost', [{ factor: 0.4 }]),
        ),
      ]),
    ).toBeCloseTo(0.34, 12);
    // Without the Challenges reward the empty sum is skipped, not 0: Contracts alone.
    expect(
      value('multiplier', [
        menu(
          'Contracts',
          'multiply',
          line('Upgrade Bar Cost', [{ factor: 0.4 }]),
        ),
      ]),
    ).toBe(0.4);
  });

  it('applies a line that multiplies everything after the menus: (10 + 1) × 1.20 = 13.2', () => {
    // Stats/Lootbugs rev 30615 lists the 8th Black Hole under Banked Lootbug Cap; its 1.20x and
    // Ophiuchus's +1 are Stargazing rev 32700's. The 10 from Items is D32's illustration.
    const stargazing = (more: Partial<ListingLine>) =>
      menu(
        'Stargazing',
        'add',
        line('Ophiuchus', [{ amount: 1 }]),
        line('8th Black Hole', [{ factor: 1.2 }], more),
      );
    const items = menu(
      'Items',
      'add',
      line('Lootbug Lantern', [{ amount: 10 }]),
    );
    expect(
      value('flat', [items, stargazing({ everything: true })]),
    ).toBeCloseTo(13.2, 12);
    // Without the mark the factor stays in its menu (rule 1): 10 + 1 × 1.20.
    expect(value('flat', [items, stargazing({})])).toBeCloseTo(11.2, 12);
  });

  it('adds the chances of a chance stat’s menus but multiplies a menu of factors', () => {
    // Stats/Arcanist rev 30619: Disco Wizard Exchange Chance 0.10% + 0.05% per level (level 4).
    expect(
      value(
        'chance',
        [
          menu(
            'Arcanist',
            'multiply',
            line('Exchange Upgrade', [{ amount: 0.2 }]),
          ),
        ],
        0.1,
      ),
    ).toBeCloseTo(0.3, 12);
    // Stats/Bombs-Unlisted rev 31416, Transmuter Applies Bomb of Plenty Chance, at the example
    // export's levels (rev 26131): (Workshop 25 + Pets 24) × the Golden Transmuter's 2x = 98. The
    // 24 is inferred from the 98: the Leprechaun quest gives +2% per rank (Pets rev 32896).
    expect(
      value('chance', [
        menu(
          'Workshop',
          'add',
          line('Transmuter gives BoP chance', [{ amount: 25 }]),
        ),
        menu('Pets', 'add', line('Leprechaun quest', [{ amount: 24 }])),
        menu(
          'Construct',
          'multiply',
          line('Golden Transmuter', [{ factor: 2 }]),
        ),
      ]),
    ).toBe(98);
  });

  it('multiplies a chance menu the page marks × although it adds chances', () => {
    // Stats rev 32987: chances add across menus, and the page's markers note the exceptions.
    // Stats/Bombs-Unlisted rev 31416 marks Transmuter Applies Bomb of Plenty Chance › Construct ×.
    // It holds only the Golden Transmuter's 2x today; with an added 10% it would be
    // (25 + 24) × 1.10, not 25 + 24 + 10.
    const chance = (marked: Pick<ListingMenu, 'marker'>) =>
      value('chance', [
        menu(
          'Workshop',
          'add',
          line('Transmuter gives BoP chance', [{ amount: 25 }]),
        ),
        menu('Pets', 'add', line('Leprechaun quest', [{ amount: 24 }])),
        {
          ...menu('Construct', 'multiply', line('Construct', [{ amount: 10 }])),
          ...marked,
        },
      ]);
    expect(chance({ marker: 'multiply' })).toBeCloseTo(53.9, 12);
    // Unmarked, the same menu adds.
    expect(chance({})).toBe(59);
  });

  it('multiplies a line marked × although its value adds (rule 2)', () => {
    // D32 (2), Stats/Pickaxe: a `× +N%` line multiplies its menu's sum: (100 + 20 × 1.10).
    const upgrades = (stacking?: Stacking) =>
      menu(
        'Upgrades',
        'add',
        line('Pickaxe Radius', [{ amount: 20 }]),
        line(
          'Pickaxe Radius 2',
          [{ amount: 10 }],
          stacking ? { stacking } : {},
        ),
      );
    expect(value('percent', [upgrades('multiply')], 100)).toBeCloseTo(122, 12);
    expect(value('percent', [upgrades()], 100)).toBe(130);
  });

  it('turns a multiplying menu’s added bonuses into one factor, 1 + their sum', () => {
    // Stats/Lootbugs rev 30615, Lootbug Loot Multiplier: Anyone Up Lootin' They Bugs +4% at
    // level 3 (Skill-Tree ×) and the Lootbug Bonanza Bundle's 1.2x (Store ×): 1.12 × 1.2.
    expect(
      value('multiplier', [
        menu('Skill-Tree', 'multiply', line('Lootin', [{ amount: 0.12 }])),
        menu('Store', 'multiply', line('Bonanza', [{ factor: 1.2 }])),
      ]),
    ).toBeCloseTo(1.344, 12);
  });

  it('adds a line that is not % to a multiplier’s base, whatever its menu', () => {
    // D32 (1), Items rev 32059: the Hamburger's 3.00x plus +0.12x per level of World 3: Hamburger
    // Bonus, 8.64x at the upgrade's cap (+5.64x, 47 levels). Not 3 × (1 + 5.64).
    expect(
      value(
        'multiplier',
        [
          menu(
            'Workshop',
            'multiply',
            line('World 3: Hamburger Bonus', [{ toBase: 0.12 * 47 }]),
          ),
        ],
        3,
      ),
    ).toBeCloseTo(8.64, 12);
    // Stats/Veins rev 29813, Gleaming Vein Multiplier: base 5x, the Glacial Shellstealer's second
    // tribute +10x (Fishing rev 32306; the page says it adds to the base), the coal upgrade +6% at
    // its cap 20 (Drones rev 32997) and the Misc card. The example export (rev 26131) has 39.93 =
    // (5 + 10) × 2.2 × 1.21; the card's 1.21x is inferred from it. Read as a menu factor, the +10x
    // would give 5 × 11 × 2.2 × 1.21 = 146.41.
    expect(
      value(
        'multiplier',
        [
          menu('Drones', 'multiply', line('Coal Upgrade', [{ amount: 1.2 }])),
          menu(
            'Cards',
            'multiply',
            line('Gleaming Vein Misc Card', [{ factor: 1.21 }]),
          ),
          menu('Fishing', 'multiply', line('Second Tribute', [{ toBase: 10 }])),
        ],
        5,
      ),
    ).toBeCloseTo(39.93, 12);
    // A base add has no rule as a factor.
    expect(
      value('multiplier', [
        menu(
          'Items',
          'add',
          line('Item', [{ toBase: 1 }], { stacking: 'multiply' }),
        ),
      ]),
    ).toMatch(/Item adds to the base but is marked multiply/);
  });

  it('makes each % line of a menu marked + on a multiplier a factor: Bar Craft Cost', () => {
    // Stats/Crafting rev 30815, Bar Craft Cost: five menus, each marked +. More Ore More Problems
    // and I'm Running Out Of Creative Names −10% each (Skill-Tree rev 32714), Bar Craft Costs at
    // level 2 (Challenges rev 32089), the Axolotl and Aquarius −1% per level (Pets rev 32896,
    // Stargazing rev 32700), the Axolotl card −3/−6/−10% (Cards rev 32773). The owner's v2.2.52
    // export (Axolotl 16, Aquarius 13) has 0.47947788, the example export rev 26131 (20, 25)
    // 0.39366: one factor per line, the card polychrome in both (the exports have no card field).
    // A sum per menu needs a card of 0.91125 in both, no tier; adding to the base needs one that
    // raises the cost.
    const barCraft = (axolotl: number, aquarius: number) =>
      value('multiplier', [
        menu(
          'Skill-Tree',
          'add',
          line('More Ore More Problems', [{ amount: -0.1 }], {
            stacking: 'add',
          }),
          line('Running Out Of Creative Names', [{ amount: -0.1 }]),
        ),
        menu(
          'Challenges',
          'add',
          line('Bar Craft Costs', [{ factor: 0.9, group: 'Challenges' }]),
        ),
        menu('Cards', 'add', line('Axolotl Pet Card', [{ amount: -0.1 }])),
        menu('Pets', 'add', line('Axolotl', [{ amount: -axolotl / 100 }])),
        menu(
          'Stargazing',
          'add',
          line('Aquarius', [{ amount: -aquarius / 100 }]),
        ),
      ]);
    expect(barCraft(16, 13)).toBeCloseTo(0.47947788, 12);
    expect(barCraft(20, 25)).toBeCloseTo(0.39366, 12);
  });

  it('adds the bonuses of factors in one group first', () => {
    // StatEffect (Stats page): 1.5 and 1.5 in one group give 2, in two groups 2.25.
    const relics = (a: string, b: string) =>
      menu(
        'Relics',
        'multiply',
        line('Relic', [
          { factor: 1.5, group: a },
          { factor: 1.5, group: b },
        ]),
      );
    expect(value('multiplier', [relics('Relics', 'Relics')])).toBe(2);
    expect(value('multiplier', [relics('Relics', 'Other')])).toBe(2.25);
  });

  it('adds the bonuses of everything factors in one group first', () => {
    // As within a menu: two ×1.5 factors of one group are ×2, so base 10 gives 20, not 22.5.
    const stargazing = (a: string, b: string) =>
      menu(
        'Stargazing',
        'add',
        line(
          'Black Hole',
          [
            { factor: 1.5, group: a },
            { factor: 1.5, group: b },
          ],
          { everything: true },
        ),
      );
    expect(value('flat', [stargazing('Relics', 'Relics')], 10)).toBe(20);
    expect(value('flat', [stargazing('Relics', 'Other')], 10)).toBe(22.5);
  });

  it('evaluates a group first and counts it by its own marker', () => {
    // Stats/Bombs rev 30608, Bomb Damage › Upgrades: (Gold Coin + VR-Tin + Lapis)× Cocore×.
    const percent = (label: string, amount: number) =>
      line(label, [{ amount }], { stacking: 'add' });
    const upgrades = menu(
      'Upgrades',
      'multiply',
      {
        group: [
          percent('Gold Coin', 0.1),
          percent('VR-Tin', 0.2),
          percent('Lapis', 0.3),
        ],
        stacking: 'multiply',
      },
      line('Cocore', [{ factor: 1.5 }], { stacking: 'multiply' }),
    );
    expect(value('multiplier', [upgrades])).toBeCloseTo(1.6 * 1.5, 12);
  });

  it('takes a multiplier’s base as 1 and an empty stat as 0', () => {
    expect(
      value('multiplier', [
        menu('Items', 'add', line('Item', [{ amount: 0.5 }])),
      ]),
    ).toBe(1.5);
    expect(value('flat', [menu('Items', 'add')])).toBe(0);
    expect(value('flat', [menu('Items', 'add')], 10)).toBe(10);
  });

  it('leaves a stat that is not a multiplier unresolved when it has only factors', () => {
    // Stats/Pickaxe rev 29802, Pickaxe Radius: a percent stat with no Base whose four menus each
    // multiply (Tier 1 Artifact × +12% per level, Bread +25%, …). The exports hold it in points
    // (example export rev 26131: 699.71), so a bare product such as 2.44 × 1.25 is not its value.
    expect(
      value('percent', [
        menu(
          'Prestige',
          'multiply',
          line('Tier 1 Artifact', [{ amount: 144 }], { stacking: 'multiply' }),
        ),
        menu('Items', 'multiply', line('Bread', [{ amount: 25 }])),
      ]),
    ).toMatch(
      /no base or add term: a product of factors is not in percent units/,
    );
    expect(
      value('flat', [
        menu('Store', 'multiply', line('Bundle', [{ factor: 1.1 }])),
      ]),
    ).toMatch(/not in flat units/);
    // With an add term the product has its units: 10 × 1.1.
    expect(
      value(
        'flat',
        [menu('Store', 'multiply', line('Bundle', [{ factor: 1.1 }]))],
        10,
      ),
    ).toBeCloseTo(11, 12);
  });

  it('leaves a stat unresolved for a group marked unknown or an everything line that adds', () => {
    expect(
      value('multiplier', [
        menu('Upgrades', 'multiply', {
          group: [
            line('Gold Coin', [{ amount: 0.1 }]),
            line('VR-Tin', [{ amount: 0.2 }]),
          ],
          stacking: 'unknown',
        }),
      ]),
    ).toMatch(/\(Gold Coin, VR-Tin\) is marked unknown/);
    expect(
      value('flat', [
        menu(
          'Stargazing',
          'add',
          line('Black Hole', [{ amount: 2 }], { everything: true }),
        ),
      ]),
    ).toMatch(/Black Hole multiplies everything but adds/);
    expect(
      value('multiplier', [
        menu(
          'Stargazing',
          'add',
          line('Black Hole', [{ toBase: 2 }], { everything: true }),
        ),
      ]),
    ).toMatch(/Black Hole multiplies everything but adds/);
  });

  it('leaves a stat unresolved where a rule meets an unknown marker', () => {
    expect(
      value('flat', [menu('Items', 'unknown', line('Item', [{ amount: 1 }]))]),
    ).toMatch(/Items menu is marked unknown/);
    expect(
      value('multiplier', [
        menu(
          'Items',
          'add',
          line('Item', [{ amount: 1 }], { stacking: 'unknown' }),
        ),
      ]),
    ).toMatch(/Item is marked unknown/);
    expect(
      value('flat', [
        menu(
          'Items',
          'multiply',
          line('Item', [{ amount: 1 }], { stacking: 'multiply' }),
        ),
      ]),
    ).toMatch(/flat amount cannot multiply/);
  });

  it('leaves a stat that is not a multiplier unresolved when it has only an everything factor', () => {
    expect(
      value('percent', [
        menu(
          'Stargazing',
          'add',
          line('Black Hole', [{ factor: 1.2 }], { everything: true }),
        ),
      ]),
    ).toMatch(/no base or add term/);
  });

  it('refuses base adds in a group marked × or unknown, as on their own line', () => {
    const upgrades = (stacking: Stacking) =>
      menu('Upgrades', 'add', {
        group: [line('A', [{ toBase: 1 }]), line('B', [{ toBase: 2 }])],
        stacking,
      });
    expect(value('multiplier', [upgrades('multiply')], 3)).toMatch(
      /\(A, B\) adds to the base but is marked multiply/,
    );
    expect(value('multiplier', [upgrades('unknown')], 3)).toMatch(
      /\(A, B\) adds to the base but is marked unknown/,
    );
    // Marked +, the group's base adds join the base: 3 + 1 + 2.
    expect(value('multiplier', [upgrades('add')], 3)).toBe(6);
  });
});
