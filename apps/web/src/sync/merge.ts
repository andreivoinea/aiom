import type { LocalRecord } from '../user/storage';
import { decodeUserDoc, emptyUserDoc, type UserDoc } from '../user/userDoc';
import type { RemoteSnapshot } from './adapter';

export type Decision =
  /** Not enough information yet: change nothing. */
  | { readonly action: 'wait' }
  /** The remote doc is missing or older: write the local one. */
  | { readonly action: 'push' }
  /** `doc` replaces the local one: the account's doc, or an empty one. */
  | { readonly action: 'pull'; readonly doc: UserDoc }
  /** Not a doc this version can read (newer schema or corrupt): never overwrite it. */
  | { readonly action: 'unreadable' };

/**
 * How the local doc meets the signed-in account `uid`'s doc.
 *
 * - A local doc owned by `uid` competes by date: the newer `updatedAt` wins, a tie keeps the remote.
 *   One that is `behind` already lost to the account's doc: an edit since must not make it win.
 * - Any other local doc (never synced, or another account's) never overwrites the account's data,
 *   whatever its date. An empty account takes a never-synced doc, but never another account's:
 *   this browser then starts empty.
 */
export const decide = (
  local: Pick<LocalRecord, 'doc' | 'owner' | 'behind'>,
  uid: string,
  remote: RemoteSnapshot,
): Decision => {
  if (!remote.exists) {
    if (remote.fromCache) return { action: 'wait' };
    return local.owner === null || local.owner === uid
      ? { action: 'push' }
      : { action: 'pull', doc: emptyUserDoc() };
  }
  const doc = decodeUserDoc(remote.data);
  if (doc === undefined) return { action: 'unreadable' };
  if (local.owner !== uid || local.behind === true)
    return { action: 'pull', doc };
  return Date.parse(doc.updatedAt) >= Date.parse(local.doc.updatedAt)
    ? { action: 'pull', doc }
    : { action: 'push' };
};
