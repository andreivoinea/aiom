import { Criterion, Requirement, RequirementOperator } from '@aiom/data';

export { Criterion, Requirement, RequirementOperator };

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
