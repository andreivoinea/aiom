import { Schema } from 'effect';
import { itemUpgrade } from './item-upgrade';

const stat = Schema.NonEmptyString;
/** `group` is read only by `multiply`, so other operations reject it instead of ignoring it. */
const noGroup = Schema.optionalKey(Schema.Never);
/** Ungrouped multipliers each multiply on their own. */
const group = Schema.optionalKey(Schema.NonEmptyString);

/**
 * One contribution to a stat, already resolved:
 * - `add`: added to the stat's base.
 * - `multiply`: multiplies the total. Multipliers sharing a `group` (a game menu) add their
 *   bonuses first: 1.5 and 1.5 in one group give 2, in two groups 2.25 (Stats page).
 * - `set`: replaces the result.
 */
export const StatSource = Schema.Union([
  Schema.Struct({
    stat,
    operation: Schema.Literals(['add', 'set']),
    group: noGroup,
    value: Schema.Finite,
  }),
  Schema.Struct({
    stat,
    operation: Schema.Literal('multiply'),
    group,
    value: Schema.Finite,
  }),
]);
export type StatSource = typeof StatSource.Type;

/**
 * What one level of an upgrade/card/etc. contributes. `gain` per level is the amount for `add`,
 * the bonus for `multiply` (`1.5x` → 0.5, `+3%` → 0.03), and the value itself for `set`.
 * `times` is the wiki's `x` operator (`x1`): a factor of gain·level that never groups, e.g.
 * Block Bonker `x1` at Highest Stage 100 → ×100 (Module:SkillTree).
 */
export const StatEffect = Schema.Union([
  Schema.Struct({
    stat,
    operation: Schema.Literals(['add', 'set', 'times']),
    group: noGroup,
    gain: Schema.Finite,
    itemUpgrade,
  }),
  Schema.Struct({
    stat,
    operation: Schema.Literal('multiply'),
    group,
    gain: Schema.Finite,
    itemUpgrade,
  }),
]);
export type StatEffect = typeof StatEffect.Type;
