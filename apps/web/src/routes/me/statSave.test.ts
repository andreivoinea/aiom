import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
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
  trackPress,
  watchRelease,
} from './statSave';

const id = 'player_level';
/** Pointer ids, as in pointer events. */
const mouse = 1;
const touch = 2;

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

  it('keeps a pointer press when focus leaves, and forgets it when no click follows', () => {
    const press = trackPress();
    // Mouse down on Clear at 100, then Shift+Tab; another device saves 150; released over Clear.
    press.start(100, mouse);
    press.abandon('key');
    expect(press.end(150)).toBe(100);
    // Released away from Clear, or cancelled.
    press.start(150, mouse);
    press.abandon(mouse);
    expect(press.end(200)).toBe(200);
    // A key press focus left.
    press.start(150, 'key');
    press.abandon('key');
    expect(press.end(200)).toBe(200);
  });

  it('keeps its first start until no key or pointer holds it', () => {
    const press = trackPress();
    // Mouse down on Clear at 100; another device saves 120; Space down, then Shift+Tab.
    press.start(100, mouse);
    press.start(120, 'key');
    press.abandon('key');
    // Another device saves 150; the mouse is released over Clear.
    expect(press.end(150)).toBe(100);
    // Released over Clear with no click (a touch elsewhere cancelled it), then pressed again.
    press.start(150, mouse);
    press.start(200, mouse);
    expect(press.end(250)).toBe(200);
  });
});

describe('watchRelease', () => {
  // Node has no DOM: a bare EventTarget stands in for the document.
  beforeEach(() => {
    vi.stubGlobal('document', new EventTarget());
  });
  afterEach(() => {
    vi.unstubAllGlobals();
  });
  const clear = new EventTarget();
  /** Pointer `pointerId`'s `type` event, over `clear` when `over` is set. */
  const pointer = (type: string, pointerId: number, over = false) =>
    Object.assign(new Event(type), {
      pointerId,
      composedPath: () => (over ? [clear] : []),
    });

  it('stops listening when Clear goes away', () => {
    const abandon = vi.fn();
    const mounted = new AbortController();
    watchRelease(clear, { ...trackPress(), abandon }, mounted.signal);
    document.dispatchEvent(pointer('pointercancel', mouse));
    expect(abandon).toHaveBeenCalledTimes(1);
    // A synced import removes Clear during a press; its release comes later.
    mounted.abort();
    document.dispatchEvent(pointer('pointerup', mouse));
    document.dispatchEvent(pointer('pointercancel', mouse));
    expect(abandon).toHaveBeenCalledTimes(1);
  });

  it("keeps a pointer's hold when another pointer is cancelled or released", () => {
    const press = trackPress();
    watchRelease(clear, press, new AbortController().signal);
    // Mouse down on Clear at 100. A touch scroll elsewhere is cancelled, a tap elsewhere released.
    press.start(100, mouse);
    document.dispatchEvent(pointer('pointercancel', touch));
    document.dispatchEvent(pointer('pointerup', touch));
    // Another device saves 150; the mouse is released over Clear.
    document.dispatchEvent(pointer('pointerup', mouse, true));
    expect(press.end(150)).toBe(100);
    // The mouse released off Clear, or cancelled: no click follows.
    press.start(150, mouse);
    document.dispatchEvent(pointer('pointerup', mouse));
    expect(press.end(200)).toBe(200);
    press.start(150, mouse);
    document.dispatchEvent(pointer('pointercancel', mouse));
    expect(press.end(200)).toBe(200);
  });
});
