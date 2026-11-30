import type { Stacking, StatFormat } from '@aiom/data';

/** A source's value at the player's state, read as Module:StatSource rev 32016 resolves a line. */
export type LineValue =
  /**
   * The line's own value is a multiplier: `1.10x`, a resolved multiply effect, or `+Nx` on a stat
   * that is not a multiplier (1 + N × level). Factors of one `group` add their bonuses first:
   * 1 + Σ (factor − 1) (the engine's `statTotal`, the `StatSource` doc in `schema/stat.ts`).
   */
  | { readonly factor: number; readonly group?: string }
  /**
   * Added to the stat's base whatever its menu: on a multiplier stat, a line that is not `%`
   * (`+0.12x` → 0.12, `+N`, a resolved add effect). Module:StatSource adds these to the base, as in
   * D32 (1)'s Hamburger: 3.00 + 0.12 × level.
   */
  | { readonly toBase: number }
  /**
   * Added within its menu, in the stat's units: percentage points for a percent or chance stat
   * (`+2%` → 2), N / 100 for a `+N%` line on a multiplier (`+4%` → 0.04), else the stat's unit
   * (`+2` → 2). In a multiplying menu these form one factor, 1 + Σ, as Module:StatSource's per-page
   * sum does for `%` lines on a stat that is not `%`. In a menu marked + on a multiplier stat, each
   * is a factor of its own, 1 + N / 100: Bar Craft Cost's exports are a product per line.
   */
  | { readonly amount: number };

/** A listing line with the values its sources have at the player's state. */
export interface ListingLine {
  readonly label: string;
  /** The marker written after the line. */
  readonly stacking?: Stacking;
  /** The page says the line multiplies everything (D32 step 3). */
  readonly everything?: true;
  readonly values: readonly LineValue[];
}

/** A parenthesised group of terms, with the marker written after it. */
export interface ListingGroup {
  readonly group: readonly ListingTerm[];
  readonly stacking?: Stacking;
}

export type ListingTerm = ListingLine | ListingGroup;

export interface ListingMenu {
  readonly menu: string;
  /** The menu's marker, else `multiply`, as `StatListing` stores it. */
  readonly stacking: Stacking;
  /** The marker the page writes after the menu's name, where it writes one (`StatListing`). */
  readonly marker?: Stacking;
  readonly terms: readonly ListingTerm[];
}

/** A `StatListing` whose lines carry values, for a stat of `format` (the stat-key registry's). */
export interface ValuedListing {
  readonly format: StatFormat;
  readonly base?: number;
  readonly menus: readonly ListingMenu[];
}

/** One term as it combined: added to its list's sum, or multiplying it. */
export interface TermPart {
  readonly label: string;
  readonly as: 'add' | 'multiply';
  readonly value: number;
}

export interface MenuPart extends TermPart {
  readonly terms: readonly TermPart[];
}

export type ListingEvaluation =
  | {
      readonly value: number;
      /** The stat's base, the `Base` entry or 1 for a multiplier: an add term of the menus. */
      readonly base?: number;
      /** The menus that have a source, in listing order. */
      readonly menus: readonly MenuPart[];
      /** Lines added to the base whatever their menu (`toBase`). */
      readonly toBase: readonly TermPart[];
      /** Lines that multiply the whole stat after the menus combine. */
      readonly everything: readonly TermPart[];
    }
  | { readonly unresolved: string };

class Unresolved extends Error {}
const fail = (reason: string): never => {
  throw new Unresolved(reason);
};

interface Term extends TermPart {
  readonly group?: string;
}

/**
 * An added amount as a factor: percentage points over 100 for a percent or chance stat, plus 1
 * for a multiplier (the amount is already N / 100). A flat amount has no factor.
 */
function asFactor(amount: number, format: StatFormat, what: string): number {
  if (format === 'flat') return fail(`${what}: a flat amount cannot multiply`);
  return 1 + (format === 'multiplier' ? amount : amount / 100);
}

