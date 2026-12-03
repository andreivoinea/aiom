import { isGameArt } from '../../icons/gameArt';
import type { IconName } from '../../icons/Icon';

/** A skill's game art, by its id in `@aiom/data`; a Lucide icon for a skill without. */
export function skillArt(id: string): IconName {
  const name = `game:skill-${id}`;
  return isGameArt(name) ? name : 'chevrons-up';
}
