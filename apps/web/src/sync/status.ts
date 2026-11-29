import type { SyncState } from './session';
import type { SyncStatus } from './sync';

export const statusText: Record<SyncStatus, string> = {
  connecting: 'Connecting…',
  saving: 'Saving…',
  synced: 'Synced across your devices.',
  unreadable:
    'Your synced data was saved by a newer version of AIOM. Reload the page to update; nothing syncs until then.',
  error:
    'Sync failed. Your changes stay in this browser; your next change or a reload tries again.',
  paused:
    "Sync paused: AIOM must save to this browser first, and that failed, maybe because storage is full. Nothing was replaced or uploaded. Your next change or a reload tries again. If your account has newer data, it then replaces what is here, and this version is kept as a backup. AIOM keeps a few backup copies of your data in this browser, so its own data can fill the storage. Clearing this site's data deletes everything AIOM saved here, backups included.",
  disconnected:
    'Not receiving updates from your other devices. Your changes stay in this browser; reload the page to reconnect.',
};

/** Statuses that also warn on every page: sync stays stopped until the user acts. */
const warnEverywhere: ReadonlySet<SyncStatus> = new Set([
  'paused',
  'disconnected',
]);

/** The warning for the banner on every page, if any. */
export const syncWarning = (state: SyncState): string | undefined =>
  state.kind === 'signed-in' && warnEverywhere.has(state.status)
    ? statusText[state.status]
    : undefined;
