import { pets, skills } from '@aiom/data';
import { Result, Schema } from 'effect';
import type { ExportStats } from './export';
import { decodeOptions, type Issue, toIssues } from './issues';

/** Export arrays whose entries can be edited: each entry's highest level, by index. */
const editableArrays = {
  skill_tree_nodes_array: new Map(
    skills.map((skill) => [skill.jsonIndex, skill.cost.maxLevel]),
  ),
  pet_array: new Map(pets.map((pet) => [pet.jsonIndex, pet.maxLevel])),
} satisfies Partial<Record<keyof ExportStats, ReadonlyMap<number, number>>>;

export type EditableArray = keyof typeof editableArrays;

/** An entry's highest level, or undefined when it cannot be edited. */
export const editCap = (
  key: EditableArray,
  index: number,
): number | undefined => editableArrays[key].get(index);

/** The key of an entry's edit in `Profile.edits`: `skill_tree_nodes_array[12]`. */
export const editKey = (key: EditableArray, index: number): string =>
  `${key}[${String(index)}]`;

const isEditable = (key: string): key is EditableArray =>
  Object.hasOwn(editableArrays, key);

/** The entry an edit key names, if this version can edit it. */
const parseEditKey = (
  text: string,
): { readonly key: EditableArray; readonly index: number } | undefined => {
  const match = /^([a-z0-9_]+)\[(0|[1-9]\d*)\]$/u.exec(text);
  const [, key = '', index = ''] = match ?? [];
  if (!isEditable(key)) return undefined;
  const at = Number(index);
  return editCap(key, at) === undefined ? undefined : { key, index: at };
};

export const NOT_EDITABLE = 'Not an editable entry';

/**
 * An entry's highest editable level: its cap, or the export's own value when that is higher (our
 * caps come from the wiki and can lag the game, D23). Undefined when it cannot be edited. Writes,
 * loading and the views all bound by it.
 */
export const editMax = (
  key: EditableArray,
  index: number,
  exported: number,
): number | undefined => {
  const cap = editCap(key, index);
  return cap === undefined ? undefined : Math.max(cap, exported);
};

/** Checks an edited level of an entry whose export value is `exported`, against `editMax`. */
export const checkLevel = (
  key: EditableArray,
  index: number,
  exported: number,
  value: unknown,
): Result.Result<number, readonly Issue[]> => {
  const maximum = editMax(key, index, exported);
  if (maximum === undefined) {
    return Result.fail([{ path: '', message: NOT_EDITABLE }]);
  }
  const level = Schema.Int.check(Schema.isBetween({ minimum: 0, maximum }));
  return Result.mapError(
    Schema.decodeUnknownResult(level)(value, decodeOptions),
    toIssues,
  );
};

export const NOT_IN_EXPORT = 'Not used: the export has no such entry';

/** The export's value of an entry; undefined when the export lacks it. */
export const exportedEntry = (
  stats: ExportStats | undefined,
  key: EditableArray,
  index: number,
): number | undefined => stats?.[key]?.[index];

/**
 * `stats` with the stored edits applied, and the export's own value of each applied edit by edit
 * key. Edits of entries this version does not know are kept in storage and not used, like manual
 * values of unknown stats. An edit with a bad level, or of an entry the export lacks, is reported
 * as an `edits.<key>` issue and not used.
 */
export const applyEdits = (
  stats: ExportStats,
  edits: Readonly<Record<string, unknown>>,
): {
  readonly stats: ExportStats;
  readonly editedFrom: Readonly<Record<string, number>>;
  readonly issues: readonly Issue[];
} => {
  const issues: Issue[] = [];
  const editedFrom: Record<string, number> = {};
  const levels = new Map<EditableArray, Map<number, number>>();
  for (const [text, value] of Object.entries(edits)) {
    const entry = parseEditKey(text);
    if (entry === undefined) continue;
    const path = `edits.${text}`;
    const exported = exportedEntry(stats, entry.key, entry.index);
    if (exported === undefined) {
      issues.push({ path, message: NOT_IN_EXPORT });
      continue;
    }
    const checked = checkLevel(entry.key, entry.index, exported, value);
    if (Result.isFailure(checked)) {
      for (const { message } of checked.failure) issues.push({ path, message });
    } else {
      editedFrom[text] = exported;
      const byIndex = levels.get(entry.key) ?? new Map<number, number>();
      levels.set(entry.key, byIndex.set(entry.index, checked.success));
    }
  }
  let edited = stats;
  for (const [key, byIndex] of levels) {
    const values = edited[key] ?? [];
    edited = {
      ...edited,
      [key]: values.map((value, index) => byIndex.get(index) ?? value),
    };
  }
  return { stats: edited, editedFrom, issues };
};
