import { Schema } from 'effect';
import { flush } from 'solid-js';
import { describe, expect, it } from 'vitest';
import { STORAGE_KEY } from './storage';
import { createUserStore } from './store';
import { toolSettings } from './toolSettings';
import type { UserDoc } from './userDoc';

const Settings = Schema.Struct({ star: Schema.Number });
const defaults = { star: 1 };

const storeWith = (entry: unknown) => {
  const doc: UserDoc = {
    schemaVersion: 1,
    enabledTools: [],
    profile: null,
    updatedAt: '2026-11-01T10:00:00.000Z',
    toolSettings: { sample: entry, other: { kept: true } },
  };
  const map = new Map([[STORAGE_KEY, JSON.stringify(doc)]]);
  return createUserStore(
    {
      getItem: (key) => map.get(key) ?? null,
      setItem: (key, value) => {
        map.set(key, value);
      },
    },
    () => new Date('2026-11-02T10:00:00.000Z'),
  );
};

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
    expect(user.current().toolSettings?.sample).toEqual({ star: 'three' });
  });

  it('falls back to the defaults when the tool has no entry', () => {
    const [value] = toolSettings(storeWith(1), 'new-tool', Settings, defaults);
    expect(value()).toEqual(defaults);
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
});
