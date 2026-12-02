import { Schema } from 'effect';
import { flush } from 'solid-js';
import { describe, expect, it } from 'vitest';
import { type KeyValueStore, STORAGE_KEY } from './storage';
import { createUserStore } from './store';
import { type SettingsSchema, toolSettings } from './toolSettings';
import type { UserDoc } from './userDoc';

const Settings = Schema.Struct({ star: Schema.Number });
const defaults = { star: 1 };

const legacy: UserDoc = {
  schemaVersion: 1,
  enabledTools: ['sample'],
  profile: { schemaVersion: 1, manual: { player_level: 120 } },
  updatedAt: '2026-11-01T10:00:00.000Z',
};

/** Browser storage holding `doc` as saved data. */
const storageWith = (doc: Readonly<Record<string, unknown>>): KeyValueStore => {
  const map = new Map([[STORAGE_KEY, JSON.stringify(doc)]]);
  return {
    getItem: (key) => map.get(key) ?? null,
    setItem: (key, value) => {
      map.set(key, value);
    },
  };
};

const storeOn = (storage: KeyValueStore) =>
  createUserStore(storage, () => new Date('2026-11-02T10:00:00.000Z'));

const storeWith = (entry: unknown) =>
  storeOn(
    storageWith({
      ...legacy,
      toolSettings: { sample: entry, other: { kept: true } },
    }),
  );

