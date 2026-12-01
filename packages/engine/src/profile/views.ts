import { pets, type Skill, skills } from '@aiom/data';
import {
  type EditableArray,
  editCap,
  editKey,
  editMax,
  exportedEntry,
} from './edits';
import type { LoadedProfile } from './profile';

/** One editable export entry, as the player sees it. */
export interface EntryView {
  readonly key: EditableArray;
  readonly index: number;
  readonly name: string;
  /** The level in use: the edit's, else the export's. */
  readonly value: number;
  /** The entry's cap in our data. */
  readonly cap: number;
  /** The highest level it can be set to: `editMax`, the cap or a higher export level. */
  readonly max: number;
  /** The export's own level when an edit changes it. */
  readonly editedFrom?: number;
}

export interface EntryGroup {
  /** Empty for a view with one group. */
  readonly label: string;
  readonly entries: readonly EntryView[];
}

/** One game menu's editable entries, grouped. */
export interface ArrayView {
  readonly key: EditableArray;
  readonly title: string;
  readonly groups: readonly EntryGroup[];
}

interface Named {
  readonly index: number;
  readonly name: string;
  readonly group: string;
}

const skillByName = new Map(skills.map((skill) => [skill.sourceId, skill]));

/**
 * The Obelisk Level a skill needs, its own or a parent's, whichever is higher. A few skills list
 * neither (Skill-Tree): 0.
 */
const obeliskGate = (skill: Skill): number =>
  Math.max(
    0,
    ...skill.unlock.criteria.map(({ criteriaId, criterion }) => {
      if (criteriaId === 'Obelisk Level') return criterion;
      const parent = skillByName.get(criteriaId);
      return parent === undefined ? 0 : obeliskGate(parent);
    }),
  );

/** An Obelisk Level band: 1+, 10+, 20+, ... */
const band = (skill: Skill) => Math.floor(obeliskGate(skill) / 10) * 10;

/** Skills by Obelisk Level band, each in tree order (row, then column). */
const skillEntries: readonly Named[] = [...skills]
  .sort(
    (a, b) =>
      band(a) - band(b) ||
      a.position.row - b.position.row ||
      a.position.column - b.position.column,
  )
  .map((skill) => ({
    index: skill.jsonIndex,
    name: skill.sourceId,
    group: `Obelisk ${String(Math.max(band(skill), 1))}+`,
  }));

const petEntries: readonly Named[] = pets.map((pet) => ({
  index: pet.jsonIndex,
  name: pet.sourceId,
  group: '',
}));

const menus: readonly {
  readonly key: EditableArray;
  readonly title: string;
  readonly entries: readonly Named[];
}[] = [
  { key: 'skill_tree_nodes_array', title: 'Skill tree', entries: skillEntries },
  { key: 'pet_array', title: 'Pets', entries: petEntries },
];

/**
 * The editable menus of the loaded export, with each entry's level in use, cap and bound. Entries the
 * export lacks are left out, and so is a menu with none.
 */
export const arrayViews = (loaded: LoadedProfile): readonly ArrayView[] =>
  menus.flatMap(({ key, title, entries }) => {
    const groups = new Map<string, EntryView[]>();
    for (const { index, name, group } of entries) {
      const value = exportedEntry(loaded.export?.stats, key, index);
      if (value === undefined) continue;
      const from = loaded.editedFrom[editKey(key, index)];
      const cap = editCap(key, index);
      const max = editMax(key, index, from ?? value);
      if (cap === undefined || max === undefined) continue;
      const entry = { key, index, name, value, cap, max };
      const list = groups.get(group) ?? [];
      list.push(from === undefined ? entry : { ...entry, editedFrom: from });
      groups.set(group, list);
    }
    return groups.size === 0
      ? []
      : [
          {
            key,
            title,
            groups: [...groups].map(([label, list]) => ({
              label,
              entries: list,
            })),
          },
        ];
  });
