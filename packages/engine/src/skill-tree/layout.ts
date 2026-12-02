import { skills, type WikiEffect } from '@aiom/data';

/** One skill as the tree draws it. */
export interface SkillNode {
  readonly id: string;
  /** Its column, from 1 (Module:SkillTree `column`). */
  readonly column: number;
  /**
   * Its row's rank among the tree's distinct rows, from 0: Module:SkillTree's rows without the
   * empty ones, so the tree keeps its order and shape but not its gaps.
   */
  readonly row: number;
  /** The skills it needs, by id. */
  readonly parents: readonly string[];
  readonly effects: readonly WikiEffect[];
  /** What it unlocks, as the wiki writes it. */
  readonly unlocks?: string;
}

const rows = [...new Set(skills.map(({ position }) => position.row))].sort(
  (a, b) => a - b,
);
const idOf = new Map(skills.map((skill) => [skill.sourceId, skill.id]));

/** Every skill, in tree order (row, then column). */
export const skillTreeNodes: readonly SkillNode[] = [...skills]
  .sort(
    (a, b) =>
      a.position.row - b.position.row || a.position.column - b.position.column,
  )
  .map((skill) => ({
    id: skill.id,
    column: skill.position.column,
    row: rows.indexOf(skill.position.row),
    parents: skill.unlock.criteria.flatMap(
      ({ criteriaId }) => idOf.get(criteriaId) ?? [],
    ),
    effects: skill.effects,
    ...(skill.unlocks === undefined ? {} : { unlocks: skill.unlocks }),
  }));

/** The tree's grid: columns and (distinct) rows. */
export const skillTreeSize = {
  columns: Math.max(...skills.map(({ position }) => position.column)),
  rows: rows.length,
};

/**
 * An effect line as it reads at `level` of the skill (lines count once per level, `WikiEffect`):
 * `+` and `x` lines scale their value, an `Nx` factor becomes 1 + (N − 1) × level, `=` stays.
 */
export function wikiLineAt(line: WikiEffect, level: number): WikiEffect {
  if (line.operator === '=') return line;
  const value =
    line.operator === '' && line.unit === 'x'
      ? 1 + (line.value - 1) * level
      : line.value * level;
  return { ...line, value };
}
