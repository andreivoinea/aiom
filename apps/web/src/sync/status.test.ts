import { describe, expect, it } from 'vitest';
import type { SyncState } from './session';
import { statusText, syncWarning } from './status';
import type { SyncStatus } from './sync';

const signedIn = (status: SyncStatus): SyncState => ({
  kind: 'signed-in',
  account: { uid: 'uid-1', name: 'Me', photoUrl: null },
  status,
});

describe('syncWarning', () => {
  it.each(['paused', 'disconnected'] as const)(
    'shows the %s status in the banner on every page',
    (status) => {
      expect(syncWarning(signedIn(status))).toBe(statusText[status]);
    },
  );

  it.each(['connecting', 'saving', 'synced'] as const)(
    'shows no banner while %s',
    (status) => {
      expect(syncWarning(signedIn(status))).toBeUndefined();
    },
  );

  it('shows unreadable in the banner: nothing syncs until a reload', () => {
    expect(syncWarning(signedIn('unreadable'))).toBe(statusText.unreadable);
  });

  it('shows no banner for error: the next change retries', () => {
    expect(syncWarning(signedIn('error'))).toBeUndefined();
  });
});