describe('toolSettings', () => {
  it('reads the stored entry', () => {
    const [value] = toolSettings(
      storeWith({ star: 3 }),
      'sample',
      Settings,
      defaults,
    );
    expect(value()).toEqual({ star: 3 });
  });

  it('falls back to the defaults without changing an entry that does not decode', () => {
    const user = storeWith({ star: 'three' });
    const [value] = toolSettings(user, 'sample', Settings, defaults);
    expect(value()).toEqual(defaults);
    expect(user.current().toolSettings).toEqual({
      sample: { star: 'three' },
      other: { kept: true },
    });
  });

  it('falls back to the defaults when the tool has no entry', () => {
    const [value] = toolSettings(storeWith(1), 'new-tool', Settings, defaults);
    expect(value()).toEqual(defaults);
  });

  it("saves a new value over a bad entry and keeps other tools' entries", () => {
    const user = storeWith({ star: 'three' });
    const [value, set] = toolSettings(user, 'sample', Settings, defaults);
    expect(set({ star: 5 })).toBe(true);
    flush();
    expect(value()).toEqual({ star: 5 });
    expect(user.current().toolSettings).toEqual({
      sample: { star: 5 },
      other: { kept: true },
    });
    expect(user.current().updatedAt).toBe('2026-11-02T10:00:00.000Z');
  });

  it('saves the encoded value and keeps the keys a newer app version added to the entry', () => {
    const user = storeWith({ star: '3', goal: 10 });
    const [value, set] = toolSettings(
      user,
      'sample',
      Schema.Struct({ star: Schema.NumberFromString }),
      defaults,
    );
    expect(value()).toEqual({ star: 3 });
    set({ star: 4 });
    expect(user.current().toolSettings).toEqual({
      sample: { star: '4', goal: 10 },
      other: { kept: true },
    });
  });

  it('keeps the keys a newer app version added to an entry that does not decode', () => {
    const user = storeWith({ star: 9, goal: 10 });
    const UpToEight = Schema.Struct({
      star: Schema.Number.check(Schema.isLessThanOrEqualTo(8)),
    });
    const [value, set] = toolSettings(user, 'sample', UpToEight, defaults);
    expect(value()).toEqual(defaults);
    set({ star: 2 });
    expect(user.current().toolSettings).toEqual({
      sample: { star: 2, goal: 10 },
      other: { kept: true },
    });
  });

  it('removes a key the schema knows when the value leaves it out', () => {
    const user = storeWith({ star: 3, note: 'old', goal: 10 });
    const WithNote = Schema.Struct({
      star: Schema.Number,
      note: Schema.optionalKey(Schema.String),
    });
    const [, set] = toolSettings(user, 'sample', WithNote, defaults);
    set({ star: 4 });
    expect(user.current().toolSettings).toEqual({
      sample: { star: 4, goal: 10 },
      other: { kept: true },
    });
  });

  it('saves nothing and returns false when a kept key of the stored entry would not survive a save', () => {
    const user = storeWith({ star: 3, ranges: [[1, 2]] });
    const before = user.current();
    const [, set] = toolSettings(user, 'sample', Settings, defaults);
    expect(set({ star: 4 })).toBe(false);
    expect(user.current()).toBe(before);
  });

  it('removes a key the value sets to undefined', () => {
    const user = storeWith({ star: 3, note: 'old', goal: 10 });
    const WithNote = Schema.Struct({
      star: Schema.Number,
      note: Schema.optional(Schema.String),
    });
    const [, set] = toolSettings(user, 'sample', WithNote, defaults);
    const cleared: typeof WithNote.Type = { star: 4, note: undefined };
    expect(set(cleared)).toBe(true);
    expect(user.current().toolSettings).toEqual({
      sample: { star: 4, goal: 10 },
      other: { kept: true },
    });
  });

  it('saves nothing and returns false when dropping an undefined field removes a required key', () => {
    const user = storeWith({ note: 'old' });
    const before = user.current();
    const Note = Schema.Struct({ note: Schema.UndefinedOr(Schema.String) });
    const [, set] = toolSettings(user, 'sample', Note, { note: undefined });
    expect(set({ note: undefined })).toBe(false);
    expect(user.current()).toBe(before);
  });

  it("saves nothing and returns false for a newer version's doc", () => {
    const newer = { ...legacy, schemaVersion: 2 };
    const user = storeOn(storageWith(newer));
    const [value, set] = toolSettings(user, 'sample', Settings, defaults);
    expect(set({ star: 5 })).toBe(false);
    expect(value()).toEqual(defaults);
    expect(user.current()).toEqual(newer);
  });

  it("saves nothing and returns false for a newer version's profile", () => {
    const newer = {
      ...legacy,
      profile: { schemaVersion: 2, manual: { player_level: 120 } },
    };
    const user = storeOn(storageWith(newer));
    const [value, set] = toolSettings(user, 'sample', Settings, defaults);
    expect(set({ star: 5 })).toBe(false);
    expect(value()).toEqual(defaults);
    expect(user.current()).toEqual(newer);
  });

  it("stores a copy that the caller's later changes do not reach", () => {
    const user = storeWith({});
    const Lanes = Schema.Struct({ lanes: Schema.Unknown });
    const [, set] = toolSettings(user, 'sample', Lanes, { lanes: [] });
    const lanes = [1];
    expect(set({ lanes })).toBe(true);
    lanes.push(2);
    expect(user.current().toolSettings).toEqual({
      sample: { lanes: [1] },
      other: { kept: true },
    });
  });

  describe('saves nothing and returns false for a value', () => {
    const rejects = <T, E>(schema: SettingsSchema<T, E>, input: T) => {
      const user = storeWith({ star: 3 });
      const before = user.current();
      const [, set] = toolSettings(user, 'sample', schema, input);
      expect(set(input)).toBe(false);
      expect(user.current()).toBe(before);
    };

    it('the schema rejects', () => {
      rejects(Schema.Struct({ star: Schema.Int }), { star: 1.5 });
    });

    it('a save would not keep', () => {
      rejects(Settings, { star: Infinity });
    });

    it('a save would not keep: negative zero', () => {
      rejects(Settings, { star: -0 });
    });

    it('a save would not keep, nested', () => {
      rejects(Schema.Struct({ stars: Schema.Array(Schema.Number) }), {
        stars: [1, NaN],
      });
    });

    it('Firestore refuses: an array in an array', () => {
      rejects(
        Schema.Struct({ ranges: Schema.Array(Schema.Array(Schema.Number)) }),
        {
          ranges: [[1, 2]],
        },
      );
    });

    const Opaque = Schema.Struct({ data: Schema.Unknown });

    const Counts = Schema.Struct({
      counts: Schema.Record(Schema.String, Schema.Number),
    });

    it('Firestore refuses: an empty field name', () => {
      rejects(Counts, { counts: { '': 1 } });
    });

    it('Firestore refuses: a reserved field name', () => {
      rejects(Counts, { counts: { __name__: 1 } });
    });

    it('a save would not keep: a sparse array slot', () => {
      rejects(Opaque, { data: new Array(1) });
    });

    it('a save would not keep: a cycle', () => {
      const cycle: Record<string, unknown> = {};
      cycle.self = cycle;
      rejects(Opaque, { data: cycle });
    });

    it('a save would not keep: a Map', () => {
      rejects(Opaque, { data: new Map([['star', 1]]) });
    });

    /** `levels` maps nested in each other. */
    const nested = (levels: number): unknown =>
      levels === 0 ? 1 : { next: nested(levels - 1) };

    it('Firestore refuses: maps nested over 20 deep from the doc root', () => {
      // toolSettings, the entry, then 19 maps: 21.
      rejects(Opaque, { data: nested(19) });
    });

    it('Firestore refuses: a field path over 1,500 bytes', () => {
      // `toolSettings.sample.counts.` (27 bytes) and a 1,474-byte name of 737 characters.
      rejects(Counts, { counts: { ['é'.repeat(737)]: 1 } });
    });

    it('the settings map would exceed its 64 KiB budget', () => {
      rejects(Opaque, { data: 'x'.repeat(64 * 1024) });
    });

    it('Firestore refuses: arrays count toward the nesting depth', () => {
      // toolSettings, the entry, the array, then 18 maps: 21.
      rejects(Opaque, { data: [nested(18)] });
    });

    it('index budget: a field name over 64 bytes', () => {
      rejects(Counts, { counts: { ['k'.repeat(65)]: 1 } });
    });

    it('index budget: a field path over 256 bytes', () => {
      // `toolSettings.sample.data` (24 bytes) and four 64-byte names: 284.
      const name = 'k'.repeat(64);
      rejects(Opaque, {
        data: { [name]: { [name]: { [name]: { [name]: 1 } } } },
      });
    });

    it('index budget: an array level adds 4 bytes to the field path', () => {
      // 24 + 3 × 65 = 219 bytes, the array 4, then `.` and a 36-byte name: 260.
      const name = 'k'.repeat(64);
      rejects(Opaque, {
        data: { [name]: { [name]: { [name]: [{ ['k'.repeat(36)]: 1 }] } } },
      });
    });

    it('index budget: over 500 nodes across the settings map', () => {
      // 1,000 array elements (over 500 nodes on their own) and the other tool's `kept`.
      rejects(Opaque, { data: new Array<number>(1000).fill(1) });
    });

    it('index budget: over 500 nodes across the settings map, maps included', () => {
      // 150 chains of 3 nested maps: 150 leaves but 600 nodes, as Firestore indexes each map.
      const chains = Object.fromEntries(
        Array.from({ length: 150 }, (_, index) => [
          `k${String(index)}`,
          nested(3),
        ]),
      );
      rejects(Opaque, { data: chains });
    });
  });

  describe('a tool id Firestore or the index budget refuses', () => {
    const Empty = Schema.Struct({});

    it.each([
      ['reserved', '__name__'],
      ['over 64 bytes', 'k'.repeat(65)],
    ])('saves nothing and returns false: %s', (_, id) => {
      const user = storeWith({ star: 3 });
      const before = user.current();
      const [, set] = toolSettings(user, id, Empty, {});
      expect(set({})).toBe(false);
      expect(user.current()).toBe(before);
    });
  });

  describe('the budgets cover the whole settings map', () => {
    const Opaque = Schema.Struct({ data: Schema.Unknown });
    const storeWithSettings = (settings: Readonly<Record<string, unknown>>) =>
      storeOn(storageWith({ ...legacy, toolSettings: settings }));

    it("refuses a save that only another tool's entry takes over 64 KiB", () => {
      const user = storeWithSettings({
        sample: { data: 1 },
        other: { data: 'x'.repeat(40 * 1024) },
      });
      const before = user.current();
      const [, set] = toolSettings(user, 'sample', Opaque, { data: 1 });
      expect(set({ data: 'x'.repeat(30 * 1024) })).toBe(false);
      expect(user.current()).toBe(before);
    });

    it('saves a value that shrinks a map already over 64 KiB, refuses one that grows it', () => {
      const user = storeWithSettings({
        sample: { data: 'x'.repeat(70 * 1024) },
      });
      const [value, set] = toolSettings(user, 'sample', Opaque, { data: 1 });
      expect(set({ data: 'x'.repeat(71 * 1024) })).toBe(false);
      const smaller = 'x'.repeat(69 * 1024);
      expect(set({ data: smaller })).toBe(true);
      expect(value()).toEqual({ data: smaller });
    });

    it('saves a value that shrinks a map already over 500 nodes, refuses one that grows it', () => {
      const user = storeWithSettings({
        sample: { data: new Array<number>(1002).fill(1) },
      });
      const [value, set] = toolSettings(user, 'sample', Opaque, { data: 1 });
      expect(set({ data: new Array<number>(1003).fill(1) })).toBe(false);
      const fewer = new Array<number>(1001).fill(1);
      expect(set({ data: fewer })).toBe(true);
      expect(value()).toEqual({ data: fewer });
    });
  });

  it('loads a doc whose settings map is malformed and replaces the map on the first save', () => {
    const storage = storageWith({ ...legacy, toolSettings: [{ star: 3 }] });
    const user = storeOn(storage);
    const [value, set] = toolSettings(user, 'sample', Settings, defaults);
    expect(user.current()).toEqual({ ...legacy, toolSettings: [{ star: 3 }] });
    expect(value()).toEqual(defaults);
    set({ star: 5 });
    expect(storeOn(storage).current()).toEqual({
      ...legacy,
      toolSettings: { sample: { star: 5 } },
      updatedAt: '2026-11-02T10:00:00.000Z',
    });
  });
});
