import type { UserStore } from '../user/store';
import type { SyncAdapter } from './adapter';
import { decide } from './merge';

export type SyncStatus =
  'connecting' | 'saving' | 'synced' | 'unreadable' | 'error';

export interface SyncOptions {
  /** True when the local doc was last synced with this account. See `decide`. */
  readonly localIsSynced: boolean;
  /** Called once the local doc is in step with this account. */
  readonly onSynced: () => void;
  readonly onStatus: (status: SyncStatus) => void;
  /** Wait before writing local edits, so a burst of edits is one write. */
  readonly debounceMs: number;
}

/** Keeps the local doc and the account's remote doc in step until the returned stop is called. */
export const startSync = (
  cloud: Pick<SyncAdapter, 'watchDoc' | 'writeDoc'>,
  uid: string,
  local: Pick<UserStore, 'current' | 'replace' | 'onUpdate'>,
  options: SyncOptions,
): (() => void) => {
  let localIsSynced = options.localIsSynced;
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
      const decision = decide(local.current(), remote, localIsSynced);
      if (decision.action === 'wait') return;
      if (decision.action === 'unreadable') {
        inStep = false;
        cancelTimer();
        status('unreadable');
        return;
      }
      if (decision.action === 'pull') local.replace(decision.doc);
      if (!localIsSynced) {
        localIsSynced = true;
        options.onSynced();
      }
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
