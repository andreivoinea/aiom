import { decodeUserDoc, type UserDoc } from '../user/userDoc';
import type { RemoteSnapshot } from './adapter';

export type Decision =
  /** Not enough information yet: change nothing. */
  | { readonly action: 'wait' }
  /** The remote doc is missing or older: write the local one. */
  | { readonly action: 'push' }
  /** The remote doc wins: it replaces the local one. */
  | { readonly action: 'pull'; readonly doc: UserDoc }
  /** Not a doc this version can read (newer schema or corrupt): never overwrite it. */
  | { readonly action: 'unreadable' };

/**
 * Last write wins by `updatedAt`; a tie keeps the remote doc.
 *
 * `localIsSynced` is false when this browser's doc was never synced with this account (first
 * sign-in here, or another account before). Such a doc never overwrites existing remote data,
 * whatever its date: it would replace the whole account with what this browser held before.
 */
export const decide = (
  local: UserDoc,
  remote: RemoteSnapshot,
  localIsSynced: boolean,
): Decision => {
  if (!remote.exists) return { action: remote.fromCache ? 'wait' : 'push' };
  const doc = decodeUserDoc(remote.data);
  if (doc === undefined) return { action: 'unreadable' };
  if (!localIsSynced) return { action: 'pull', doc };
  return Date.parse(doc.updatedAt) >= Date.parse(local.updatedAt)
    ? { action: 'pull', doc }
    : { action: 'push' };
};
