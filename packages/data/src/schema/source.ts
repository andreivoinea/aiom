import { Schema } from 'effect';

/** One wiki page revision a data module takes values from. */
export const WikiSource = Schema.Struct({
  page: Schema.NonEmptyString,
  revid: Schema.Int.check(Schema.isGreaterThan(0)),
  /** `https://shminer.miraheze.org/w/index.php?oldid=<revid>` */
  permalink: Schema.String.check(
    Schema.isPattern(
      /^https:\/\/shminer\.miraheze\.org\/w\/index\.php\?oldid=\d+$/,
    ),
  ),
  /** Day the dump was fetched, `YYYY-MM-DD`. */
  fetched: Schema.String.check(Schema.isPattern(/^\d{4}-\d{2}-\d{2}$/)),
  /** The page's `{{Version}}` (decision D9); null when the page has none. */
  gameVersion: Schema.NullOr(Schema.NonEmptyString),
});
export type WikiSource = typeof WikiSource.Type;
