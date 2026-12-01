import type { SaveState } from '../user/store';
import type { SyncState } from './session';
import type { SyncStatus } from './sync';

export const statusText: Record<SyncStatus, string> = {
  connecting: 'Connecting…',
  saving: 'Saving…',
  synced: 'Synced across your devices.',
  unreadable:
    'Your synced data was saved by a newer version of AIOM. Reload the page to update; nothing syncs until then.',
  newer:
    'Data here or in your account was saved by a newer version of AIOM. Reload the page to update; nothing syncs until then, and changes stay in this browser.',
  error:
    'Sync failed. Your changes stay in this browser; your next change or a reload tries again.',
  paused:
    "Sync paused: AIOM could not save to this browser, maybe because storage is full. Your next change or a reload retries; account data that was about to replace what is here still will, changes made now included, and this version is kept as a backup. AIOM's backups can fill the storage; clearing this site's data deletes everything.",
  disconnected:
    'Not receiving updates from your other devices. Your changes stay in this browser; reload the page to reconnect.',
};

/**
 * `paused` in a session that saves nothing (storage blocked, or #7's `kept`): the backup a pull
 * needs can never be written, so retries never replace anything.
 */
const pausedWithoutStorage =
  "Sync paused: AIOM is not saving in this browser, so it cannot back up what is here before your account's data replaces it. Sync stays paused in this tab: your account's data does not show here, and changes made here do not reach it.";

/** The text for `status`, given whether this session saves to the browser. */
export const syncStatusText = (
  status: SyncStatus,
  saving: SaveState,
): string =>
  status === 'paused' && (saving === 'blocked' || saving === 'kept')
    ? pausedWithoutStorage
    : statusText[status];

/**
 * Statuses that also warn on every page: sync stays stopped until the user acts. Not `error`:
 * the next change retries.
 */
const warnEverywhere: ReadonlySet<SyncStatus> = new Set([
  'paused',
  'disconnected',
  'unreadable',
  'newer',
]);

/** The warning for the banner on every page, if any. */
export const syncWarning = (
  state: SyncState,
  saving: SaveState = 'saved',
): string | undefined =>
  state.kind === 'signed-in' && warnEverywhere.has(state.status)
    ? syncStatusText(state.status, saving)
    : undefined;
