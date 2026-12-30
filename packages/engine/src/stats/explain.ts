import {
  manualStatDefinitions,
  type StatFormat,
  type StatListingTerm,
  type StatScope,
  statScopes,
} from '@aiom/data';
import type { ExportStats } from '../profile/export';
import { evaluateListing, type MenuPart } from './listing';
import {
  collectStat,
  evaluateStat,
  lineKindsOf,
  listedKey,
  needsLines,
  listedKeys,
  type MenuSource,
  type Reason,
  valuedListing,
} from './stat-value';

/**
 * One menu of a stat (Alex's rule of thumb: bonuses of one menu add, menus multiply; D32 holds the
 * exceptions). `part` is what it gives at the player's state, when every source of it is known;
 * `unknown` lists why not. A menu with neither has no source at the player's state.
 */
export interface MenuNode {
  readonly menu: string;
  /** How the menu joins the others: as a factor, or added to the base. */
  readonly joins: 'add' | 'multiply';
  readonly sources: readonly MenuSource[];
  readonly part?: MenuPart;
  readonly unknown?: readonly string[];
}

/** A stat the listing factors into this one (`StatListing.factoredIn`): a link to another node. */
export interface LinkNode {
  readonly key: string;
  /** Its exported value, else what `evaluateStat` gives; undefined: neither. */
  readonly value?: number;
  readonly from: 'export' | 'evaluated';
}

/**
 * How the export checks against the sources (D62: the export is right, the sources are ours).
 * - `verified`: every part known, and they give the exported value.
 * - `mismatch`: every part known, but they give another value: a gap in data or formulas.
 * - `partial`: some parts unknown. `residual` is what they must give together, from the export:
 *   a factor when every unknown part multiplies, an amount when every one adds and nothing known
 *   multiplies.
 * - `derived`: not exported, every part known: `value` is ours.
 * - `unknown`: nothing to check (no listing, a rule that doesn't apply, or not exported with parts
 *   unknown).
 */
export type StatCheck =
  | { readonly status: 'verified' }
  | {
      readonly status: 'mismatch';
      /** Exported over ours; left out when ours is 0. */
      readonly ratio?: number;
    }
  | {
      readonly status: 'partial';
      readonly residual?:
        { readonly factor: number } | { readonly amount: number };
    }
  | { readonly status: 'derived' }
  | { readonly status: 'unknown' };

export interface StatExplanation {
  readonly key: string;
  readonly format?: StatFormat;
  readonly base?: number;
  /** In listing order; a name the listing splits in two appears once. */
  readonly menus: readonly MenuNode[];
  readonly links: readonly LinkNode[];
  /** Reasons no menu owns: the whole stat is unknown while there are any. */
  readonly blocked: readonly string[];
  /** The value of the known parts; undefined when they don't fold (or nothing is known). */
  readonly known?: number;
  /**
   * `factors`: no base or add term is known, so `known` is the product of the known factors, not
   * a value in the stat's units; the residual factor then includes the base.
   */
  readonly knownAs?: 'factors';
  readonly exported?: number;
  readonly check: StatCheck;
}

/** Relative: the game and the engine round their last digits differently (`statClashes`). */
const TOLERANCE = 1e-9;
const close = (a: number, b: number) =>
  Math.abs(a - b) <= Math.max(Math.abs(a), Math.abs(b)) * TOLERANCE;

/** Wiki pages whose sources live in a package named otherwise. */
const pageScopes: Readonly<Record<string, StatScope>> = {
  Founder: 'store',
  Skins: 'store',
  Offline: 'items',
  Stickers: 'items',
  Relics: 'chests',
  Lootfrogs: 'lootbugs',
};
const isScope = (name: string): name is StatScope =>
  (statScopes as readonly string[]).includes(name);
const pageScope = (page: string): StatScope | undefined => {
  const lower = page.toLowerCase();
  return isScope(lower) ? lower : pageScopes[page];
};

type Term = StatListingTerm;

/** The pages a listing term's refs cite, groups flattened. */
const pagesOf = (terms: readonly Term[]): string[] =>
  terms.flatMap((term) =>
    'group' in term
      ? pagesOf(term.group)
      : (term.refs ?? []).map((ref) =>
          ref.includes('#') ? ref.slice(0, ref.indexOf('#')) : ref,
        ),
  );

