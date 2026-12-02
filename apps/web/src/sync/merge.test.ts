import { describe, expect, it } from 'vitest';
import { emptyUserDoc, type UserDoc } from '../user/userDoc';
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
const serverHasNone = { exists: false as const, fromCache: false };
const ME = 'uid-1';
/** The local doc already belongs to this account. */
const mine = (doc: UserDoc) => ({ doc, owner: ME });
/** The local doc was never synced. */
const anonymous = (doc: UserDoc) => ({ doc, owner: null });
/** The local doc belongs to the account signed in before. */
const others = (doc: UserDoc) => ({ doc, owner: 'uid-2' });

describe('decide', () => {
  it('pushes when the server has no doc', () => {
    expect(decide(anonymous(newer), ME, serverHasNone)).toEqual({
      action: 'push',
    });
  });

  it('waits when "no doc" only comes from the offline cache', () => {
    expect(decide(mine(newer), ME, { exists: false, fromCache: true })).toEqual(
      { action: 'wait' },
    );
  });

  it('pulls a newer remote doc', () => {
    expect(decide(mine(older), ME, remote(newer))).toEqual({
      action: 'pull',
      doc: newer,
    });
  });

  it('pushes a newer local doc', () => {
    expect(decide(mine(newer), ME, remote(older))).toEqual({ action: 'push' });
  });

  it('keeps the remote doc on a tie', () => {
    const local = at(newer.updatedAt, ['local']);
    expect(decide(mine(local), ME, remote(newer))).toEqual({
      action: 'pull',
      doc: newer,
    });
  });

  it('pulls a doc with a profile over a newer local one without, which the server refuses', () => {
    const withProfile: UserDoc = {
      ...older,
      profile: { schemaVersion: 1, manual: {}, updatedAt: older.updatedAt },
    };
    expect(decide(mine(newer), ME, remote(withProfile))).toEqual({
      action: 'pull',
      doc: withProfile,
    });
  });

  it('pulls a doc with a profile over a newer local one whose profile has no version', () => {
    const withProfile: UserDoc = {
      ...older,
      profile: { schemaVersion: 1, manual: {}, updatedAt: older.updatedAt },
    };
    const local: UserDoc = { ...newer, profile: { manual: {} } };
    expect(decide(mine(local), ME, remote(withProfile))).toEqual({
      action: 'pull',
      doc: withProfile,
    });
  });

  it('pushes a newer local doc without a profile over one whose profile has no version', () => {
    const versionless: UserDoc = { ...older, profile: { manual: {} } };
    expect(decide(mine(newer), ME, remote(versionless))).toEqual({
      action: 'push',
    });
  });

  it('pulls even over a newer date once the local doc lost to the account and still waits', () => {
    expect(decide({ ...mine(newer), behind: true }, ME, remote(older))).toEqual(
      { action: 'pull', doc: older },
    );
  });

  it('never lets a doc not yet synced with this account overwrite its data', () => {
    expect(decide(anonymous(newer), ME, remote(older))).toEqual({
      action: 'pull',
      doc: older,
    });
  });

  it("never lets another account's doc overwrite this account's data", () => {
    expect(decide(others(newer), ME, remote(older))).toEqual({
      action: 'pull',
      doc: older,
    });
  });

  it("starts empty rather than upload another account's doc to an empty account", () => {
    expect(decide(others(newer), ME, serverHasNone)).toEqual({
      action: 'pull',
      doc: emptyUserDoc(),
    });
  });

  it("pushes this account's own doc when the server has none", () => {
    expect(decide(mine(older), ME, serverHasNone)).toEqual({
      action: 'push',
    });
  });

  it.each([
    [
      'a newer schema version missing a field',
      { schemaVersion: 2, profile: null, updatedAt: newer.updatedAt },
    ],
    ['corrupt data', { enabledTools: 'sample' }],
  ])('refuses to touch %s', (_, data) => {
    expect(decide(mine(older), ME, remote(data))).toEqual({
      action: 'unreadable',
    });
  });

  describe('a newer schema version', () => {
    const v2 = (doc: UserDoc): UserDoc => ({ ...doc, schemaVersion: 2 });

    it('pulls it like any doc', () => {
      expect(decide(mine(older), ME, remote(v2(newer)))).toEqual({
        action: 'pull',
        doc: v2(newer),
      });
    });

    it('holds instead of writing over it', () => {
      expect(decide(mine(newer), ME, remote(v2(older)))).toEqual({
        action: 'hold',
      });
    });

    it.each([
      ['the server has none', serverHasNone],
      ['the remote doc is older', remote(older)],
    ])('holds instead of uploading a local one when %s', (_, server) => {
      expect(decide(mine(v2(newer)), ME, server)).toEqual({ action: 'hold' });
    });
  });

  describe("a newer version's profile", () => {
    /** A newer profile without `manual`, which this version needs. */
    const unreadableProfile = {
      schemaVersion: 2,
      updatedAt: newer.updatedAt,
    };
    const readableProfile = { ...unreadableProfile, manual: {} };

    it.each([
      ['a newer doc', 2],
      ['a doc of this version', 1],
    ])(
      'refuses to take in %s whose newer profile it cannot read',
      (_, schemaVersion) => {
        const data = { ...newer, schemaVersion, profile: unreadableProfile };
        expect(decide(mine(older), ME, remote(data))).toEqual({
          action: 'unreadable',
        });
      },
    );

    it('holds instead of writing over it', () => {
      const data = { ...older, profile: readableProfile };
      expect(decide(mine(newer), ME, remote(data))).toEqual({
        action: 'hold',
      });
    });
  });
});
