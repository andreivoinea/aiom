import {
  inferredBases,
  StatEffect,
  type StatFormat,
  statKeyGroups,
  statLabels,
  StatListing,
  type StatListingTerm,
  type StatScope,
  statScopes,
  type StatTransform,
  WikiEffect,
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
import { Schema } from 'effect';
import { effectAt } from '../core/stat';
import { resolveStat } from '../core/stat-key';
import { wikiLineAt } from '../core/wiki-line';
import type { ExportStats } from '../profile/export';
import {
  evaluateListing,
  type ListingEvaluation,
  type ListingLine,
  type LineValue,
  type TermPart,
  type ValuedListing,
} from './listing';
import { sourceLines } from './sources';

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

/** The keys a label's key counts toward: itself and, for a group key, its members. */
const countsToward = (key: string) => [key, ...(statKeyGroups[key] ?? [])];

const isListing = Schema.is(StatListing);

/** The `StatListing`s in `value`, through its objects and arrays (a package module). */
function listingsIn(
  value: unknown,
  found: StatListing[],
  seen: WeakSet<object>,
): void {
  if (typeof value !== 'object' || value === null || seen.has(value)) return;
  seen.add(value);
  if ('menus' in value && isListing(value)) {
    found.push(value);
    return;
  }
  for (const child of Object.values(value)) listingsIn(child, found, seen);
}

interface Listed {
  readonly listing: StatListing;
  readonly format: StatFormat;
  /** The package it is in: its `factoredIn` names resolve there. */
  readonly scope: StatScope;
}

interface DataIndex {
  /** Every Stats-page listing in `packages/data` by the key its stat resolves to (D30). */
  readonly listings: ReadonlyMap<string, Listed>;
  /** How many lines of each package name a key (or a group of it), listings left out. */
  readonly lineCounts: ReadonlyMap<string, ReadonlyMap<StatScope, number>>;
  /** Per key, the packages with a line of each kind it can have (`LineKinds`). */
  readonly lineKinds: ReadonlyMap<string, LineKinds>;
}

/**
 * The packages with lines for a key that, at level 1, add to its base (`toBase`, a multiplier
 * stat's `+Nx` or `+N`) or are factors of their own (`factor`, `1.10x`). A residual is one factor
 * or one amount only while no unknown menu can hold the other kind (`explainStat`).
 */
export interface LineKinds {
  readonly toBase: ReadonlySet<StatScope>;
  readonly factor: ReadonlySet<StatScope>;
}

const isStatEffect = Schema.is(StatEffect);
const isWikiEffect = Schema.is(WikiEffect);

/** The effect lines in `value`, through its objects and arrays. */
function effectsIn(
  value: unknown,
  found: (StatEffect | WikiEffect)[],
  seen: WeakSet<object>,
): void {
  if (typeof value !== 'object' || value === null || seen.has(value)) return;
  seen.add(value);
  if ('stat' in value && (isStatEffect(value) || isWikiEffect(value))) {
    found.push(value);
    return;
  }
  for (const child of Object.values(value)) effectsIn(child, found, seen);
}

/** The listing with the base exports prove (`inferredBases`, D75) where the wiki states none. */
function withInferredBase(listing: StatListing, scope: StatScope): StatListing {
  if (listing.base !== undefined) return listing;
  const inferred = inferredBases.find(
    (entry) => entry.listing === listing.stat && entry.scope === scope,
  );
  return inferred === undefined ? listing : { ...listing, base: inferred.base };
}

/** A line as one count of its `per` gives it: a per-count line is still a base add or a factor. */
function oneCount(effect: StatEffect | WikiEffect): StatEffect | WikiEffect {
  if (!('per' in effect)) return effect;
  const line = { ...effect };
  delete line.per;
  return line;
}

let built: DataIndex | undefined;
/** Built on first use: it walks every data package. */
function dataIndex(): DataIndex {
  if (built !== undefined) return built;
  const listings = new Map<string, Listed>();
  const lineCounts = new Map<string, Map<StatScope, number>>();
  for (const scope of statScopes) {
    const counted = (key: string, by: number) => {
      for (const toward of countsToward(key)) {
        const counts = lineCounts.get(toward) ?? new Map<StatScope, number>();
        counts.set(scope, (counts.get(scope) ?? 0) + by);
        lineCounts.set(toward, counts);
      }
    };
    for (const { label, entity } of statLabels(packages[scope])) {
      const stat = resolveStat(label, scope, entity);
      if (stat !== undefined) counted(stat.key, 1);
    }
    const found: StatListing[] = [];
    listingsIn(packages[scope], found, new WeakSet());
    for (const listing of found) {
      const stat = resolveStat(listing.stat, scope);
      if (stat === undefined || listings.has(stat.key)) {
        throw new Error(
          `stat listing "${listing.stat}" in ${scope} names ${stat === undefined ? 'no key' : `${stat.key} twice`}`,
        );
      }
      listings.set(stat.key, {
        listing: withInferredBase(listing, scope),
        format: stat.format,
        scope,
      });
      // Its `stat` is the listing's name, not a source.
      counted(stat.key, -1);
    }
  }
  const lineKinds = new Map<
    string,
    { toBase: Set<StatScope>; factor: Set<StatScope> }
  >();
  for (const scope of statScopes) {
    const effects: (StatEffect | WikiEffect)[] = [];
    effectsIn(packages[scope], effects, new WeakSet());
    for (const effect of effects) {
      const stat = resolveStat(effect.stat, scope);
      if (stat === undefined) continue;
      const value = lineValue(oneCount(effect), 1, stat.format, stat.transform);
      if (value === undefined || typeof value === 'string') continue;
      const kind =
        'toBase' in value ? 'toBase' : 'factor' in value ? 'factor' : undefined;
      if (kind === undefined) continue;
      for (const toward of countsToward(stat.key)) {
        const kinds = lineKinds.get(toward) ?? {
          toBase: new Set(),
          factor: new Set(),
        };
        kinds[kind].add(scope);
        lineKinds.set(toward, kinds);
      }
    }
  }
  built = { listings, lineCounts, lineKinds };
  return built;
}

/**
 * A line's value at `level` in the units of a stat of `format` (`LineValue`). `xN` and `Nx` lines
 * are factors. On a multiplier stat, as Module:StatSource rev 32016 reads the grammar, a `%` line
 * is N / 100 within its menu and every other line (`+Nx`, `+N`, a resolved add effect) adds to the
 * base (D32 (1)). Elsewhere a `%` line adds percentage points, and a `+Nx` line is a factor of
 * 1 + N × level: Module:StatSource adds `+Nx` on every stat, but the evaluator keeps D26/D38 here
 * (the Rabbit's −0.03x per level is 0.52x at level 16, not −0.48 added). Undefined
 * when the line counts nothing (level 0, or an `itemUpgrade` line, counted from `itemUpgrades`,
 * D34 (2)); a reason when it has no value here (`set` and `per` lines, a `%` line on a flat stat).
 */
export function lineValue(
  effect: StatEffect | WikiEffect,
  level: number,
  format: StatFormat,
  transform: StatTransform | undefined,
): LineValue | string | undefined {
  if (effect.itemUpgrade === true || level <= 0) return undefined;
  let value: LineValue | string;
  if ('operation' in effect) {
    const source = effectAt(effect, level);
    if (source === undefined) return undefined;
    value =
      source.operation === 'set'
        ? 'sets the stat'
        : source.operation === 'add'
          ? format === 'multiplier'
            ? { toBase: source.value }
            : { amount: source.value }
          : {
              factor: source.value,
              ...(source.group === undefined ? {} : { group: source.group }),
            };
  } else {
    const { operator, unit } = effect;
    const gain = wikiLineAt(effect, level).value;
    if (effect.per !== undefined) value = `counts per ${effect.per}`;
    else if (operator === '=') value = 'sets the stat';
    else if (operator === 'x' || (unit === 'x' && operator === '')) {
      value = { factor: gain };
    } else if (unit === 'x') {
      value = format === 'multiplier' ? { toBase: gain } : { factor: 1 + gain };
    } else if (unit === '%' && format === 'flat') {
      value = 'is a % line on a flat stat';
    } else if (format !== 'multiplier') {
      value = { amount: gain };
    } else {
      value = unit === '%' ? { amount: gain / 100 } : { toBase: gain };
    }
  }
  if (typeof value === 'string' || transform === undefined) return value;
  if ('amount' in value || 'toBase' in value) {
    if (transform === 'inverse') return 'inverts an amount';
    const by = transform === 'minutes' ? 60 : -1;
    return 'amount' in value
      ? { amount: value.amount * by }
      : { toBase: value.toBase * by };
  }
  if (transform === 'minutes') return value;
  if (transform === 'inverse' && value.group === undefined) {
    return { factor: 1 / value.factor };
  }
  return `${transform} does not apply to a factor`;
}

/** Letters and digits, lowercase: `Upgrades_W1_MegaBombDamage` = `Upgrades_w1_mega_bomb_damage`. */
const squash = (text: string) => text.toLowerCase().replace(/[^a-z0-9]/g, '');

/** Each listing line's name and ref anchors (without `tabber-`), squashed, groups flattened. */
const lineNames = (terms: readonly StatListingTerm[]): Set<string>[] =>
  terms.flatMap((term) =>
    'group' in term
      ? lineNames(term.group)
      : [
          new Set(
            [
              ...(term.name === undefined ? [] : [term.name]),
              ...(term.refs ?? []).map((ref) =>
                ref.slice(ref.indexOf('#') + 1).replace(/^tabber-/, ''),
              ),
            ].map(squash),
          ),
        ],
  );

/**
 * The things of a listing menu (id → `SourceLine` names) that its lines don't list. A listing line
 * lists a thing when its name or a ref's anchor is one of the thing's names. A listing line that
 * names none of the menu's things (a section link such as `Construct#World_3_Bonuses`, a label such
 * as `Extreme Challenge Reward`) can stand for one thing the others leave over: without line links
 * the evaluator can tell how many, not which. Any left over beyond those are not in the listing.
 * So a data line the wiki doesn't list still counts while such a listing line has no data line of
 * its own (D44 (g)); line links are the fix.
 */
export function unlisted(
  sources: readonly StatListingTerm[],
  things: ReadonlyMap<string, readonly string[]>,
): string[] {
  const listed = lineNames(sources);
  const names = (line: Set<string>, thing: readonly string[]) =>
    thing.some((name) => line.has(squash(name)));
  const left = [...things].filter(
    ([, thing]) => !listed.some((line) => names(line, thing)),
  );
  const free = listed.filter(
    (line) => ![...things.values()].some((thing) => names(line, thing)),
  ).length;
  return left.length > free ? left.map(([id]) => id) : [];
}

/** One reason a stat (or a part of it) has no value: tagged with what it is about. */
export interface Reason {
  readonly text: string;
  /** The listing menu it is about, where it names one. */
  readonly menu?: string;
  /** The package whose lines it is about, where it names one (`uncovered`). */
  readonly scope?: StatScope;
}

/** `uncovered`, tagged with each reason's package. */
function uncoveredBy(
  counted: ReadonlyMap<StatScope, number>,
  read: ReadonlyMap<StatScope, number>,
): Reason[] {
  const reasons: Reason[] = [];
  for (const scope of new Set([...counted.keys(), ...read.keys()])) {
    const missing = (counted.get(scope) ?? 0) - (read.get(scope) ?? 0);
    if (missing > 0) {
      reasons.push({
        scope,
        text: `${scope}: ${String(missing)} line(s) have no source yet`,
      });
    } else if (missing < 0) {
      reasons.push({
        scope,
        text: `${scope}: ${String(-missing)} line(s) read more than once`,
      });
    }
  }
  return reasons;
}

/**
 * Per package, the lines naming a key (`counted`, from the data) that the sources didn't read
 * (`read`): fewer read means a system no source reads yet (Store purchases, cards, items); more
 * means a source read a line twice.
 */
export const uncovered = (
  counted: ReadonlyMap<StatScope, number>,
  read: ReadonlyMap<StatScope, number>,
): string[] => uncoveredBy(counted, read).map((reason) => reason.text);

/** Whether a menu holds a term the evaluator must place its sources in by line. */
export function needsLines(sources: readonly StatListingTerm[]): boolean {
  return sources.some(
    (term) =>
      'group' in term ||
      term.everything === true ||
      term.stacking === 'multiply' ||
      term.stacking === 'unknown',
  );
}

/** A source of a menu, at the player's state: its id and level (undefined: the state lacks it). */
export interface MenuSource {
  readonly id: string;
  readonly level: number | undefined;
  /** The manual stat its level comes from (`SourceLine.manual`). */
  readonly manual?: string;
}

/** What `collectStat` found for a listed stat, before factored-in stats and the final fold. */
export interface CollectedStat {
  readonly listing: StatListing;
  readonly format: StatFormat;
  /** The package the listing is in: its `factoredIn` names resolve there. */
  readonly scope: StatScope;
  /** In the order `evaluateStat` reports them. */
  readonly reasons: readonly Reason[];
  /** Each menu's valued lines. */
  readonly byMenu: ReadonlyMap<string, readonly ListingLine[]>;
  /** Each menu's sources with a line for the key, valued or not, in data order. */
  readonly sources: ReadonlyMap<string, readonly MenuSource[]>;
}

/** The listing of `key` with its sources' lines at the player's state; undefined: no listing. */
export function collectStat(
  key: string,
  stats: ExportStats,
): CollectedStat | undefined {
  const { listings, lineCounts } = dataIndex();
  const listed = listings.get(key);
  if (listed === undefined) return undefined;
  const { listing, format, scope: listedIn } = listed;
  const reasons: Reason[] = [];
  const claimed = new Map<StatScope, number>();
  /** Each menu's things (id → names) with a line for the key. */
  const menus = new Map<string, Map<string, readonly string[]>>();
  const sources = new Map<string, MenuSource[]>();
  const byMenu = new Map<string, ListingLine[]>();
  for (const {
    scope,
    menu,
    source,
    names,
    effect,
    level,
    unknown,
    manual,
  } of sourceLines(stats)) {
    const stat = resolveStat(effect.stat, scope);
    if (stat === undefined || !countsToward(stat.key).includes(key)) continue;
    claimed.set(scope, (claimed.get(scope) ?? 0) + 1);
    const things = menus.get(menu) ?? new Map<string, readonly string[]>();
    // One source shows once: at its active tier's level (a statue's states), with the manual stat
    // any of its lines reads. No source reads two ('manual inputs of a source' test).
    const listedSources = sources.get(menu) ?? [];
    const shown = listedSources.find((s) => s.id === source);
    const merged: MenuSource = {
      id: source,
      level: shown === undefined || shown.level === 0 ? level : shown.level,
      ...((shown?.manual ?? manual) === undefined
        ? {}
        : { manual: shown?.manual ?? manual }),
    };
    sources.set(
      menu,
      shown === undefined
        ? [...listedSources, merged]
        : listedSources.map((s) => (s === shown ? merged : s)),
    );
    things.set(source, names);
    menus.set(menu, things);
    // A family line is one entity's stat: filed under the family key, the entities would add up.
    if (stat.entity !== undefined) {
      reasons.push({
        menu,
        text: `${source}: "${effect.stat}" is a per-entity stat (${stat.entity}), not one total`,
      });
      continue;
    }
    if (level === undefined) {
      reasons.push({
        menu,
        text: `${source}: ${unknown ?? "the player's state has no level for it"}`,
      });
      continue;
    }
    const value = lineValue(effect, level, format, stat.transform);
    if (value === undefined) continue;
    if (typeof value === 'string') {
      reasons.push({ menu, text: `${source}: "${effect.stat}" ${value}` });
      continue;
    }
    const terms = byMenu.get(menu) ?? [];
    terms.push({ label: source, values: [value] });
    byMenu.set(menu, terms);
  }
  reasons.push(...uncoveredBy(lineCounts.get(key) ?? new Map(), claimed));
  // The listing's lines by menu name (the same name can head two menus).
  const listedLines = new Map<string, StatListingTerm[]>();
  for (const { menu, sources: listedSources } of listing.menus) {
    listedLines.set(menu, [...(listedLines.get(menu) ?? []), ...listedSources]);
  }
  for (const [menu, listedSources] of listedLines) {
    const things = menus.get(menu);
    // A listed source without a data line (a group key with no members yet, a system with no
    // source here) would count as nothing.
    if (things === undefined) {
      if (listedSources.length > 0) {
        reasons.push({
          menu,
          text: `${menu}: no data line of its sources names ${key}`,
        });
      }
      continue;
    }
    const extra = unlisted(listedSources, things);
    if (extra.length > 0) {
      reasons.push({
        menu,
        text: `${menu}: ${extra.join(', ')} not among its listed lines`,
      });
    }
    // Each menu of the name would get all its data lines (Stats/Bombs-Unlisted rev 31416,
    // Transmuter Bomb Multi: the Golden Transmuter's own Construct menu).
    const split = listing.menus.filter((m) => m.menu === menu).length;
    if (split > 1) {
      reasons.push({
        menu,
        text: `${menu}: the listing has ${String(split)} ${menu} menus, whose lines need line links`,
      });
    }
  }
  for (const [menu, terms] of byMenu) {
    const listedSources = listedLines.get(menu);
    if (listedSources === undefined) {
      // A source the listing doesn't place: no menu of the stat can take it.
      reasons.push({
        text: `${terms[0]?.label ?? menu}: the listing has no ${menu} menu`,
      });
    } else if (needsLines(listedSources)) {
      reasons.push({
        menu,
        text: `${menu}: its marked or grouped lines need line links`,
      });
    }
  }
  return { listing, format, scope: listedIn, reasons, byMenu, sources };
}

/** The listed key a `factoredIn` name of a listing in `scope` resolves to, if any. */
export const listedKey = (name: string, scope: StatScope): string | undefined =>
  resolveStat(name, scope)?.key;

/** The kinds of line the data has for `key`, by package (`LineKinds`). */
export const lineKindsOf = (key: string): LineKinds =>
  dataIndex().lineKinds.get(key) ?? { toBase: new Set(), factor: new Set() };

/** Every listed key, in data order. */
export const listedKeys = (): readonly string[] => [
  ...dataIndex().listings.keys(),
];

export type StatEvaluation = { readonly key: string } & (
  | Exclude<ListingEvaluation, { readonly unresolved: string }>
  | { readonly unresolved: readonly string[] }
);

/** A collected stat's menus with their valued lines, for `evaluateListing`. */
export const valuedListing = (
  collected: CollectedStat,
  skip: ReadonlySet<string> = new Set(),
): ValuedListing => ({
  format: collected.format,
  ...(collected.listing.base === undefined
    ? {}
    : { base: collected.listing.base.value }),
  menus: collected.listing.menus.map(({ menu, stacking, marker }) => ({
    menu,
    stacking,
    ...(marker === undefined ? {} : { marker }),
    terms: skip.has(menu) ? [] : (collected.byMenu.get(menu) ?? []),
  })),
});

/**
 * The value of stat `key` for a player (export stats, manual stats merged in), with its breakdown,
 * from the Stats-page listing of the key (D32, `evaluateListing`). Every data line whose label
 * resolves to the key (or to a group key it belongs to) is a source: its menu is its system's
 * (`sourceLines`), its value its level's (`lineValue`). The stat is unresolved, with the reasons,
 * when the key has no listing; when a package has lines for the key that no source reads yet
 * (Store purchases, cards, items: not in the export); when a line has no level or no value, or is
 * a family line, one entity's stat (`<Pet> Level Up Chance`), which `keyedSource` refuses too; when
 * a listing menu with sources gets no data line (its sources' lines name a group key with no
 * members yet, or a system no source reads); when a menu gets a data line its listing doesn't
 * list (`unlisted`); when a source's menu is not in the listing; or when a menu with a source has
 * a group, a marked line or an `everything` line, whose sources need line links that the data
 * doesn't have yet. A stat the page says is factored into the displayed amount (`factoredIn`)
 * multiplies it, as an `everything` part, and the stat is unresolved while that one is: Ultra
 * Stonks Multiplier is 25 × All Stonks Multi (Stats/Chests rev 30618). `explainStat` keeps the
 * parts this refuses.
 */
export function evaluateStat(key: string, stats: ExportStats): StatEvaluation {
  const collected = collectStat(key, stats);
  if (collected === undefined) {
    return { key, unresolved: [`no Stats listing names ${key}`] };
  }
  const { listing, scope: listedIn } = collected;
  const { listings } = dataIndex();
  const reasons = collected.reasons.map((reason) => reason.text);
  // Stats the page factors into the displayed amount multiply it, once each resolves.
  const factoredIn: TermPart[] = [];
  for (const name of listing.factoredIn ?? []) {
    const factor = listedKey(name, listedIn);
    const nested = factor === undefined ? undefined : listings.get(factor);
    if (factor === undefined || nested?.listing.factoredIn !== undefined) {
      reasons.push(
        `${name} is factored in, but ${factor === undefined ? 'names no key' : 'has factored-in stats itself'}`,
      );
      continue;
    }
    const evaluated = evaluateStat(factor, stats);
    if ('unresolved' in evaluated) {
      reasons.push(...evaluated.unresolved.map((r) => `${factor}: ${r}`));
    } else {
      factoredIn.push({
        label: factor,
        as: 'multiply',
        value: evaluated.value,
      });
    }
  }
  if (reasons.length > 0) return { key, unresolved: reasons };
  const result = evaluateListing(valuedListing(collected));
  if ('unresolved' in result) return { key, unresolved: [result.unresolved] };
  return {
    key,
    ...result,
    value: factoredIn.reduce((v, f) => v * f.value, result.value),
    everything: [...result.everything, ...factoredIn],
  };
}
