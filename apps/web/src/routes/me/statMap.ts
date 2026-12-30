import {
  formatNumber,
  type MenuNode,
  type StatCheck,
  statDefinitions,
  statKeys,
} from '@aiom/engine';

const labels = new Map([
  ...statKeys.map(({ key, label }): [string, string] => [key, label]),
  ...statDefinitions.map(({ id, label }): [string, string] => [id, label]),
]);

/** A stat's label: its definition's, else its registry name, else the key. */
export const statLabel = (key: string): string => labels.get(key) ?? key;

/** A source's id as words (`w2_bomb_damage` → `w2 bomb damage`): data names it per package. */
export const sourceName = (id: string): string => id.replaceAll('_', ' ');

/** A number on the map, in game notation. */
export const mapNumber = (value: number): string =>
  formatNumber(value, 'suffix', 4);

/** How a menu joins the others, as the Stats pages write it. */
export const joinSign = (menu: Pick<MenuNode, 'joins'>): string =>
  menu.joins === 'multiply' ? '×' : '+';

/** A menu that gives nothing at the player's state: neither a value nor a reason it is unknown. */
export const isIdle = (menu: MenuNode): boolean =>
  menu.part === undefined && menu.unknown === undefined;

/** What the unknown menus must give together for a partial check, e.g. `×1.12` or `+100`. */
export const residualText = (check: StatCheck): string | undefined => {
  if (check.status !== 'partial' || check.residual === undefined)
    return undefined;
  return 'factor' in check.residual
    ? `×${mapNumber(check.residual.factor)}`
    : `${check.residual.amount < 0 ? '−' : '+'}${mapNumber(Math.abs(check.residual.amount))}`;
};

/** The check in a sentence, for the centre node. */
export const checkSentence = (check: StatCheck): string => {
  switch (check.status) {
    case 'verified':
      return 'Verified: the sources give the exported value.';
    case 'mismatch':
      return check.ratio === undefined
        ? 'Mismatch: the sources give 0, not the exported value.'
        : `Mismatch: the export is ×${mapNumber(check.ratio)} what the sources give.`;
    case 'partial':
      return 'Partial: some menus are unknown.';
    case 'derived':
      return 'Derived: not exported, our value from the sources.';
    case 'unknown':
      return 'Unknown: nothing to check yet.';
  }
};
