import type { UserStore } from '../user/store';
import { hasNewerData, sameContent, type UserDoc } from '../user/userDoc';
import type { RemoteSnapshot, SyncAdapter } from './adapter';
import { decide } from './merge';

export type SyncStatus =
  | 'connecting'
  | 'saving'
  | 'synced'
  | 'unreadable'
  /** A newer version's doc is here or in the account, and local data would win: nothing syncs. */
  | 'newer'
  | 'error'
  /**
   * A save to this browser that must come first failed: nothing was replaced or uploaded. A pull
   * waiting for its backup stays a pull, so nothing is uploaded until it has run.
   */
  | 'paused'
  /** The listener died: this tab no longer hears the server, so nothing syncs until a reload. */
  | 'disconnected';

/** The part of the user store sync reads and writes. */
export type SyncedStore = Pick<
  UserStore,
  | 'current'
  | 'owner'
  | 'synced'
  | 'behind'
  | 'replace'
  | 'claim'
  | 'confirm'
  | 'onUpdate'
>;

export interface SyncOptions {
  readonly onStatus: (status: SyncStatus) => void;
  /** Wait before writing local edits, so a burst of edits is one write. */
  readonly debounceMs: number;
}

export interface SyncHandle {
  /** Writes an edit still waiting for the debounce now: the page is being hidden or closed. */
  readonly flush: () => void;
  /** Flushes, then stops listening. */
  readonly stop: () => void;
}

/** Keeps the local doc and the account's remote doc in step until `stop` is called. */
export const startSync = (
  cloud: Pick<SyncAdapter, 'watchDoc' | 'writeDoc'>,
  uid: string,
  local: SyncedStore,
  options: SyncOptions,
): SyncHandle => {
  // Local edits are written only after a remote snapshot was reconciled; until then `decide` rules.
  let inStep = false;
  /** A save `reconcile` needs first failed; the next edit or snapshot tries again. */
  let paused = false;
  /** False once the listener died: nothing this session reports after that is current. */
  let listening = true;
  let stopped = false;
  let writing = 0;
  let timer: ReturnType<typeof setTimeout> | undefined;
  /** The latest snapshot from the server: a refused write is merged against it. */
  let latest: RemoteSnapshot | undefined;
  /** `updatedAt` of a local doc the server refused. It is not sent again; a new edit is. */
  let refused: string | undefined;
  const status = (next: SyncStatus) => {
    if (!stopped && listening) options.onStatus(next);
  };
  const cancelTimer = () => {
    clearTimeout(timer);
    timer = undefined;
  };

  /** Replacing the local doc with `theirs` would lose data the server does not have. */
  const worthKeeping = (theirs: UserDoc) => {
    const mine = local.current();
    const newer = hasNewerData(mine);
    // Synced: the server has it. Another account's newer version data is kept anyway: this
    // version can't sign in there to read it back (D21).
    if (local.synced() && !(newer && local.owner() !== uid)) return false;
    // Dated at the epoch: never edited.
    if (!newer && Date.parse(mine.updatedAt) === 0) return false;
    return !sameContent(mine, theirs);
  };

  const push = () => {
    cancelTimer();
    const doc = local.current();
    if (doc.updatedAt === refused) {
      status('error');
      return;
    }
    // A newer version's data is never uploaded (D21), whatever edit led here.
    if (hasNewerData(doc)) {
      inStep = false;
      status('newer');
      return;
    }
    writing += 1;
    status('saving');
    // writeDoc can throw before it returns a promise (data Firestore refuses, e.g. nested arrays).
    new Promise<void>((resolve) => {
      resolve(cloud.writeDoc(uid, doc));
    }).then(
      () => {
        writing -= 1;
        // Even after `stop`: no snapshot may come to say the server has it.
        local.confirm(uid, doc);
        // Not after a newer schema stopped sync: this ack is for an older write. Not while a newer
        // edit waits: only the current doc on the server is synced.
        if (writing === 0 && inStep && local.synced()) status('synced');
      },
      () => {
        writing -= 1;
        refused = doc.updatedAt;
        status('error');
        // E.g. a stale offline write: the server may hold a newer doc or schema. Merge, don't retry.
        if (latest !== undefined) reconcile(latest);
      },
    );
  };

  const pause = () => {
    paused = true;
    inStep = false;
    cancelTimer();
    status('paused');
  };

  const reconcile = (remote: RemoteSnapshot) => {
    if (stopped || !listening) return;
    const decision = decide(
      { doc: local.current(), owner: local.owner(), behind: local.behind() },
      uid,
      remote,
    );
    if (decision.action === 'wait') return;
    if (decision.action === 'unreadable' || decision.action === 'hold') {
      inStep = false;
      cancelTimer();
      status(decision.action === 'hold' ? 'newer' : 'unreadable');
      return;
    }
    if (decision.action === 'pull') {
      cancelTimer(); // A pending edit lost to this doc: writing it now would undo the pull.
      if (!local.replace(decision.doc, uid, worthKeeping(decision.doc))) {
        // Without a backup the local doc may be the only copy: keep it. It is now `behind`, so
        // each retry pulls again and backs up the local doc as it is then, edits included.
        pause();
        return;
      }
    } else if (local.owner() !== uid && !local.claim(uid)) {
      pause(); // Uploaded while saved unclaimed, it could later seed another account too.
      return;
    }
    paused = false;
    inStep = true;
    if (decision.action === 'push') push();
    else if (writing === 0) status('synced');
  };

  const stopWatch = cloud.watchDoc(
    uid,
    (remote) => {
      latest = remote;
      reconcile(remote);
    },
    () => {
      // Firestore ends a listener after an error. Writing on would merge against an old snapshot.
      inStep = false;
      cancelTimer();
      status('disconnected');
      listening = false;
    },
  );

  const stopLocal = local.onUpdate(() => {
    if (paused) {
      if (latest !== undefined) reconcile(latest);
      return;
    }
    if (!inStep) return;
    cancelTimer();
    timer = setTimeout(push, options.debounceMs);
    status('saving');
  });

  const flush = () => {
    if (timer !== undefined) push();
  };

  return {
    flush,
    stop: () => {
      stopped = true;
      stopWatch();
      stopLocal();
      flush();
    },
  };
};
