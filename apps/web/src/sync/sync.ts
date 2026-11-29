import type { UserStore } from '../user/store';
import type { UserDoc } from '../user/userDoc';
import type { SyncAdapter } from './adapter';
import { decide } from './merge';

export type SyncStatus =
  'connecting' | 'saving' | 'synced' | 'unreadable' | 'error';

export interface SyncOptions {
  readonly onStatus: (status: SyncStatus) => void;
  /** Wait before writing local edits, so a burst of edits is one write. */
  readonly debounceMs: number;
}

/** Keeps the local doc and the account's remote doc in step until the returned stop is called. */
export const startSync = (
  cloud: Pick<SyncAdapter, 'watchDoc' | 'writeDoc'>,
  uid: string,
  local: Pick<
    UserStore,
    'current' | 'owner' | 'synced' | 'replace' | 'claim' | 'onUpdate'
  >,
  options: SyncOptions,
): (() => void) => {
  // Local edits are written only after a remote snapshot was reconciled; until then `decide` rules.
  let inStep = false;
  let stopped = false;
  let writing = 0;
  let timer: ReturnType<typeof setTimeout> | undefined;
  const status = (next: SyncStatus) => {
    if (!stopped) options.onStatus(next);
  };
  const cancelTimer = () => {
    clearTimeout(timer);
    timer = undefined;
  };

  /** Replacing the local doc with `theirs` could lose edits that exist nowhere else. */
  const worthKeeping = (theirs: UserDoc) => {
    const mine = local.current();
    if (local.synced() || Date.parse(mine.updatedAt) === 0) return false;
    // The same edit of this account's doc: our own write coming back.
    return local.owner() !== uid || mine.updatedAt !== theirs.updatedAt;
  };

  const push = () => {
    cancelTimer();
    writing += 1;
    status('saving');
    cloud.writeDoc(uid, local.current()).then(
      () => {
        writing -= 1;
        if (writing === 0) status('synced');
      },
      () => {
        writing -= 1;
        status('error');
      },
    );
  };

  const stopWatch = cloud.watchDoc(
    uid,
    (remote) => {
      const decision = decide(
        { doc: local.current(), owner: local.owner() },
        uid,
        remote,
      );
      if (decision.action === 'wait') return;
      if (decision.action === 'unreadable') {
        inStep = false;
        cancelTimer();
        status('unreadable');
        return;
      }
      if (decision.action === 'pull') {
        cancelTimer(); // A pending edit lost to this doc: writing it now would undo the pull.
        local.replace(decision.doc, uid, worthKeeping(decision.doc));
      } else if (local.owner() !== uid) local.claim(uid);
      inStep = true;
      if (decision.action === 'push') push();
      else if (writing === 0) status('synced');
    },
    () => {
      status('error');
    },
  );

  const stopLocal = local.onUpdate(() => {
    if (!inStep) return;
    cancelTimer();
    timer = setTimeout(push, options.debounceMs);
  });

  return () => {
    stopped = true;
    stopWatch();
    stopLocal();
    // Edits still waiting for the debounce go out now.
    if (timer !== undefined) push();
  };
};
