import { describe, expect, it } from 'vitest';
import { fakeCloud } from '../../sync/fakeCloud';
import { startSync } from '../../sync/sync';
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
import { REPLACED_KEY, STORAGE_KEY } from '../../user/storage';
import { createUserStore, type UserStore } from '../../user/store';
import {
  emptyUserDoc,
  type UserDoc,
  withToolEnabled,
} from '../../user/userDoc';
import {
  answer,
  clearNote,
  type Conflict,
  createSeenStats,
  type DraftBase,
  isOnScreen,
  type NoteConflict,
  notesOf,
  PROMPT_PAUSE_MS,
  rowParts,
  rowValues,
  saveDraft,
  type SaveResult,
  saveShown,
  saveStat,
  settleConflict,
  type StatChange,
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
  updateProfile(user, importExport(check.parsed, check.saved));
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
 * Stat `stat`'s row on `user`'s page, wired as the component wires it: this tab's saves are seen
 * (`onUpdate`), what synced docs change is not, both also while unmounted, e.g. an import on the
 * user page while the row's menu page is closed (`onReplace`), and the row
 * reports its values and whether it is on screen whenever either changes. It mounts at 0, on
 * screen. Each step takes the time it happens at, in ms.
 */
const rowOn = (user: UserStore, stat = id) => {
  const seen = createSeenStats();
  user.onUpdate(seen.saved);
  user.onReplace(seen.synced);
  let mounted = true;
  let filteredOut = false;
  let categoryOpen = true;
  let tabVisible = true;
  let askedAgain: number | undefined;
  const shown = () => {
    const view = readProfile(user.current().profile);
    const effective = statsOf(view)?.[stat] ?? { source: 'missing' };
    const unused = unusedManual(view).get(stat) ?? [];
    return {
      inUse: manualValue(effective),
      notes: notesOf(stat, effective, unused),
      values: rowValues(effective, unused),
      parts: rowParts(effective, unused),
    };
  };
  let reported: string | undefined;
  /** The row renders the latest doc at `now`. */
  const render = (now: number) => {
    if (!mounted) return;
    const { parts } = shown();
    const onScreen = isOnScreen({
      shown: !filteredOut,
      open: categoryOpen,
      tabVisible,
    });
    const next = JSON.stringify([[...parts], onScreen]);
    if (next === reported) return;
    reported = next;
    seen.show(stat, parts, onScreen, now);
  };
  render(0);
  const isSeen = (now: number) => seen.seen(stat, shown().parts, now);
  const step = (now: number, result: SaveResult) => {
    render(now);
    return result;
  };
  /**
   * A typed draft of `change`, saved, as the field saves it: it began while `base` was in use;
   * without one, no input was tracked.
   */
  const typed = (now: number, change: StatChange, base?: DraftBase) =>
    step(now, saveDraft(user, stat, change, base, shown().inUse, isSeen(now)));
  return {
    user,
    /** Sync brings in another device's `next` doc. */
    synced: (now: number, next: UserDoc) => {
      user.replace(next, 'uid', false);
      render(now);
    },
    /** Clear or a pick, on the value shown. */
    act: (now: number, change: StatChange) =>
      step(now, saveShown(user, stat, change, shown().inUse, isSeen(now))),
    /** The Clear of the row's note `index`, on the values shown. */
    clearNote: (now: number, index = 0) => {
      const { notes, values: on } = shown();
      const note = notes[index];
      if (note === undefined) throw new Error(`no note ${String(index)}`);
      return step(now, clearNote(user, stat, note, on, isSeen(now)));
    },
    typed,
    /** A draft of `value` that began, long seen, while `base` was in use, saved. */
    draft: (now: number, value: number, base: number | undefined) =>
      typed(now, { kind: 'set', value }, { value: base, seen: true }),
    settle: (now: number, held: Conflict, choice: 'mine' | 'saved') =>
      step(now, settleConflict(user, stat, held, choice)),
    /** Use mine or Keep saved, clicked: it pauses after the prompt asks again. */
    answer: (now: number, held: Conflict, choice: 'mine' | 'saved') => {
      const result = answer(user, stat, held, choice, askedAgain, now);
      if (result === undefined) return result;
      askedAgain = result.kind === 'conflict' ? now : undefined;
      return step(now, result);
    },
    /** This tab imports an export that has the stat at `value`. */
    imported: (now: number, value: number) => {
      // On this store, importElsewhere's import is this tab's own `update`.
      importElsewhere(user, value);
      render(now);
    },
    /** This tab saves a change to its doc that this row doesn't show. */
    edited: (now: number, change: (doc: UserDoc) => UserDoc) => {
      user.update(change);
      render(now);
    },
    rendered: render,
    /** The filter hides the row (`true`) or shows it again. */
    filtered: (now: number, out: boolean) => {
      filteredOut = out;
      render(now);
    },
    /** The user closes the row's category (`false`) or opens it. */
    category: (now: number, open: boolean) => {
      categoryOpen = open;
      render(now);
    },
    /** The browser hides the tab (`false`) or shows it again. */
    tab: (now: number, visible: boolean) => {
      tabVisible = visible;
      render(now);
    },
    /** The user goes to another page: the row unmounts. */
    left: (now: number) => {
      seen.hide(stat, now);
      mounted = false;
      reported = undefined;
    },
    /** And comes back: the row mounts again. */
    back: (now: number) => {
      mounted = true;
      render(now);
    },
  };
};

/** Stat `stat`'s row in a tab that already has `doc`; see `rowOn`. */
const rowWith = (doc: UserDoc, stat = id) => {
  const user = createUserStore(undefined);
  user.replace(doc, 'uid', false);
  return rowOn(user, stat);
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

  // Round 2 on #65: a value is seen once on screen for 2 s in one stretch, or saved by this tab.
  it('asks after the filter shows the row again, until it has shown the value for 2 s (Sol 1)', () => {
    const row = rowWith(docWith({ [id]: 100 }));
    // 100 was on screen for 5 s. The filter hides the row, and sync brings in 150 meanwhile.
    row.filtered(5000, true);
    row.synced(6000, docWith({ [id]: 150 }));
    row.filtered(16_000, false);
    expect(row.act(16_500, clear)).toEqual(asked(150));
    expect(inUseOf(row.user, id)).toBe(150);
    expect(row.act(18_000, clear)).toEqual(done);
    expect(inUseOf(row.user, id)).toBeUndefined();
  });

  it('asks after the user leaves the page and comes back, until the row has shown the value for 2 s (Sol 1)', () => {
    const row = rowWith(docWith({ [id]: 100 }));
    // 150 comes in 0.5 s before the user goes to another page and back.
    row.synced(5000, docWith({ [id]: 150 }));
    row.left(5500);
    row.back(7000);
    expect(row.act(7500, clear)).toEqual(asked(150));
    // 170 comes in while the user is on another page.
    row.left(7600);
    row.synced(8000, docWith({ [id]: 170 }));
    row.back(20_000);
    expect(row.act(20_500, clear)).toEqual(asked(170));
    expect(row.act(22_000, clear)).toEqual(done);
  });

  it("doesn't ask before a note's Clear after this tab imported while the row's page was closed (Neon 1, #185)", () => {
    const row = rowWith(docWith({ [id]: 100 }));
    // 100 seen, then the user goes to the user page, imports, and comes back.
    row.rendered(2500);
    row.left(3000);
    row.imported(4000, 300);
    row.back(5000);
    expect(row.clearNote(5100)).toEqual(done);
    expect(statOf(row.user)).toEqual({ source: 'export', value: 300 });
  });

  it('counts the 2 s only while the tab is visible, from when it is shown again (Opus 1)', () => {
    const row = rowWith(docWith({ [id]: 100 }));
    // The tab is hidden, and 150 comes in meanwhile.
    row.tab(5000, false);
    row.synced(6000, docWith({ [id]: 150 }));
    row.tab(16_000, true);
    expect(row.act(17_000, clear)).toEqual(asked(150));
    // 1.5 s on screen, then hidden: shown again, the 2 s start over.
    row.tab(17_500, false);
    row.tab(20_000, true);
    expect(row.act(20_600, clear)).toEqual(asked(150));
    expect(row.act(22_000, clear)).toEqual(done);
  });

  // Round 3 on #65.
  it('asks after the user opens the category, until the row has shown the value for 2 s (Opus 1)', () => {
    // Every category starts closed. 150 comes in long before the user opens this one.
    const row = rowWith(docWith({ [id]: 100 }));
    row.category(0, false);
    row.synced(1000, docWith({ [id]: 150 }));
    row.category(5000, true);
    expect(row.act(5500, clear)).toEqual(asked(150));
    expect(inUseOf(row.user, id)).toBe(150);
    expect(row.act(7000, clear)).toEqual(done);
    expect(inUseOf(row.user, id)).toBeUndefined();
  });

  it("asks before a note's Clear on a synced value that this tab's import hides (Opus 2)", () => {
    const row = rowWith(docWith({ [id]: 100 }));
    row.synced(5000, docWith({ [id]: 150 }));
    row.imported(5200, 300);
    expect(row.clearNote(5300)).toMatchObject({
      kind: 'conflict',
      note: { saved: '150' },
    });
    expect(statOf(row.user)).toEqual({
      source: 'export',
      value: 300,
      shadowed: 150,
    });
    expect(row.clearNote(7000)).toEqual(done);
    expect(statOf(row.user)).toEqual({ source: 'export', value: 300 });
  });

  it("asks when sync pulls another device's value during this tab's own save (Sol 2, Opus 2)", () => {
    // B's 100 is not synced, so pulling A's newer 150 first backs it up: storage is full for that.
    const full = { on: false };
    const map = new Map<string, string>();
    const storage = {
      getItem: (key: string) => map.get(key) ?? null,
      setItem: (key: string, value: string) => {
        if (full.on && key === REPLACED_KEY)
          throw new DOMException('full', 'QuotaExceededError');
        map.set(key, value);
      },
    };
    const dated = (doc: UserDoc, updatedAt: string) => ({ ...doc, updatedAt });
    const mine = dated(docWith({ [id]: 100 }), '2026-11-02T10:00:00.000Z');
    storage.setItem(
      STORAGE_KEY,
      JSON.stringify({ owner: 'uid-1', synced: false, doc: mine }),
    );
    const user = createUserStore(
      storage,
      () => new Date('2026-11-05T10:00:00.000Z'),
    );
    const cloud = fakeCloud(
      dated(docWith({ [id]: 150 }), '2026-11-03T10:00:00.000Z'),
    );
    full.on = true;
    startSync(cloud.adapter, 'uid-1', user, {
      onStatus: () => undefined,
      debounceMs: 500,
    });
    cloud.serverSends();
    // Signed in first, then the user page opens: sync hears this tab's saves first.
    const row = rowOn(user);
    expect(inUseOf(user, id)).toBe(100);
    // Storage frees up, and B enables a tool: inside that save, sync pulls A's 150.
    full.on = false;
    row.edited(10_000, (doc) => withToolEnabled(doc, 'sample', true));
    expect(inUseOf(user, id)).toBe(150);
    expect(row.act(10_100, clear)).toEqual(asked(150));
    expect(inUseOf(user, id)).toBe(150);
  });

  it('asks when sync brought in a value just before a save of this tab elsewhere, both unrendered (Sol 2)', () => {
    const row = rowWith(docWith({ [id]: 100 }));
    row.user.replace(docWith({ [id]: 150 }), 'uid', false);
    updateProfile(row.user, setManual(yesNo, true));
    row.rendered(5000);
    expect(row.act(5100, clear)).toEqual(asked(150));
  });

  it('an own save marks seen at once the values it saved, and only those (Sol 3)', () => {
    const row = rowWith(docWith({ [id]: 100 }, { [id]: '[7]' }));
    // A's 150 comes in; B's draft of 120 began at 100 and asks. Use mine saves it: Clear acts.
    row.synced(5000, docWith({ [id]: 150 }, { [id]: '[7]' }));
    const held = row.draft(5200, 120, 100);
    expect(held).toEqual(asked(150, { kind: 'set', value: 120 }));
    expect(row.settle(5300, conflictOf(held), 'mine')).toEqual(done);
    expect(row.act(5400, clear)).toEqual(done);
    expect(inUseOf(row.user, id)).toBeUndefined();
    // A new unused text comes in, then B imports an export that has the stat: that changes the
    // row, but the text is still unseen.
    row.synced(6000, docWith({}, { [id]: '[8]' }));
    row.imported(6200, 300);
    expect(row.clearNote(6300)).toMatchObject({
      kind: 'conflict',
      note: { saved: '[8]' },
    });
    expect(row.user.current().profile).toMatchObject({
      quarantinedManual: { [id]: '[8]' },
    });
  });

  it('a prompt that asked again ignores Use mine and Keep saved for 500 ms (Opus 3)', () => {
    const row = rowWith(docWith({ [id]: 100 }));
    row.synced(1000, docWith({ [id]: 150 }));
    const held = row.act(1500, clear);
    row.synced(1600, docWith({ [id]: 170 }));
    // A double-click on Use mine: the first click asks again with 170, the second does nothing.
    const again = row.answer(4000, conflictOf(held), 'mine');
    expect(again).toEqual(asked(170));
    const reasked = conflictOf(again ?? done);
    expect(row.answer(4100, reasked, 'mine')).toBeUndefined();
    expect(
      row.answer(4000 + PROMPT_PAUSE_MS - 1, reasked, 'saved'),
    ).toBeUndefined();
    expect(inUseOf(row.user, id)).toBe(170);
    expect(row.answer(4000 + PROMPT_PAUSE_MS, reasked, 'mine')).toEqual(done);
    expect(inUseOf(row.user, id)).toBeUndefined();

    // The same for a note's prompt.
    const noted = rowWith(docWith({ [id]: 100 }, { [id]: '[7]' }));
    noted.synced(1000, docWith({ [id]: 100 }, { [id]: '[8]' }));
    const note = noted.clearNote(1500);
    noted.synced(1600, docWith({ [id]: 100 }, { [id]: '[9]' }));
    const noteAgain = noted.answer(4000, conflictOf(note), 'mine');
    expect(noteAgain).toMatchObject({ note: { saved: '[9]' } });
    expect(
      noted.answer(4100, conflictOf(noteAgain ?? done), 'mine'),
    ).toBeUndefined();
    expect(noted.user.current()).toEqual(
      docWith({ [id]: 100 }, { [id]: '[9]' }),
    );
  });

  // Sol's post-merge review of #65.
  it('asks after the user comes back to a value sync changed and changed back meanwhile (Sol 1)', () => {
    const row = rowWith(docWith({ [id]: 100 }));
    // 100 was on screen for 5 s. On another page, A's 150 comes in, then A's 100.
    row.left(5000);
    row.synced(6000, docWith({ [id]: 150 }));
    row.synced(7000, docWith({ [id]: 100 }));
    row.back(20_000);
    expect(row.act(20_100, clear)).toEqual(asked(100));
    expect(inUseOf(row.user, id)).toBe(100);
    expect(row.act(22_000, clear)).toEqual(done);
    expect(inUseOf(row.user, id)).toBeUndefined();
  });

  it("asks before a note's Clear on a synced legacy value that this tab's save only rewords (Sol 2)", () => {
    // Player Level was unset on screen for 5 s. A legacy [7] comes in, shown as quarantined text.
    const row = rowWith(docWith({}));
    row.synced(5000, docWith({ [id]: [7] }));
    // B saves Obelisk Level: that also saves [7] as quarantined text and rewords why it is unused.
    updateProfile(row.user, setManual('obelisk_level', 50));
    row.rendered(5500);
    expect(row.clearNote(5600)).toMatchObject({
      kind: 'conflict',
      note: { saved: '[7]' },
    });
    expect(row.user.current().profile).toMatchObject({
      quarantinedManual: { [id]: '[7]' },
    });
    expect(row.clearNote(7000)).toEqual(done);
    expect(unusedManual(readProfile(row.user.current().profile)).size).toBe(0);
  });

  // Muse's post-merge review of #65.
  it('a typed draft asks less than 2 s after sync changed the value, also when it began after that (Muse 1)', () => {
    // 100 was on screen for 5 s in B's focused field. A's 150 comes in and shows there; B's first
    // keystroke takes 150 as the draft's base, then B empties the field and tabs away.
    const row = rowWith(docWith({ [id]: 100 }));
    row.synced(5000, docWith({ [id]: 150 }));
    expect(row.typed(5500, clear, { value: 150, seen: false })).toEqual(
      asked(150),
    );
    expect(inUseOf(row.user, id)).toBe(150);
    // A commit with no input tracked asks too.
    const set: StatChange = { kind: 'set', value: 120 };
    expect(row.typed(5600, set)).toEqual(asked(150, set));
    expect(inUseOf(row.user, id)).toBe(150);
    // A draft that began before 150 had been on screen for 2 s still asks when its commit comes
    // later: typing can outlast the 2 s (Opus, #90 round 1).
    expect(row.typed(7000, clear, { value: 150, seen: false })).toEqual(
      asked(150),
    );
    expect(inUseOf(row.user, id)).toBe(150);
    // One that began after 150 had been on screen for 2 s is saved.
    expect(row.typed(7000, clear, { value: 150, seen: true })).toEqual(done);
    expect(inUseOf(row.user, id)).toBeUndefined();
  });
});
