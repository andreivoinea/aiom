import { Schema } from 'effect';

const PERMALINK = 'https://shminer.miraheze.org/w/index.php?oldid=';

/**
 * Where a data module's values come from: one wiki page at one revision. `gameVersion` is the
 * page's `{{Version}}` tag, or `null` when the page has none (D9).
 */
export const WikiSource = Schema.Struct({
  page: Schema.NonEmptyString,
  revid: Schema.Int.check(Schema.isGreaterThanOrEqualTo(1)),
  permalink: Schema.String,
  /** Fetch date, `YYYY-MM-DD`. */
  fetched: Schema.String.check(Schema.isPattern(/^\d{4}-\d{2}-\d{2}$/)),
  gameVersion: Schema.NullOr(
    Schema.String.check(Schema.isPattern(/^\d+\.\d+\.\d+$/)),
  ),
}).check(
  Schema.makeFilter((source) =>
    source.permalink === `${PERMALINK}${String(source.revid)}`
      ? undefined
      : `permalink must be ${PERMALINK}${String(source.revid)}`,
  ),
);
export type WikiSource = typeof WikiSource.Type;

/** Every page in the local wiki dump was fetched on this day. */
export const WIKI_FETCHED = '2026-11-28';

/** A `WikiSource` for `page` at `revid`, fetched on `WIKI_FETCHED`. */
export function wikiSource(
  page: string,
  revid: number,
  gameVersion: string | null,
): WikiSource {
  return {
    page,
    revid,
    permalink: `${PERMALINK}${String(revid)}`,
    fetched: WIKI_FETCHED,
    gameVersion,
  };
}
