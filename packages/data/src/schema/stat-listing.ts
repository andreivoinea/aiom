import { Schema } from 'effect';

/**
 * How a bonus combines, from the markers of a `Stats/*` page: `+` add, `×` multiply, `?` unknown.
 * Stats rev 32987: different menus multiply and one menu's bonuses add unless a marker says
 * otherwise. No value maps any other menu marker, and the extraction stops on one: Stats/Stars rev
 * 30612 writes `=` after Star Auto-Catch Chance › Drones, so that page needs a rule for it before
 * it is extracted.
 *
 * Evaluation order: a marker tags the term it is written after, it is not an operator between two
 * terms, so a list has no order or precedence to get wrong. A list of terms is the sum of its add
 * terms times each multiply term as its own factor. A list with no add terms (e.g. Bomb Damage ›
 * Construct, all `×`) is just the product of its factors: an empty sum is skipped, not 0. A group
 * is evaluated first and then counts as one term of its list, by its own marker. Stats/Chests rev
 * 30618, Banked Freebie Cap › Store: the five `+N` sources are marked `add` and the two `1.10x`
 * bundles `multiply`, so the menu is (sum of the adds) × 1.10 × 1.10. Read as operators, `A+ B× C`
 * is ambiguous, and both readings would add a `1.10x` bundle to the `+N` sources. A term marked
 * `unknown` leaves the stat unresolved.
 *
 * The integration step resolves a stat in three steps (D32). The marker is only one input, and
 * not the strongest.
 *
 * 1. Lines within a menu. Each line (or group) is an add or a multiply term of its own menu, in
 *    this order: (1) a line whose own value is a multiplier (`1.10x`; `+Nx` on a stat that is not
 *    itself a multiplier) multiplies (D26) — on a multiplier stat `+Nx` adds N to it, as
 *    Module:StatSource does (Hamburger: 3.00 + 0.12 × level); (2) otherwise an explicit
 *    `multiply` marker multiplies; on Stats/Pickaxe a mid-line `× +N%` is both the line's
 *    per-level value and its `multiply` marker, and it beats the `+` the next line starts with
 *    (rev 29802, Pickaxe Crit Chance: `Copper + Tin Upgrade × +2%`, then
 *    `+ Gold Coin Upgrade × +2%`); (3) otherwise the stat's format from the stat registry decides
 *    (a percent, chance or flat line adds, as Module:StatSource adds `±N%`); (4) otherwise the
 *    line adds. The menu's terms then fold into one value. Stats/Lootbugs rev 30615, Banked
 *    Lootbug Cap › Store: the unmarked `1.10x` Three Quarter Bundle multiplies the `+N` bundles by
 *    (1); Tier 1 Pickaxe Radius is a percent stat the Stats page marks `×`, by (2); Disco Wizard's
 *    `+0.05%` per level adds by (3).
 * 2. Menus within the stat. The menus then combine by their own marker, else the default: an
 *    unmarked menu multiplies. The stat's `base` is an add term of this step, and so is a line
 *    that adds to a multiplier's base, whatever its menu (step 1's `+Nx`). The registry format
 *    does not decide this step, except that a chance stat's menus of added chances add (Stats rev
 *    32987: chances generally add even across menus): Disco Wizard Exchange Chance is 0.10% +
 *    0.05% × level, its Arcanist menu unmarked (Stats/Arcanist rev 30619). A chance menu the page
 *    marks `×` still multiplies: the page's markers note its exceptions to that rule. So an
 *    unmarked menu and an explicit `×` one both store `stacking: 'multiply'`, and `marker` keeps
 *    the page's own. A menu that holds only factors multiplies whatever its marker, since a product
 *    of factors has no unit to add in: Transmuter Applies Bomb of Plenty Chance
 *    (Stats/Bombs-Unlisted rev 31416) is (Workshop 25 + Pets 24) × Construct 2 = 98 in
 *    Guides/Working With ExportStats/example.json rev 26131 (the Pets 24 is inferred from the 98).
 *    Bar Upgrade Cost (Stats/Crafting rev 30815, a multiplier): within each menu the
 *    −5-point-per-level reductions add into one factor, Challenges at level 3 → 0.85 and Contracts
 *    at level 12 → 0.40, and the menus multiply although Challenges is marked `+`: 1 × 0.85 × 0.40
 *    = 0.34, the value in Guides/Working With ExportStats/example.json rev 26131. A stat that is
 *    not a multiplier and has no base or add term is unresolved, not a bare product of its
 *    factors: Pickaxe Radius (Stats/Pickaxe rev 29802) is in percentage points in the exports.
 * 3. Stat-wide lines. A line the page says "multiplies everything" scales the whole stat after
 *    the menus combine, not its own menu's sum. Banked Lootbug Cap › Stargazing's 8th Black Hole
 *    (`1.20x`, Stargazing rev 32700) with, say, 10 from Items and 1 from Stargazing gives
 *    (10 + 1) × 1.20 = 13.2, not 10 + 1 × 1.20 = 11.2. Data marks such a line `everything`: the
 *    8th Black Hole, and Banked Freebie Cap › Skins' 21st Miner Skin Reward, which "Multiplies ALL
 *    Freebie Cap" (Stats/Chests rev 30618). Others the wiki names are not marked: the Drone Cloner
 *    on Fishing Drone Capacity (Stats/Fishing rev 30616, not extracted yet), and Comfort and
 *    Rodentia on Pickaxe Damage, which multiply as separate factors despite (4). The Golden
 *    Transmuter's ×2 needs no mark: its Construct menu holds only that factor, so step 2 already
 *    multiplies the other menus by it (Stats/Bombs-Unlisted rev 31416).
 */
