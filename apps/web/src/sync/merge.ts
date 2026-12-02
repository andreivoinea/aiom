import { isUnreadableNewer } from '../user/profile';
import type { LocalRecord } from '../user/storage';
import {
  decodeUserDoc,
  emptyUserDoc,
  hasNewerData,
  type UserDoc,
} from '../user/userDoc';
import type { RemoteSnapshot } from './adapter';

export type Decision =
  /** Not enough information yet: change nothing. */
  | { readonly action: 'wait' }
  /** The remote doc is missing or older: write the local one. */
  | { readonly action: 'push' }
  /** `doc` replaces the local one: the account's doc, or an empty one. */
  | { readonly action: 'pull'; readonly doc: UserDoc }
  /**
   * The local doc should be written, but it or the remote doc holds a newer version's doc or
   * profile (`hasNewerData`): this version writes neither. The local doc stays as it is until a
   * newer AIOM syncs it.
   */
  | { readonly action: 'hold' }
  /**
   * Not a doc this version can read (corrupt, or newer and missing fields, in it or its profile):
   * never take it in nor overwrite it.
   */
  | { readonly action: 'unreadable' };

/** The profile's `schemaVersion` as `firestore.rules` reads it: 0 without one. */
const profileVersion = (profile: unknown): number =>
  typeof profile === 'object' &&
  profile !== null &&
  'schemaVersion' in profile &&
  typeof profile.schemaVersion === 'number' &&
  Number.isInteger(profile.schemaVersion)
    ? profile.schemaVersion
    : 0;

/**
 * `push`, unless that writes a newer version's data or over it, or lowers the profile's version:
 * the server refuses that write, so the account's doc is taken instead.
 */
const push = (local: UserDoc, remote?: UserDoc): Decision => {
  if (hasNewerData(local) || (remote !== undefined && hasNewerData(remote)))
    return { action: 'hold' };
  if (
    remote !== undefined &&
    profileVersion(local.profile) < profileVersion(remote.profile)
  )
    return { action: 'pull', doc: remote };
  return { action: 'push' };
};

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
      ? push(local.doc)
      : { action: 'pull', doc: emptyUserDoc() };
  }
  const doc = decodeUserDoc(remote.data);
  if (doc === undefined || isUnreadableNewer(doc))
    return { action: 'unreadable' };
  if (local.owner !== uid || local.behind === true)
    return { action: 'pull', doc };
  return Date.parse(doc.updatedAt) >= Date.parse(local.doc.updatedAt)
    ? { action: 'pull', doc }
    : push(local.doc, doc);
};
