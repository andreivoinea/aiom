import { describe, expect, it } from 'vitest';
import {
  decodeUserDoc,
  emptyUserDoc,
  nextUpdatedAt,
  sameContent,
  type UserDoc,
  withToolEnabled,
  withToolMoved,
  withToolSettings,
} from './userDoc';

const doc: UserDoc = {
  schemaVersion: 1,
  enabledTools: ['sample'],
  profile: { schemaVersion: 1, manual: { player_level: 120 } },
  updatedAt: '2026-11-01T10:00:00.000Z',
};

const without = (key: keyof UserDoc) =>
  Object.fromEntries(Object.entries(doc).filter(([k]) => k !== key));

describe('decodeUserDoc', () => {
  it('reads a saved doc', () => {
    expect(decodeUserDoc(doc)).toEqual(doc);
  });

  it('keeps fields a newer app version added', () => {
    const newer = { ...doc, theme: 'dark', pinned: { tool: 'sample' } };
    expect(decodeUserDoc(newer)).toEqual(newer);
  });

  it('reads a newer schema version with the fields it knows, keeping the rest', () => {
    const newer = { ...doc, schemaVersion: 2, layout: 'grid' };
    expect(decodeUserDoc(newer)).toEqual(newer);
  });

  it('accepts a null profile', () => {
    expect(decodeUserDoc({ ...doc, profile: null })?.profile).toBeNull();
  });

  it.each([
    ['null', null],
    ['a string', 'doc'],
    ['an array', [doc]],
    [
      'a newer schema version missing a field',
      { ...without('enabledTools'), schemaVersion: 2 },
    ],
    ['schema version 0', { ...doc, schemaVersion: 0 }],
    ['a fractional schema version', { ...doc, schemaVersion: 1.5 }],
    ['a missing profile', without('profile')],
    ['an undefined profile', { ...doc, profile: undefined }],
    ['a non-string tool id', { ...doc, enabledTools: ['sample', 3] }],
    ['enabledTools as an object', { ...doc, enabledTools: { sample: true } }],
    ['a date without time', { ...doc, updatedAt: '2026-11-01' }],
    ['an impossible date', { ...doc, updatedAt: '2026-13-01T10:00:00.000Z' }],
    [
      'a day past the end of the month',
      { ...doc, updatedAt: '2026-02-30T10:00:00.000Z' },
    ],
    [
      '24:00, which Date.parse rolls over',
      { ...doc, updatedAt: '2026-11-01T24:00:00.000Z' },
    ],
    ['a missing updatedAt', without('updatedAt')],
  ])('rejects %s', (_, input) => {
    expect(decodeUserDoc(input)).toBeUndefined();
  });
});

describe('emptyUserDoc', () => {
  it('has no tools or profile and the oldest possible date', () => {
    expect(emptyUserDoc()).toEqual({
      schemaVersion: 1,
      enabledTools: [],
      profile: null,
      updatedAt: '1970-01-01T00:00:00.000Z',
    });
  });

  it('decodes', () => {
    expect(decodeUserDoc(emptyUserDoc())).toEqual(emptyUserDoc());
  });
});

describe('nextUpdatedAt', () => {
  it('uses the clock when it is ahead', () => {
    expect(
      nextUpdatedAt(doc.updatedAt, new Date('2026-11-02T08:30:00.000Z')),
    ).toBe('2026-11-02T08:30:00.000Z');
  });

  it('stays 1 ms after the previous date when the clock is behind', () => {
    expect(
      nextUpdatedAt(doc.updatedAt, new Date('2026-10-01T00:00:00.000Z')),
    ).toBe('2026-11-01T10:00:00.001Z');
  });

  it('stays 1 ms after the previous date when the clock equals it', () => {
    expect(nextUpdatedAt(doc.updatedAt, new Date(doc.updatedAt))).toBe(
      '2026-11-01T10:00:00.001Z',
    );
  });
});

describe('withToolEnabled', () => {
  it('enables a tool', () => {
    expect(withToolEnabled(doc, 'other', true).enabledTools).toEqual([
      'sample',
      'other',
    ]);
  });

  it('disables a tool and keeps the rest of the doc', () => {
    expect(withToolEnabled(doc, 'sample', false)).toEqual({
      ...doc,
      enabledTools: [],
    });
  });

  it('returns the same doc when the tool is already in that state', () => {
    expect(withToolEnabled(doc, 'sample', true)).toBe(doc);
    expect(withToolEnabled(doc, 'other', false)).toBe(doc);
  });

  it('keeps ids this version does not ship', () => {
    const withUnknown = { ...doc, enabledTools: ['future-tool', 'sample'] };
    expect(withToolEnabled(withUnknown, 'sample', false).enabledTools).toEqual([
      'future-tool',
    ]);
  });

  it('does not change the input', () => {
    withToolEnabled(doc, 'other', true);
    expect(doc.enabledTools).toEqual(['sample']);
  });
});