export const Stacking = Schema.Literals(['add', 'multiply', 'unknown']);
export type Stacking = typeof Stacking.Type;

/**
 * A field the term must not have: a group's on a source line, a line's on a group, so a malformed
 * term is never half-read.
 */
const notGroup = Schema.optionalKey(Schema.Never);

/**
 * One source line, named by its visible label (`name`), by the `Page#anchor` links it cites
 * (`refs`), or both. `stacking` is the marker written after the line, where it has one.
 * `everything`: the page says the line multiplies everything, so it scales the whole stat (step 3
 * above), not its menu.
 */
const StatListingSource = Schema.Struct({
  name: Schema.optionalKey(Schema.NonEmptyString),
  refs: Schema.optionalKey(Schema.NonEmptyArray(Schema.NonEmptyString)),
  stacking: Schema.optionalKey(Stacking),
  everything: Schema.optionalKey(Schema.Literal(true)),
  group: notGroup,
}).check(
  Schema.makeFilter((source) =>
    source.name === undefined && source.refs === undefined
      ? 'a source needs a name or refs'
      : undefined,
  ),
);
export type StatListingSource = typeof StatListingSource.Type;

/**
 * A parenthesised group of two or more terms, which may hold groups themselves. `stacking` is
 * the marker written after the closing parenthesis. Stats/Bombs rev 30608, Bomb Damage ›
 * Upgrades: `(Gold Coin + VR-Tin + Lapis)× Cocore× …` is a group of three sources marked
 * `multiply`, then the other sources.
 */
export interface StatListingGroup {
  readonly group: readonly StatListingTerm[];
  readonly stacking?: Stacking;
  readonly name?: never;
  readonly refs?: never;
  /** `everything` marks a line; on a group it would be dropped. */
  readonly everything?: never;
}
/** One entry of a menu's source list: a source line or a group. */
export type StatListingTerm = StatListingSource | StatListingGroup;

const StatListingGroup = Schema.Struct({
  group: Schema.Array(
    Schema.suspend((): Schema.Codec<StatListingTerm> => StatListingTerm),
  ).check(Schema.isMinLength(2)),
  stacking: Schema.optionalKey(Stacking),
  name: notGroup,
  refs: notGroup,
  everything: notGroup,
});

const StatListingTerm = Schema.Union([StatListingSource, StatListingGroup]);

const StatListingMenu = Schema.Struct({
  menu: Schema.NonEmptyString,
  /**
   * How this menu's bonus combines with the other menus: the menu's marker, else `multiply`, or
   * `add` where the article says the bonuses add across menus.
   */
  stacking: Stacking,
  /**
   * The marker the page writes after the menu's name, where it writes one. It tells an explicit
   * `×` menu from an unmarked one, which both store `stacking: 'multiply'` (step 2 above).
   */
  marker: Schema.optionalKey(Stacking),
  sources: Schema.Array(StatListingTerm),
});

/**
 * One `{{Stat}}` entry of a `Stats/*` page: the stat's base and the menus that change it. Turning
 * the stacking into `StatSource` groups is left to the stat aggregation that uses it.
 */
export const StatListing = Schema.Struct({
  /** The stat as the page names it. */
  stat: Schema.NonEmptyString,
  /**
   * The `Base` entry, e.g. `5x` → value 5, unit `x`, or `0.10%` → value 0.1, unit `%`
   * (Stats/Arcanist). `unit` is left out where the page writes a word unit (`90 Seconds`) or the
   * extraction kept only the number.
   */
  base: Schema.optionalKey(
    Schema.Struct({
      value: Schema.Finite,
      unit: Schema.optionalKey(Schema.Literals(['', 'x', '%'])),
    }),
  ),
  /**
   * Stats the page says are factored into the displayed amount, as it names them: All Stonks
   * Multi on the Stonks multipliers (Stats/Chests rev 30618), All Floor Multi on the floor
   * multipliers (Stats/Ore rev 32127). The stat is the listing's value times each of theirs.
   */
  factoredIn: Schema.optionalKey(Schema.NonEmptyArray(Schema.NonEmptyString)),
  menus: Schema.Array(StatListingMenu),
});
export type StatListing = typeof StatListing.Type;
