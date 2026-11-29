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
    "Sync paused: AIOM could not save to this browser, maybe because storage is full. Your next change or a reload retries; account data that was about to replace what is here still will, changes made now included, and this version is kept as a backup. AIOM's backups can fill the storage; clearing this site's data deletes everything.",
  disconnected:
    'Not receiving updates from your other devices. Your changes stay in this browser; reload the page to reconnect.',
};

/**
 * Statuses that also warn on every page: sync stays stopped until the user acts. Not `error`:
 * the next change retries.
 */
const warnEverywhere: ReadonlySet<SyncStatus> = new Set([
  'paused',
  'disconnected',
  'unreadable',
]);

/** The warning for the banner on every page, if any. */
export const syncWarning = (state: SyncState): string | undefined =>
  state.kind === 'signed-in' && warnEverywhere.has(state.status)
    ? statusText[state.status]
    : undefined;
