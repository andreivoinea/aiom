import { Schema, SchemaTransformation } from 'effect';

/** Comparison operators of Template:Requirement (`=` and `==` are the same). */
export const RequirementOperator = Schema.Literals([
  '=',
  '==',
  '!=',
  '>',
  '>=',
  '<',
  '<=',
]);
export type RequirementOperator = typeof RequirementOperator.Type;

/**
 * A percent threshold such as `75%` decodes to 75, in percentage points: Module:StatSource keeps
 * a `%` stat in points (`+100%` adds 100 to Star Auto-Catch), so the value compared with it is
 * the stat as the wiki shows it (75% → 75).
 */
const Percent = Schema.String.check(
  Schema.isPattern(/^-?\d+(?:\.\d+)?%$/),
).pipe(
  Schema.decodeTo(
    Schema.Finite,
    SchemaTransformation.transform({
      decode: (text) => Number(text.slice(0, -1)),
      encode: (value) => `${String(value)}%`,
    }),
  ),
);

/**
 * `value(criteriaMenu, criteriaId) <operator> criterion`, e.g. menu `Obelisk`, id `Level`,
 * `>= 37`. Menu and id together are the lookup key (Module:Requirement `get_value(menu, id)`).
 * Bucket:Requirements rows have no menu and use qualified ids instead (`Obelisk Level`).
 */
export const Criterion = Schema.Struct({
  criteriaMenu: Schema.optionalKey(Schema.NonEmptyString),
  criteriaId: Schema.NonEmptyString,
  operator: RequirementOperator,
  /** A number, or a percent string (`75%` → 75). */
  criterion: Schema.Union([Schema.Finite, Percent]),
});
export type Criterion = typeof Criterion.Type;

/** Bucket:Requirements row without its source id. Empty `criteria` is always met. */
export const Requirement = Schema.Struct({
  mode: Schema.Literals(['AND', 'OR', 'XOR']),
  criteria: Schema.Array(Criterion),
});
export type Requirement = typeof Requirement.Type;
