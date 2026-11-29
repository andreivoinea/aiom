import { describe, expect, it } from 'vitest';
import {
  checkImport,
  importExport,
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
  trackSeen,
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

const statOf = (user: FakeUser) =>
  statsOf(readProfile(user.current().profile))?.[id];
const inUse = (user: FakeUser) => manualValue(statOf(user));
/** Another device saves `value`, and sync brings it in. */
const saveElsewhere = (user: FakeUser, value: number) => {
  updateProfile(user, setManual(id, value));
};
/** Another device imports an export that has the stat at `value`. */
const importElsewhere = (user: FakeUser, value: number) => {
  const text = JSON.stringify({
    version: 'v2.2.20',
    time: 46000,
    stats: { [id]: value },
  });
  const check = checkImport(text, readProfile(user.current().profile));
  if (check.kind !== 'ready') throw new Error(check.message);
  updateProfile(user, importExport(check.parsed, check.savedText));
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

  it("closes on Keep saved when the value saved since is the user's own", () => {
    const user = fakeUser(100);
    saveElsewhere(user, 150);
    const opened = conflictOf(saveStat(user, id, mine, 100));
    // The other device saves 120 too: Use mine would change nothing.
    saveElsewhere(user, 120);
    expect(settleConflict(user, id, opened, 'saved')).toEqual({ kind: 'done' });
    expect(inUse(user)).toBe(120);
  });

  it('counts a saved manual value the export hides', () => {
    const user = fakeUser(100);
    const clear: StatChange = { kind: 'clear' };
    // This device's Clear started from 100; another device saved 150.
    saveElsewhere(user, 150);
    const opened = conflictOf(saveStat(user, id, clear, 100));
    // The other device saves 200, then imports an export that has the stat: 200 is kept, unused.
    saveElsewhere(user, 200);
    importElsewhere(user, 300);
    const again: Conflict = { kind: 'conflict', mine: clear, saved: 200 };
    expect(settleConflict(user, id, opened, 'saved')).toEqual(again);
    expect(settleConflict(user, id, opened, 'mine')).toEqual(again);
    // A prompt that showed no saved value does not clear it either.
    const unset: Conflict = { ...opened, saved: undefined };
    expect(settleConflict(user, id, unset, 'mine')).toEqual(again);
    expect(statOf(user)).toEqual({
      source: 'export',
      value: 300,
      shadowed: 200,
    });
  });
});

describe('trackSeen', () => {
  it('holds the value at the latest press, or one the user saved since', () => {
    const seen = trackSeen();
    // No press yet (assistive technology, or click()): the value in use.
    expect(seen.value(100)).toBe(100);
    seen.pointerDown(100);
    expect(seen.value(150)).toBe(100);
    seen.keyDown({ repeat: false }, 150);
    // A held key repeats: the user saw 150 at its first keydown.
    seen.keyDown({ repeat: true }, 200);
    expect(seen.value(200)).toBe(150);
    // A draft saved as Clear is pressed (focus leaves the field) is the user's own value.
    seen.saved(120);
    expect(seen.value(200)).toBe(120);
  });
});

/**
 * Clear, as the row wires it: pointerdown and Space or Enter keydown are presses, and nothing else
 * reaches `seen` (blur, pointerup, pointercancel, keyup, auxclick). Another device saves meanwhile.
 */
describe('Clear while another device saves (#53)', () => {
  const clearOf = (user: FakeUser) => {
    const seen = trackSeen();
    return {
      pointerDown: () => {
        seen.pointerDown(inUse(user));
      },
      keyDown: () => {
        seen.keyDown({ repeat: false }, inUse(user));
      },
      click: () => {
        const result = saveStat(
          user,
          id,
          { kind: 'clear' },
          seen.value(inUse(user)),
        );
        if (result.kind === 'done') seen.saved(undefined);
        return result;
      },
    };
  };
  const asked = (saved: number): Conflict => ({
    kind: 'conflict',
    mine: { kind: 'clear' },
    saved,
  });

  it('asks when a value came in after the press, whatever else ended meanwhile', () => {
    const user = fakeUser(100);
    const clear = clearOf(user);
    // Mouse down on Clear. Then Shift+Tab, a window blur, or another pointer released elsewhere
    // or cancelled (a touch scroll). Sol r1 2, Sol r2 1.
    clear.pointerDown();
    saveElsewhere(user, 150);
    // The mouse is released over Clear: it still clicks.
    expect(clear.click()).toEqual(asked(150));
    expect(inUse(user)).toBe(150);
  });

  it('asks when a value came in after a key press during a mouse press', () => {
    const user = fakeUser(100);
    const clear = clearOf(user);
    // Mouse down, 120 comes in, Space down, Shift+Tab, Space up on the field. Opus r2 1.
    clear.pointerDown();
    saveElsewhere(user, 120);
    clear.keyDown();
    saveElsewhere(user, 150);
    expect(clear.click()).toEqual(asked(150));
    expect(inUse(user)).toBe(150);
  });

  it('asks on both clicks of a key press and a mouse press made before a value came in', () => {
    const user = fakeUser(100);
    const clear = clearOf(user);
    // Mouse down, Space down, 150 comes in, Space up: the key click. Opus r3 1, #53 item 1.
    clear.pointerDown();
    clear.keyDown();
    saveElsewhere(user, 150);
    expect(clear.click()).toEqual(asked(150));
    // Focus moves to the field; the mouse is released over Clear.
    expect(clear.click()).toEqual(asked(150));
    expect(inUse(user)).toBe(150);
  });

  it('clears the value the row showed at Enter, pressed during a mouse press', () => {
    const user = fakeUser(100);
    const clear = clearOf(user);
    // Mouse down, 150 comes in, Enter: the key click. Opus r3 1 with Enter.
    clear.pointerDown();
    saveElsewhere(user, 150);
    clear.keyDown();
    expect(clear.click()).toEqual({ kind: 'done' });
    expect(inUse(user)).toBeUndefined();
  });

  it('asks when a value came in after a key press that followed a middle click', () => {
    const user = fakeUser(100);
    const clear = clearOf(user);
    // Middle button down and up on Clear: no click. Sol post-merge.
    clear.pointerDown();
    saveElsewhere(user, 150);
    // Space down while the row shows 150; the other device saves 100 again; Space up.
    clear.keyDown();
    saveElsewhere(user, 100);
    expect(clear.click()).toEqual(asked(100));
    expect(inUse(user)).toBe(100);
  });

  it('checks a new press against its own value after a press that ended unseen', () => {
    const user = fakeUser(100);
    const clear = clearOf(user);
    // Space held as the window loses focus, its keyup elsewhere (Opus r3 2, #53 item 2); or a
    // touch dragged off Clear, or a picker dismissed with Escape (#48 open question 3).
    clear.keyDown();
    saveElsewhere(user, 150);
    // A new press while the row shows 150 clears it, with no prompt.
    clear.pointerDown();
    expect(clear.click()).toEqual({ kind: 'done' });
    expect(inUse(user)).toBeUndefined();
  });
});
