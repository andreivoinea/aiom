import { describe, expect, it } from 'vitest';
import {
  checkImport,
  importExport,
  manualValue,
  readProfile,
  setManual,
  statsOf,
  unusedManual,
  updateProfile,
} from '../../user/profile';
import { createUserStore, type UserStore } from '../../user/store';
import { emptyUserDoc, type UserDoc } from '../../user/userDoc';
import {
  clearNote,
  type Conflict,
  type NoteConflict,
  notesOf,
  rowValues,
  type SaveResult,
  saveShown,
  saveStat,
  settleConflict,
  type StatChange,
  watchSync,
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
const noteConflictOf = (result: SaveResult): NoteConflict => {
  const held = conflictOf(result);
  if (!('note' in held)) throw new Error('no note conflict');
  return held;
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

const yesNo = 'auto_bomber_unlocked';
const clear: StatChange = { kind: 'clear' };
const done: SaveResult = { kind: 'done' };

/** A doc with these stored manual values (and quarantined texts), as a device saves it. */
const docWith = (
  manual: Record<string, unknown>,
  quarantinedManual?: Record<string, string>,
): UserDoc => ({
  ...emptyUserDoc(),
  profile: {
    schemaVersion: 1,
    manual,
    ...(quarantinedManual === undefined ? {} : { quarantinedManual }),
    updatedAt: '2026-11-01T10:00:00.000Z',
  },
});

/**
 * Stat `stat`'s row in a tab that already has `doc`, wired as the component wires it: a
 * `watchSync`, and an effect that times each change of the row's values (`rowValues`). Each step
 * takes the time it happens at, in ms.
 */
const rowWith = (doc: UserDoc, stat = id) => {
  const user = createUserStore(undefined);
  user.replace(doc, 'uid', false);
  const sync = watchSync(user);
  const shown = () => {
    const view = readProfile(user.current().profile);
    const effective = statsOf(view)?.[stat] ?? { source: 'missing' };
    const unused = unusedManual(view).get(stat) ?? [];
    return {
      inUse: manualValue(effective),
      notes: notesOf(stat, effective, unused),
      values: rowValues(effective, unused),
    };
  };
  let values = shown().values;
  /** The row renders the latest doc at `now`. */
  const render = (now: number) => {
    const next = shown().values;
    if (next === values) return;
    values = next;
    sync.changed(now);
  };
  const step = (now: number, result: SaveResult) => {
    render(now);
    return result;
  };
  return {
    user,
    /** Sync brings in another device's `next` doc. */
    synced: (now: number, next: UserDoc) => {
      user.replace(next, 'uid', false);
      render(now);
    },
    /** Clear or a pick, on the value shown. */
    act: (now: number, change: StatChange) =>
      step(now, saveShown(user, stat, change, shown().inUse, sync, now)),
    /** The Clear of the row's note `index`, on the values shown. */
    clearNote: (now: number, index = 0) => {
      const { notes, values: on } = shown();
      const note = notes[index];
      if (note === undefined) throw new Error(`no note ${String(index)}`);
      return step(now, clearNote(user, stat, note, on, sync, now));
    },
    /** A draft of `value` that began while `base` was in use, saved. */
    draft: (now: number, value: number, base: number | undefined) =>
      step(now, saveStat(user, stat, { kind: 'set', value }, base)),
    settle: (now: number, held: Conflict, choice: 'mine' | 'saved') =>
      step(now, settleConflict(user, stat, held, choice)),
    /** This tab imports an export that has the stat at `value`. */
    imported: (now: number, value: number) => {
      // On this store, importElsewhere's import is this tab's own `update`.
      importElsewhere(user, value);
      render(now);
    },
  };
};
const inUseOf = (user: UserStore, stat: string) =>
  manualValue(statsOf(readProfile(user.current().profile))?.[stat]);

const asked = (
  saved: number | boolean,
  mine: StatChange = clear,
): Conflict => ({ kind: 'conflict', mine, saved });

describe("Clear, a pick or a note's Clear after a sync (D46)", () => {
  it('Clear asks less than 2 s after sync changed the value, and acts after', () => {
    // No input is tracked: whether or not Clear saw a press of its own, only the time counts.
    const row = rowWith(docWith({ [id]: 100 }));
    row.synced(1000, docWith({ [id]: 150 }));
    expect(row.act(1500, clear)).toEqual(asked(150));
    expect(inUseOf(row.user, id)).toBe(150);
    // E.g. Clear was pressed at 100 and released 2.5 s after 150 came in: 150 was on screen.
    expect(row.act(3500, clear)).toEqual(done);
    expect(inUseOf(row.user, id)).toBeUndefined();
  });

  it('a pick asks less than 2 s after sync changed the value, and acts after', () => {
    const yes: StatChange = { kind: 'set', value: true };
    const row = rowWith(docWith({ [yesNo]: true }), yesNo);
    row.synced(1000, docWith({ [yesNo]: false }));
    expect(row.act(1500, yes)).toEqual(asked(false, yes));
    expect(inUseOf(row.user, yesNo)).toBe(false);
    expect(row.act(3500, yes)).toEqual(done);
    expect(inUseOf(row.user, yesNo)).toBe(true);
  });

  it("a note's Clear asks less than 2 s after sync changed the row, and acts after", () => {
    // A saved value the engine rejects (below 1) shows in a note.
    const row = rowWith(docWith({ [id]: 0 }));
    row.synced(1000, docWith({ [id]: -5 }));
    const held = row.clearNote(1500);
    expect(held).toMatchObject({ kind: 'conflict', note: { saved: '-5' } });
    expect(row.user.current()).toEqual(docWith({ [id]: -5 }));
    expect(row.clearNote(3500)).toEqual(done);
    expect(statOf(row.user)).toEqual({ source: 'missing' });
    expect(unusedManual(readProfile(row.user.current().profile)).size).toBe(0);
  });

  it("never asks after this tab's own saves", () => {
    // Each own save is followed by a Clear 10-100 ms later. Sol 5: B's draft of 120 began at 100
    // and is held back, as A's 150 came in meanwhile; B uses theirs.
    const row = rowWith(docWith({ [id]: 100 }));
    row.synced(0, docWith({ [id]: 150 }));
    const held = row.draft(5000, 120, 100);
    expect(held).toEqual({
      kind: 'conflict',
      mine: { kind: 'set', value: 120 },
      saved: 150,
    });
    expect(row.settle(5100, conflictOf(held), 'mine')).toEqual(done);
    expect(row.act(5200, clear)).toEqual(done);
    // A draft saved as Clear is pressed (focus leaves the field), then Clear's click.
    expect(row.draft(5300, 130, undefined)).toEqual(done);
    expect(row.act(5310, clear)).toEqual(done);
    // An import in this tab hides a manual value; its note's Clear.
    expect(row.draft(5400, 140, undefined)).toEqual(done);
    row.imported(5500, 300);
    expect(row.clearNote(5510)).toEqual(done);
    expect(statOf(row.user)).toEqual({ source: 'export', value: 300 });
  });

  // Each finding of round 1 on #65: an input sequence that cleared or picked without asking.
  it.each([
    {
      sequence:
        'Sol 1: Enter held on the field, Tab to Clear, a repeat clicks it',
      stat: id,
      from: 100,
      to: 150,
      change: clear,
      after: 300,
    },
    {
      sequence:
        'Sol 1: ArrowUp held before focus reaches the select, a repeat picks',
      stat: yesNo,
      from: true,
      to: false,
      change: { kind: 'set', value: true },
      after: 300,
    },
    {
      sequence:
        'Sol 2: left press while the middle button is held, so no pointerdown',
      stat: id,
      from: 100,
      to: 150,
      change: clear,
      after: 800,
    },
    {
      sequence:
        'Sol 3: mouse held on Clear at Yes, Shift+Tab and Tab back, released',
      stat: yesNo,
      from: true,
      to: false,
      change: clear,
      after: 1500,
    },
    {
      sequence:
        'Sol 4: Space held on Clear, middle button down on it, Space released',
      stat: id,
      from: 100,
      to: 150,
      change: clear,
      after: 1200,
    },
    {
      sequence: 'Opus 1: a tap beside Clear, its click retargeted to Clear',
      stat: id,
      from: 100,
      to: 150,
      change: clear,
      after: 200,
    },
  ] satisfies readonly {
    sequence: string;
    stat: string;
    from: number | boolean;
    to: number | boolean;
    change: StatChange;
    after: number;
  }[])(
    'asks when sync changed the value just before: $sequence',
    ({ stat, from, to, change, after }) => {
      const row = rowWith(docWith({ [stat]: from }), stat);
      row.synced(1000, docWith({ [stat]: to }));
      expect(row.act(1000 + after, change)).toEqual(asked(to, change));
      expect(inUseOf(row.user, stat)).toBe(to);
    },
  );

  it("settles a note's prompt against the value it shows", () => {
    // A quarantined text next to a valid manual value; another device saves a new text.
    const row = rowWith(docWith({ [id]: 100 }, { [id]: '[7]' }));
    row.synced(1000, docWith({ [id]: 100 }, { [id]: '[8]' }));
    const held = row.clearNote(1500);
    expect(held).toMatchObject({ note: { saved: '[8]' } });
    // It changes again while the prompt is open: each button asks again.
    row.synced(1600, docWith({ [id]: 100 }, { [id]: '[9]' }));
    const again = row.settle(4000, noteConflictOf(held), 'mine');
    expect(again).toMatchObject({ note: { saved: '[9]' } });
    expect(row.settle(4000, noteConflictOf(held), 'saved')).toEqual(again);
    expect(row.user.current()).toEqual(docWith({ [id]: 100 }, { [id]: '[9]' }));
    // On the prompt opened again, Keep saved keeps it, and Use mine clears that text only.
    expect(row.settle(4100, noteConflictOf(again), 'saved')).toEqual(done);
    expect(row.user.current()).toEqual(docWith({ [id]: 100 }, { [id]: '[9]' }));
    expect(row.settle(4100, noteConflictOf(again), 'mine')).toEqual(done);
    expect(statOf(row.user)).toEqual({ source: 'manual', value: 100 });
    expect(unusedManual(readProfile(row.user.current().profile)).size).toBe(0);
  });

  it('clears nothing when the value a note named is in use by the time Use mine is pressed', () => {
    const row = rowWith(docWith({ [id]: 0 }));
    row.synced(1000, docWith({ [id]: -5 }));
    const held = noteConflictOf(row.clearNote(1500));
    // Another device saves a valid 120: the note is gone, 120 is in use.
    row.synced(1600, docWith({ [id]: 120 }));
    expect(row.settle(4000, held, 'mine')).toEqual(done);
    expect(statOf(row.user)).toEqual({ source: 'manual', value: 120 });
  });
});