/** Terms that leave their menu: `everything` lines and lines added to the base. */
interface StatTerms {
  readonly everything: Term[];
  readonly toBase: Term[];
}

/**
 * A list's terms folded: the sum of its add terms times each factor, where factors of one group
 * first add their bonuses. A list with no add terms is the product of its factors (`sum` false):
 * an empty sum is skipped, not 0.
 */
function fold(terms: readonly Term[]): { value: number; sum: boolean } {
  let sum: number | undefined;
  let product = 1;
  const groups = new Map<string, number>();
  for (const term of terms) {
    if (term.as === 'add') {
      sum = (sum ?? 0) + term.value;
    } else if (term.group === undefined) {
      product *= term.value;
    } else {
      // The first factor seeds its group as is: 1 + 0.2 − 1 would give 0.19999999999999996.
      const factor = groups.get(term.group);
      groups.set(
        term.group,
        factor === undefined ? term.value : factor + term.value - 1,
      );
    }
  }
  for (const factor of groups.values()) product *= factor;
  return sum === undefined
    ? { value: product, sum: false }
    : { value: sum * product, sum: true };
}

/**
 * The terms of a line or group, by D32's line-level order: (1) a factor multiplies; (2) a line
 * marked × multiplies; (3) on a percent, chance or flat stat the line adds; (4) an unmarked line
 * adds. A line marked `unknown` on a multiplier stat has no rule. `everything` lines go to
 * `stat.everything`, lines added to the base to `stat.toBase`; a base add marked × or `unknown`,
 * on its line or its group, has no rule.
 */
function termsOf(
  terms: readonly ListingTerm[],
  format: StatFormat,
  stat: StatTerms,
): Term[] {
  const out: Term[] = [];
  for (const term of terms) {
    if ('group' in term) {
      const based = stat.toBase.length;
      const members = termsOf(term.group, format, stat);
      const toBase = stat.toBase.slice(based);
      if (
        toBase.length > 0 &&
        (term.stacking === 'multiply' || term.stacking === 'unknown')
      ) {
        fail(
          `(${toBase.map((t) => t.label).join(', ')}) adds to the base but is marked ${term.stacking}`,
        );
      }
      if (members.length === 0) continue;
      const label = `(${members.map((m) => m.label).join(', ')})`;
      const { value, sum } = fold(members);
      if (term.stacking === 'unknown') fail(`${label} is marked unknown`);
      // A group counts as one term by its own marker; a product of factors is a factor (1).
      out.push(
        term.stacking === 'multiply'
          ? {
              label,
              as: 'multiply',
              value: sum ? asFactor(value, format, label) : value,
            }
          : { label, as: sum ? 'add' : 'multiply', value },
      );
      continue;
    }
    const { label, stacking, everything } = term;
    for (const value of term.values) {
      if ('toBase' in value) {
        if (everything === true)
          fail(`${label} multiplies everything but adds`);
        if (stacking === 'multiply' || stacking === 'unknown') {
          fail(`${label} adds to the base but is marked ${stacking}`);
        }
        stat.toBase.push({ label, as: 'add', value: value.toBase });
        continue;
      }
      let part: Term;
      if ('factor' in value) {
        part = {
          label,
          as: 'multiply',
          value: value.factor,
          ...(value.group === undefined ? {} : { group: value.group }),
        };
      } else if (stacking === 'multiply') {
        part = {
          label,
          as: 'multiply',
          value: asFactor(value.amount, format, label),
        };
      } else if (stacking === 'unknown' && format === 'multiplier') {
        return fail(`${label} is marked unknown on a multiplier stat`);
      } else {
        part = { label, as: 'add', value: value.amount };
      }
      if (everything === true) {
        if (part.as === 'add') fail(`${label} multiplies everything but adds`);
        stat.everything.push(part);
      } else {
        out.push(part);
      }
    }
  }
  return out;
}

