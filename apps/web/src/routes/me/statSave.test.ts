import { describe, expect, it } from 'vitest';
import {
  manualValue,
  readProfile,
  setManual,
  statsOf,
  updateProfile,
} from '../../user/profile';
import { emptyUserDoc, type UserDoc } from '../../user/userDoc';
import {
  type Conflict,
  type SaveResult,
  saveStat,
  settleConflict,
  type StatChange,
  trackPress,
} from './statSave';

const id = 'player_level';

/** A store whose doc has `value` as the player level. */
const fakeUser = (value: number) => {
  let doc: UserDoc = {
    ...emptyUserDoc(),
    profile: {
      schemaVersion: 1,
      manual: { [id]: value },
      updatedAt: '2026-11-01T10:00:00.000Z',
    },
  };
  return {
    update: (change: (current: UserDoc) => UserDoc) => {
      doc = change(doc);
    },
    current: () => doc,
  };
};
type FakeUser = ReturnType<typeof fakeUser>;

const inUse = (user: FakeUser) =>
  manualValue(statsOf(readProfile(user.current().profile))?.[id]);
/** Another device saves `value`, and sync brings it in. */
const saveElsewhere = (user: FakeUser, value: number) => {
  updateProfile(user, setManual(id, value));
};
const conflictOf = (result: SaveResult): Conflict => {
  if (result.kind !== 'conflict')
    throw new Error(`no conflict: ${result.kind}`);
  return result;
};

describe('settleConflict', () => {
  const mine: StatChange = { kind: 'set', value: 120 };

  it('acts on the value the prompt showed, and asks again when a newer one came in', () => {
    const user = fakeUser(100);
    // This device's draft started from 100; another device saved 150.
    saveElsewhere(user, 150);
    const opened = conflictOf(saveStat(user, id, mine, 100));
    expect(opened).toEqual({ kind: 'conflict', mine, saved: 150 });
    // The other device saves 200 while the prompt is open.
    saveElsewhere(user, 200);
    const again: Conflict = { kind: 'conflict', mine, saved: 200 };
    expect(settleConflict(user, id, opened, 'mine')).toEqual(again);
    expect(inUse(user)).toBe(200);
    expect(settleConflict(user, id, opened, 'saved')).toEqual(again);
    expect(inUse(user)).toBe(200);
    // On the prompt opened again, each button acts.
    expect(settleConflict(user, id, again, 'saved')).toEqual({ kind: 'done' });
    expect(settleConflict(user, id, again, 'mine')).toEqual({ kind: 'done' });
    expect(inUse(user)).toBe(120);
  });
});

describe('trackPress', () => {
  it('checks a press against its start, and forgets one that focus left', () => {
    const press = trackPress();
    // Held while another device saved 150.
    press.start(100);
    expect(press.end(150)).toBe(100);
    // Dragged off, a picker dismissed, or Tab: no click or change follows.
    press.start(150);
    press.abandon();
    // A later click with no press of its own (e.g. from assistive technology), after 200 came in.
    expect(press.end(200)).toBe(200);
  });
});
