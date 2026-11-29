import type { Stacking, StatFormat } from '@aiom/data';

/**
 * A source's value at the player's state, in the stat's own units: percentage points for a
 * percent or chance stat (`+2%` → 2), the factor's units for a multiplier (`+4%` → 0.04,
 * `+0.12x` → 0.12), else the stat's unit (`+2` → 2).
 */
export type LineValue =
  /**
   * The line's own value is a multiplier (`1.10x`, a resolved multiply effect). Factors of one
   * `group` add their bonuses first: 1 + Σ (factor − 1) (Module:StatSource, `statTotal`).
   */
  | { readonly factor: number; readonly group?: string }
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
 * for a multiplier (Module:StatSource's per-menu `1 + Σ`). A flat amount has no factor.
 */
function asFactor(amount: number, format: StatFormat, what: string): number {
  if (format === 'flat') return fail(`${what}: a flat amount cannot multiply`);
  return 1 + (format === 'multiplier' ? amount : amount / 100);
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
 * `stat` instead.
 */
function termsOf(
  terms: readonly ListingTerm[],
  format: StatFormat,
  stat: Term[],
): Term[] {
  const out: Term[] = [];
  for (const term of terms) {
    if ('group' in term) {
      const members = termsOf(term.group, format, stat);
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
        stat.push(part);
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
 * Then the menus combine by their marker: an `add` menu adds (Bar Upgrade Cost's Challenges 0.85,
 * the only add term, times Contracts); a `multiply` menu multiplies, as its sum plus 1
 * (`asFactor`, Module:StatSource's per-menu sum) when it has add terms. A chance stat's menus of
 * added chances add whatever their marker (Stats rev 32987), but its menus of factors only still
 * multiply (the Golden Transmuter's Construct ×2). The base is an add term; a multiplier without a
 * `Base` entry has base 1 (Module:StatSource). The result is the sum of the add terms (or 1 when
 * there are none but factors, or 0 when there is nothing) times the menu factors, times the
 * `everything` lines. Menus without sources are left out. A line or menu marked `unknown` that a
 * rule must read leaves the stat unresolved.
 */
export function evaluateListing(listing: ValuedListing): ListingEvaluation {
  const { format } = listing;
  try {
    const stat: Term[] = [];
    const menus: MenuPart[] = [];
    for (const { menu, stacking, terms } of listing.menus) {
      const own = termsOf(terms, format, stat);
      if (own.length === 0) continue;
      const { value, sum } = fold(own);
      if (stacking === 'unknown') fail(`the ${menu} menu is marked unknown`);
      const adds = stacking === 'add' || (sum && format === 'chance');
      menus.push({
        label: menu,
        as: adds ? 'add' : 'multiply',
        value: adds || !sum ? value : asFactor(value, format, menu),
        terms: parts(own),
      });
    }
    const base = listing.base ?? (format === 'multiplier' ? 1 : undefined);
    const added = menus.filter((m) => m.as === 'add').map((m) => m.value);
    if (base !== undefined) added.unshift(base);
    const factors = menus.filter((m) => m.as === 'multiply');
    const start =
      added.length > 0
        ? added.reduce((a, b) => a + b)
        : factors.length > 0
          ? 1
          : 0;
    const value = [...factors, ...stat].reduce((v, f) => v * f.value, start);
    return {
      value,
      ...(base === undefined ? {} : { base }),
      menus,
      everything: parts(stat),
    };
  } catch (error) {
    if (error instanceof Unresolved) return { unresolved: error.message };
    throw error;
  }
}
