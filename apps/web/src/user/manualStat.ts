import type { StatValue } from '@aiom/engine';
import { clearManual, ifManualIs, setManual, updateProfile } from './profile';
import type { StatInput } from './statInput';
import type { UserStore } from './store';

/** A change the user asked for: set or clear the manual value. */
export type StatChange = Exclude<StatInput, { kind: 'error' }>;

/** `change` to stat `id`, unless its saved manual value is no longer `expected`. */
export const guardedManual = (
  id: string,
  change: StatChange,
  expected: StatValue | undefined,
) =>
  ifManualIs(
    id,
    expected,
    change.kind === 'set' ? setManual(id, change.value) : clearManual(id),
  );

/**
 * Saves `change` to stat `id` unless its saved manual value is no longer `expected`. Returns the
 * reason when it was refused: `MANUAL_CHANGED` when that value changed.
 */
export const saveManual = (
  user: Pick<UserStore, 'update' | 'current'>,
  id: string,
  change: StatChange,
  expected: StatValue | undefined,
): string | undefined =>
  updateProfile(user, guardedManual(id, change, expected));