/**
 * The menus a package's reason is about: those named like the package or citing one of its pages.
 * A package whose lines no menu cites leaves the reason with the whole stat.
 */
function menusOfScope(
  scope: StatScope,
  menus: readonly { menu: string; sources: readonly Term[] }[],
): string[] {
  return menus
    .filter(
      ({ menu, sources }) =>
        pageScope(menu) === scope ||
        pagesOf(sources).some((page) => pageScope(page) === scope),
    )
    .map(({ menu }) => menu);
}

/** How an unknown menu would join: as `evaluateListing` joins a menu of added lines. */
const joinsAs = (
  format: StatFormat,
  stacking: string,
  marker: string | undefined,
): 'add' | 'multiply' =>
  format !== 'multiplier' &&
  (stacking === 'add' || (format === 'chance' && marker !== 'multiply'))
    ? 'add'
    : 'multiply';

/**
 * Stat `key` as a node of the stat graph: its menus, each known or unknown on its own, the stats
 * factored into it, and how the export checks against them (`StatCheck`). Unlike `evaluateStat`,
 * an unknown menu doesn't hide the others, and a factored-in stat counts at its exported value
 * where the export has it (D62), so a gap shows at the node it is in, not at every node above it.
 */
export function explainStat(key: string, stats: ExportStats): StatExplanation {
  const raw = (stats as Readonly<Record<string, unknown>>)[key];
  const exported = typeof raw === 'number' ? raw : undefined;
  const at = exported === undefined ? {} : { exported };
  const collected = collectStat(key, stats);
  if (collected === undefined) {
    return {
      key,
      menus: [],
      links: [],
      blocked: [`no Stats listing names ${key}`],
      ...at,
      check: { status: 'unknown' },
    };
  }
  const { listing, format, scope } = collected;
  const blocked: string[] = [];
  const unknown = new Map<string, string[]>();
  const taint = (menu: string, text: string) =>
    unknown.set(menu, [...(unknown.get(menu) ?? []), text]);
  for (const reason of collected.reasons) {
    const menus = menuOf(reason, listing.menus, collected.sources);
    if (menus.length === 0) blocked.push(reason.text);
    for (const menu of menus) taint(menu, reason.text);
  }
  const links: LinkNode[] = [];
  let unknownLinks = 0;
  for (const name of listing.factoredIn ?? []) {
    const factor = listedKey(name, scope);
    if (factor === undefined) {
      blocked.push(`${name} is factored in, but names no key`);
      continue;
    }
    const own = (stats as Readonly<Record<string, unknown>>)[factor];
    if (typeof own === 'number') {
      links.push({ key: factor, value: own, from: 'export' });
      continue;
    }
    const evaluated = evaluateStat(factor, stats);
    if ('value' in evaluated) {
      links.push({ key: factor, value: evaluated.value, from: 'evaluated' });
    } else {
      links.push({ key: factor, from: 'evaluated' });
      unknownLinks += 1;
    }
  }
  const valued = valuedListing(collected, new Set(unknown.keys()));
  let result = evaluateListing(valued);
  // Known factors and no known base or add term: the base is among the unknown parts. The known
  // factors' product still tells how much the unknown parts must give together.
  let factorsOnly = false;
  if (
    'unresolved' in result &&
    listing.base === undefined &&
    format !== 'multiplier' &&
    (unknown.size > 0 || unknownLinks > 0)
  ) {
    const scaled = evaluateListing({ ...valued, base: 1 });
    if (
      'value' in scaled &&
      scaled.toBase.length === 0 &&
      scaled.menus.every((part) => part.as === 'multiply')
    ) {
      result = scaled;
      factorsOnly = true;
    }
  }
  if ('unresolved' in result) blocked.push(result.unresolved);
  const parts = new Map<string, MenuPart>(
    'menus' in result ? result.menus.map((part) => [part.label, part]) : [],
  );
  // A menu whose known lines all add to the base (a multiplier's `+N`) shows them as its part.
  if ('toBase' in result) {
    for (const [menu, lines] of collected.byMenu) {
      if (parts.has(menu) || unknown.has(menu)) continue;
      const labels = new Set(lines.map((line) => line.label));
      const terms = result.toBase.filter((term) => labels.has(term.label));
      if (terms.length === 0) continue;
      parts.set(menu, {
        label: menu,
        as: 'add',
        value: terms.reduce((sum, term) => sum + term.value, 0),
        terms,
      });
    }
  }
  const seen = new Set<string>();
  const menus: MenuNode[] = [];
  for (const { menu, stacking, marker } of listing.menus) {
    if (seen.has(menu)) continue;
    seen.add(menu);
    const part = parts.get(menu);
    const reasons = unknown.get(menu);
    menus.push({
      menu,
      joins: part?.as ?? joinsAs(format, stacking, marker),
      sources: collected.sources.get(menu) ?? [],
      ...(part === undefined || reasons !== undefined ? {} : { part }),
      ...(reasons === undefined ? {} : { unknown: reasons }),
    });
  }
  const linked = links.reduce((v, link) => v * (link.value ?? 1), 1);
  const known = 'value' in result ? result.value * linked : undefined;
  // An unknown menu whose package has lines of the other kind (a base add in a factor, a factor in
  // an added amount) has no single factor or amount: no residual then.
  const kinds = lineKindsOf(key);
  const openWith = (scopes: ReadonlySet<StatScope>) =>
    [...scopes].some((s) =>
      menusOfScope(s, listing.menus).some((menu) => unknown.has(menu)),
    );
  // An unknown menu with marked, grouped or `everything` lines joins by line, not as one term.
  const byLine = listing.menus.some(
    ({ menu, sources }) => unknown.has(menu) && needsLines(sources),
  );
  const mixed = {
    factor: byLine || (format === 'multiplier' && openWith(kinds.toBase)),
    amount: byLine || openWith(kinds.factor),
  };
  const node = {
    key,
    format,
    ...(listing.base === undefined ? {} : { base: listing.base.value }),
    menus,
    links,
    blocked,
    ...(known === undefined ? {} : { known }),
    ...(factorsOnly ? { knownAs: 'factors' as const } : {}),
    ...at,
  };
  return {
    ...node,
    check: checkOf(
      node,
      unknownLinks,
      mixed,
      'value' in result ? result : undefined,
    ),
  };
}