const parts = (terms: readonly Term[]): TermPart[] =>
  terms.map(({ label, as, value }) => ({ label, as, value }));

/**
 * The stat a listing gives (D32, `StatListing`). Each menu folds its lines (`termsOf`, `fold`).
 * Then the menus combine by their marker: an `add` menu adds, a `multiply` menu multiplies, as its
 * sum plus 1 (`asFactor`, Module:StatSource's per-menu sum) when it has add terms. A menu of
 * factors only multiplies whatever its marker, since a product of factors has no unit to add in:
 * Bar Cost Reduction's Challenges (marked +) 0.85 × Contracts 0.40 (Stats/Crafting rev 30815), the
 * Golden Transmuter's Construct ×2. On a multiplier stat, each term of a menu marked + is a factor
 * of its own: Bar Craft Cost's five + menus give the exports' 0.47947788 and 0.39366 as one factor
 * per line, not as a sum (Stats/Crafting rev 30815). A chance stat's menus of added chances add
 * (Stats rev 32987), unless the page marks the menu × (`marker`): its markers note the exceptions.
 * The base is an add term; a multiplier without a `Base` entry has base 1 (Module:StatSource).
 * Lines added to the base (`toBase`) join it whatever their menu. The result is the sum of the add
 * terms (0 when there is nothing) times the menu factors, times the `everything` lines, whose
 * factors of one group add their bonuses first, as in a menu (`fold`). A stat that is not a
 * multiplier, with factors or `everything` lines but no base or add term, is unresolved: a bare
 * product of factors is not in the stat's units (Pickaxe Radius, percentage points in the
 * exports). Menus without sources are left out. A line or menu marked `unknown` that a rule must
 * read leaves the stat unresolved.
 */
export function evaluateListing(listing: ValuedListing): ListingEvaluation {
  const { format } = listing;
  try {
    const stat: StatTerms = { everything: [], toBase: [] };
    const menus: MenuPart[] = [];
    for (const { menu, stacking, marker, terms } of listing.menus) {
      const lines = termsOf(terms, format, stat);
      const own =
        format === 'multiplier' && stacking === 'add'
          ? lines.map((term): Term =>
              term.as === 'add'
                ? {
                    ...term,
                    as: 'multiply',
                    value: asFactor(term.value, format, term.label),
                  }
                : term,
            )
          : lines;
      if (own.length === 0) continue;
      const { value, sum } = fold(own);
      if (stacking === 'unknown') fail(`the ${menu} menu is marked unknown`);
      const adds =
        sum &&
        (stacking === 'add' || (format === 'chance' && marker !== 'multiply'));
      menus.push({
        label: menu,
        as: adds ? 'add' : 'multiply',
        value: adds || !sum ? value : asFactor(value, format, menu),
        terms: parts(own),
      });
    }
    const base = listing.base ?? (format === 'multiplier' ? 1 : undefined);
    const added = [
      ...(base === undefined ? [] : [base]),
      ...menus.filter((m) => m.as === 'add').map((m) => m.value),
      ...stat.toBase.map((t) => t.value),
    ];
    const factors = menus.filter((m) => m.as === 'multiply');
    // Only a stat that is not a multiplier can lack an add term: a multiplier has base 1.
    if (
      added.length === 0 &&
      (factors.length > 0 || stat.everything.length > 0)
    ) {
      fail(
        `no base or add term: a product of factors is not in ${format} units`,
      );
    }
    const value =
      factors.reduce(
        (v, f) => v * f.value,
        added.reduce((a, b) => a + b, 0),
      ) * fold(stat.everything).value;
    return {
      value,
      ...(base === undefined ? {} : { base }),
      menus,
      toBase: parts(stat.toBase),
      everything: parts(stat.everything),
    };
  } catch (error) {
    if (error instanceof Unresolved) return { unresolved: error.message };
    throw error;
  }
}
