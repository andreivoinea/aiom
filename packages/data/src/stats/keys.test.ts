import { describe, expect, it } from 'vitest';
import { statDefinitions } from './definitions';
import { statKeyTable } from './key-table';
import { statKeyGroups, statKeys } from './keys';
import { manualStatTable } from './manual-stats';

const byKey = new Map(statKeys.map((k) => [k.key, k]));

describe('stat-key registry', () => {
  it('extends the PR #2 registry: every stat id is a key, its label a name of it', () => {
    for (const { id, label } of statDefinitions) {
      const key = byKey.get(id);
      const names = [
        key?.label,
        ...(key?.aliases ?? [])
          .filter((a) => a.scope === undefined)
          .map((a) => a.label),
      ];
      expect(names.map((n) => n?.toLowerCase())).toContain(label.toLowerCase());
    }
    for (const { key } of statKeys)
      expect(key).toMatch(/^[a-z0-9]+(_[a-z0-9]+)*$/);
  });

  it('names keys as User:Painezor/Stats does, keeping the PR #2 label as an alias (D34 (3))', () => {
    // Painezor rev 32012: Bomb Cherry 3x Chance; PR #2 (export example rev 26131): Cherry Bomb 3x
    // Chance.
    const cherry = byKey.get('bomb_cherry3x_chance');
    expect(cherry?.label).toBe('Bomb Cherry 3x Chance');
    expect(cherry?.format).toBe('chance');
    expect(cherry?.aliases).toContainEqual({ label: 'Cherry Bomb 3x Chance' });
  });

  it('lists a group key’s members as keys', () => {
    for (const [group, members] of Object.entries(statKeyGroups)) {
      expect([group, ...members].filter((key) => !byKey.has(key))).toEqual([]);
    }
    // Stats/Bombs rev 30608 lists the Rock Cake (Cassandra idol) under both stats.
    expect(statKeyGroups.bomb_super_ultra_crit_chance).toEqual([
      'bomb_super_crit_chance',
      'bomb_ultra_crit_chance',
    ]);
  });

  it('adds Archaeology Exp Gain apart from the Prestige stat Experience Gain (D30)', () => {
    expect(byKey.get('archaeology_exp_multi')?.label).toBe(
      'Archaeology Exp Gain',
    );
    expect(byKey.get('experience_multi')?.label).toBe('Experience Gain');
  });

  it('keys the Store manual stats from their definitions, outside the generated table', () => {
    const store = Object.keys(manualStatTable.Store);
    expect(store.filter((id) => id in statKeyTable)).toEqual([]);
    expect(byKey.get('founder_tier')).toEqual({
      key: 'founder_tier',
      label: 'Founder Tier',
      format: 'flat',
      aliases: [],
    });
  });
});