/** The menus of the listing a reason is about (`menusOfScope` for a package's). */
export function menuOf(
  reason: Reason,
  menus: readonly { menu: string; sources: readonly Term[] }[],
  read: ReadonlyMap<string, readonly MenuSource[]>,
): string[] {
  // A menu the listing lacks can't take it: it stays with the whole stat.
  if (reason.menu !== undefined) {
    return menus.some((m) => m.menu === reason.menu) ? [reason.menu] : [];
  }
  if (reason.scope === undefined) return [];
  // A package's unread lines are in its menus with fewer sources read than listed lines; a menu a
  // reader fills (Stickers, from Items data) isn't where Items' unread lines are. If every one
  // looks filled, the lines could be in any of them.
  const of = menusOfScope(reason.scope, menus);
  const open = of.filter((name) =>
    menus.some(
      (m) =>
        m.menu === name &&
        (read.get(name) ?? []).length < listedLineCount(m.sources),
    ),
  );
  return open.length > 0 ? open : of;
}

/** How many sources a menu's lines list; an "everything" line lists any number. */
const listedLineCount = (terms: readonly Term[]): number =>
  terms.reduce(
    (count, term) =>
      count +
      ('group' in term
        ? listedLineCount(term.group)
        : term.everything === true
          ? Infinity
          : 1),
    0,
  );

function checkOf(
  node: Omit<StatExplanation, 'check'>,
  unknownLinks: number,
  mixed: { readonly factor: boolean; readonly amount: boolean },
  result:
    | {
        readonly menus: readonly MenuPart[];
        readonly everything: readonly unknown[];
      }
    | undefined,
): StatCheck {
  const { blocked, known, exported, menus } = node;
  // An overflow is no value: Infinity would pass the relative comparison.
  if (blocked.length > 0 || known === undefined || !Number.isFinite(known)) {
    return { status: 'unknown' };
  }
  const open = menus.filter((menu) => menu.unknown !== undefined);
  if (open.length === 0 && unknownLinks === 0) {
    if (exported === undefined) return { status: 'derived' };
    if (close(exported, known)) return { status: 'verified' };
    const ratio = exported / known;
    return Number.isFinite(ratio)
      ? { status: 'mismatch', ratio }
      : { status: 'mismatch' };
  }
  if (exported === undefined) return { status: 'unknown' };
  // Unknown links are factors: they fit a factor residual, never an amount.
  if (
    node.knownAs === 'factors' ||
    open.every((menu) => menu.joins === 'multiply')
  ) {
    const factor = exported / known;
    return mixed.factor || !Number.isFinite(factor)
      ? { status: 'partial' }
      : { status: 'partial', residual: { factor } };
  }
  const multiplies =
    result === undefined ||
    result.everything.length > 0 ||
    result.menus.some((part) => part.as === 'multiply') ||
    node.links.length > 0;
  const amount = exported - known;
  return open.every((menu) => menu.joins === 'add') &&
    !multiplies &&
    !mixed.amount &&
    unknownLinks === 0 &&
    Number.isFinite(amount)
    ? { status: 'partial', residual: { amount } }
    : { status: 'partial' };
}

