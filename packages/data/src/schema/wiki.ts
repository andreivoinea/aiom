import { Schema } from 'effect';

/** Stable lowercase snake_case id of an entity, e.g. `bomb_bear`, `2x_game_speed`. */
export const EntityId = Schema.String.check(
  Schema.isPattern(/^[a-z0-9]+(?:_[a-z0-9]+)*$/),
);
export type EntityId = typeof EntityId.Type;

const PERMALINK = 'https://shminer.miraheze.org/w/index.php?oldid=';

/** The wiki revision a data module was extracted from. */
export const WikiSource = Schema.Struct({
  page: Schema.NonEmptyString,
  revid: Schema.Int.check(Schema.isGreaterThan(0)),
  permalink: Schema.String,
  /** Fetch date, `YYYY-MM-DD`. */
  fetched: Schema.String.check(Schema.isPattern(/^\d{4}-\d{2}-\d{2}$/)),
  /** The page's `{{Version}}`; `null` when the page has none. */
  gameVersion: Schema.NullOr(Schema.NonEmptyString),
}).check(
  Schema.makeFilter((s) =>
    s.permalink === `${PERMALINK}${String(s.revid)}`
      ? undefined
      : `permalink must be ${PERMALINK}${String(s.revid)}`,
  ),
);
export type WikiSource = typeof WikiSource.Type;
