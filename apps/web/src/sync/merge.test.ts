import { describe, expect, it } from 'vitest';
import type { UserDoc } from '../user/userDoc';
import { decide } from './merge';

const at = (updatedAt: string, enabledTools: string[] = []): UserDoc => ({
  schemaVersion: 1,
  enabledTools,
  profile: null,
  updatedAt,
});
const older = at('2026-11-01T10:00:00.000Z', ['old']);
const newer = at('2026-11-02T10:00:00.000Z', ['new']);
const remote = (data: unknown) => ({ exists: true as const, data });

describe('decide', () => {
  it('pushes when the server has no doc', () => {
    expect(decide(newer, { exists: false, fromCache: false }, false)).toEqual({
      action: 'push',
    });
  });

  it('waits when "no doc" only comes from the offline cache', () => {
    expect(decide(newer, { exists: false, fromCache: true }, true)).toEqual({
      action: 'wait',
    });
  });

  it('pulls a newer remote doc', () => {
    expect(decide(older, remote(newer), true)).toEqual({
      action: 'pull',
      doc: newer,
    });
  });

  it('pushes a newer local doc', () => {
    expect(decide(newer, remote(older), true)).toEqual({ action: 'push' });
  });

  it('keeps the remote doc on a tie', () => {
    const local = at(newer.updatedAt, ['local']);
    expect(decide(local, remote(newer), true)).toEqual({
      action: 'pull',
      doc: newer,
    });
  });

  it('never lets a doc not yet synced with this account overwrite its data', () => {
    expect(decide(newer, remote(older), false)).toEqual({
      action: 'pull',
      doc: older,
    });
  });

  it.each([
    ['a newer schema version', { ...newer, schemaVersion: 2 }],
    ['corrupt data', { enabledTools: 'sample' }],
  ])('refuses to touch %s', (_, data) => {
    expect(decide(older, remote(data), true)).toEqual({
      action: 'unreadable',
    });
  });
});