/** Values the player enters (card tiers, Store purchases): inputs of the graph, not its stats. */
const manualIds = new Set(manualStatDefinitions.map((stat) => stat.id));

/**
 * Every stat the graph has a node for: the listed stats and the export's numbers, listed first, in
 * data order, then the export's other numbers. Manual stats without a listing are inputs, not
 * nodes: they show as the sources they feed.
 */
export function explainStats(stats: ExportStats): readonly StatExplanation[] {
  const keys = new Set(listedKeys());
  for (const [key, value] of Object.entries(stats)) {
    if (typeof value === 'number' && !manualIds.has(key)) keys.add(key);
  }
  return [...keys].map((key) => explainStat(key, stats));
}

/** A menu that leaves stats unknown, with the stats it leaves so: what the player could enter. */
export interface OpenMenu {
  readonly menu: string;
  readonly keys: readonly string[];
}

/** The menus left unknown across `explained`, most stats first, then by name. */
export const openMenus = (
  explained: readonly StatExplanation[],
): readonly OpenMenu[] => {
  const byMenu = new Map<string, string[]>();
  for (const { key, menus } of explained) {
    for (const { menu, unknown } of menus) {
      if (unknown !== undefined)
        byMenu.set(menu, [...(byMenu.get(menu) ?? []), key]);
    }
  }
  return [...byMenu]
    .map(([menu, keys]) => ({ menu, keys }))
    .sort(
      (a, b) => b.keys.length - a.keys.length || a.menu.localeCompare(b.menu),
    );
};

/** A manual stat that may be out of date, with the exported stats it feeds that don't match. */
export interface StaleInput {
  readonly manual: string;
  readonly keys: readonly string[];
}

/**
 * The manual stats that feed a `mismatch`: the export is right (D62), so a player's input that
 * gives another value is the likeliest cause once the rest is verified elsewhere. A mismatch with
 * no manual source is a gap in our data or rules, not the player's. Only `entered` ids are
 * flagged: those whose effective value is the player's entry (`effectiveStats` source `manual`),
 * not one the export supplies (D15).
 */
export const staleInputs = (
  explained: readonly StatExplanation[],
  entered: ReadonlySet<string>,
): readonly StaleInput[] => {
  const byKey = new Map(explained.map((node) => [node.key, node]));
  const manualOf = (node: StatExplanation | undefined): string[] =>
    (node?.menus ?? []).flatMap((menu) =>
      menu.sources.flatMap((source) =>
        source.manual === undefined ? [] : [source.manual],
      ),
    );
  const byInput = new Map<string, string[]>();
  // A link we evaluated (not exported) passes its own inputs on, and its evaluated links' too.
  const inputsOf = (
    node: StatExplanation | undefined,
    seen: Set<string>,
  ): string[] => {
    if (node === undefined || seen.has(node.key)) return [];
    seen.add(node.key);
    return [
      ...manualOf(node),
      ...node.links
        .filter((link) => link.from === 'evaluated')
        .flatMap((link) => inputsOf(byKey.get(link.key), seen)),
    ];
  };
  for (const node of explained) {
    if (node.check.status !== 'mismatch') continue;
    const inputs = new Set(
      inputsOf(node, new Set()).filter((manual) => entered.has(manual)),
    );
    for (const manual of inputs) {
      byInput.set(manual, [...(byInput.get(manual) ?? []), node.key]);
    }
  }
  return [...byInput].map(([manual, keys]) => ({ manual, keys }));
};
