import type { IconName } from '../icons/Icon';

export interface Category {
  readonly label: string;
  readonly icon: IconName;
}

/** The game systems modules are grouped by in the explorer. */
export const categories = {
  archaeology: { label: 'Archaeology', icon: 'game:archaeology' },
  floors: { label: 'Floors', icon: 'layers' },
  lootbugs: { label: 'Lootbugs', icon: 'game:lootbug' },
  stargazing: { label: 'Stargazing', icon: 'game:telescope' },
} as const satisfies Record<string, Category>;

export type CategoryId = keyof typeof categories;
