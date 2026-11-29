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
 * a `%` stat in points (`+100%` adds 100 to Star Auto-Catch), so `valueOf` returns the stat as
 * the wiki shows it (75% → 75).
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

function compare(
  value: number,
  operator: RequirementOperator,
  criterion: number,
): boolean {
  switch (operator) {
    case '=':
    case '==':
      return value === criterion;
    case '!=':
      return value !== criterion;
    case '>':
      return value > criterion;
    case '>=':
      return value >= criterion;
    case '<':
      return value < criterion;
    case '<=':
      return value <= criterion;
  }
}

/**
 * Module:Requirement `check`: criteria fold left to right with the mode, so XOR is met when
 * an odd number of criteria hold. `valueOf` returns the player's value for an id in a menu
 * (`criteriaMenu` is `undefined` for rows without one), as the gate defines it. That is not
 * always the value on screen: the Elixir Drone's Auto-Catch gate reads Auto-Catch without
 * buffs (Drones rev 32997), so the caller passes the unbuffed value.
 */
export function requirementMet(
  requirement: Requirement,
  valueOf: (criteriaId: string, criteriaMenu?: string) => number,
): boolean {
  const results = requirement.criteria.map((c) =>
    compare(valueOf(c.criteriaId, c.criteriaMenu), c.operator, c.criterion),
  );
  const [first, ...rest] = results;
  if (first === undefined) return true;
  return rest.reduce((met, passed) => {
    switch (requirement.mode) {
      case 'AND':
        return met && passed;
      case 'OR':
        return met || passed;
      case 'XOR':
        return met !== passed;
    }
  }, first);
}