describe('withToolMoved', () => {
  const shipped = new Set(['a', 'b', 'c']);
  const shown = (id: string) => shipped.has(id);
  const ordered = (enabledTools: string[]): UserDoc => ({
    ...doc,
    enabledTools,
  });
  const moved = (tools: string[], id: string, delta: -1 | 1) =>
    withToolMoved(ordered(tools), id, delta, shown).enabledTools;

  it('moves a tool later and earlier, keeping the rest of the doc', () => {
    expect(withToolMoved(ordered(['a', 'b', 'c']), 'a', 1, shown)).toEqual(
      ordered(['b', 'a', 'c']),
    );
    expect(moved(['a', 'b', 'c'], 'c', -1)).toEqual(['a', 'c', 'b']);
  });

  it('returns the same doc at either end or for an id not shown', () => {
    const tools = ordered(['a', 'x', 'b', 'a']);
    expect(withToolMoved(tools, 'a', -1, shown)).toBe(tools);
    expect(withToolMoved(tools, 'b', 1, shown)).toBe(tools);
    expect(withToolMoved(tools, 'x', 1, shown)).toBe(tools);
    expect(withToolMoved(tools, 'c', -1, shown)).toBe(tools);
  });

  it('steps over unknown ids and repeats, which keep their place', () => {
    // The dashboard shows a, b, c: unknown x and the second a are skipped.
    expect(moved(['a', 'x', 'b', 'a', 'c'], 'a', 1)).toEqual([
      'b',
      'x',
      'a',
      'a',
      'c',
    ]);
    expect(moved(['x', 'b', 'b', 'y', 'c'], 'c', -1)).toEqual([
      'x',
      'c',
      'b',
      'y',
      'b',
    ]);
  });

  it('does not change the input', () => {
    const tools = ordered(['a', 'b']);
    withToolMoved(tools, 'a', 1, shown);
    expect(tools.enabledTools).toEqual(['a', 'b']);
  });
});

describe('withToolSettings', () => {
  const settled: UserDoc = {
    ...doc,
    toolSettings: { sample: { star: 3, goal: 10 }, other: 'kept' },
  };

  it('adds the first entry', () => {
    expect(withToolSettings(doc, 'sample', { star: 3 })).toEqual({
      ...doc,
      toolSettings: { sample: { star: 3 } },
    });
  });

  it("replaces a tool's entry and keeps the other tools' entries", () => {
    expect(withToolSettings(settled, 'sample', { star: 4 })).toEqual({
      ...settled,
      toolSettings: { sample: { star: 4 }, other: 'kept' },
    });
  });

  it('returns the same doc when the entry has that content, in any key order', () => {
    expect(withToolSettings(settled, 'sample', { goal: 10, star: 3 })).toBe(
      settled,
    );
  });

  it('replaces a malformed settings map', () => {
    const malformed = { ...doc, toolSettings: [{ star: 3 }] };
    expect(withToolSettings(malformed, 'sample', 1)).toEqual({
      ...doc,
      toolSettings: { sample: 1 },
    });
  });

  it('keeps fields a newer app version added', () => {
    const newer = { ...doc, theme: 'dark' };
    expect(withToolSettings(newer, 'sample', 1)).toEqual({
      ...newer,
      toolSettings: { sample: 1 },
    });
  });

  it('does not change the input', () => {
    withToolSettings(settled, 'sample', { star: 4 });
    expect(settled.toolSettings).toEqual({
      sample: { star: 3, goal: 10 },
      other: 'kept',
    });
  });
});

describe('sameContent', () => {
  it('ignores updatedAt and key order, nested too', () => {
    const reordered: UserDoc = {
      updatedAt: '2026-11-09T10:00:00.000Z',
      profile: { manual: { player_level: 120 }, schemaVersion: 1 },
      enabledTools: ['sample'],
      schemaVersion: 1,
    };
    expect(sameContent(doc, reordered)).toBe(true);
  });

  it('sees a change deep in the profile, and in tool order', () => {
    const deeper = {
      ...doc,
      profile: { schemaVersion: 1, manual: { player_level: 121 } },
    };
    expect(sameContent(doc, deeper)).toBe(false);
    const tools = (enabledTools: string[]) => ({ ...doc, enabledTools });
    expect(sameContent(tools(['a', 'b']), tools(['b', 'a']))).toBe(false);
  });
});
