import { Schema } from 'effect';
import { flush } from 'solid-js';
import { describe, expect, it } from 'vitest';
import { type KeyValueStore, STORAGE_KEY } from './storage';
import { createUserStore } from './store';
import { toolSettings } from './toolSettings';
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

  it('falls back to the defaults when the tool has no entry and its schema accepts undefined', () => {
    const [value] = toolSettings(
      storeWith(1),
      'new-tool',
      Schema.UndefinedOr(Schema.Number),
      1,
    );
    expect(value()).toBe(1);
  });

  it("saves a new value over a bad entry and keeps other tools' entries", () => {
    const user = storeWith({ star: 'three' });
    const [value, set] = toolSettings(user, 'sample', Settings, defaults);
    set({ star: 5 });
    flush();
    expect(value()).toEqual({ star: 5 });
    expect(user.current().toolSettings).toEqual({
      sample: { star: 5 },
      other: { kept: true },
    });
    expect(user.current().updatedAt).toBe('2026-11-02T10:00:00.000Z');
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
