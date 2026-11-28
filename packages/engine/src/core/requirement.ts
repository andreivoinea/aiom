import { Schema } from 'effect';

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

/** `value(criteriaId) <operator> criterion`, e.g. `Obelisk Level >= 5`. */
export const Criterion = Schema.Struct({
  criteriaId: Schema.NonEmptyString,
  operator: RequirementOperator,
  criterion: Schema.Finite,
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
 * an odd number of criteria hold. `valueOf` returns the player's current value for an id.
 */
export function requirementMet(
  requirement: Requirement,
  valueOf: (criteriaId: string) => number,
): boolean {
  const results = requirement.criteria.map((c) =>
    compare(valueOf(c.criteriaId), c.operator, c.criterion),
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
