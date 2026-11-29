import { describe, expect, it } from 'vitest';
import type { SyncState } from './session';
import { statusText, syncStatusText, syncWarning } from './status';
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

describe('syncStatusText', () => {
  it.each(['blocked', 'kept'] as const)(
    'does not promise a backup or a retry when paused while %s',
    (saving) => {
      const text = syncStatusText('paused', saving);
      expect(text).not.toBe(statusText.paused);
      expect(text).not.toMatch(/kept as a backup|retries/);
      expect(syncWarning(signedIn('paused'), saving)).toBe(text);
    },
  );

  it.each(['saved', 'failed'] as const)(
    'keeps the retry text when paused while %s: storage may work again',
    (saving) => {
      expect(syncStatusText('paused', saving)).toBe(statusText.paused);
    },
  );

  it('changes no other status', () => {
    expect(syncStatusText('disconnected', 'blocked')).toBe(
      statusText.disconnected,
    );
  });
});
