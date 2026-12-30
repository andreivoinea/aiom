import { droneData, type DroneSuit, type StatEffect } from '@aiom/data';
import type { ExportStats } from '../profile/export';
import type { SourceLine } from './sources';

/**
 * The suit's name in the export's `is_drone_<name>_equipped(_and_fueled)` and `<name>_fuel_grade`:
 * its `sourceId` without ` Drone`, lower case (`Chain Drone`: `chain`).
 */
const exportName = (suit: DroneSuit) =>
  suit.sourceId.replace(/ Drone$/, '').toLowerCase();

/** `count` while `on` holds, 0 while it doesn't; undefined where the export lacks either. */
const counted = (on: boolean | undefined, count: number | undefined) =>
  on === undefined ? undefined : on ? count : 0;

/**
 * Suits whose place in `drones_suit_level_array` the wiki disputes: User:Painezor/Drones/data rev
 * 29667 (the data's `jsonIndex`) has Veinseeker at 4 and Elixir at 6, "Guides/Working With
 * ExportStats" rev 32685 has them swapped, and no export at hand tells (both slots alike in the
 * owner's and in example.json rev 26131). Their upgrade level is not read.
 */
const disputedSlots: ReadonlySet<string> = new Set(['veinseeker', 'elixir']);

/**
 * Fuel lines the export doesn't hold where the data puts them. Void: the bonus is in Void Portal
 * Multiplier, exported also while the drone is off (`voidPortalMulti`), and Stats/Drones lists
 * only a Coal Upgrade under Void Portal Base Multiplier. Minotaur: the bonus raises All Void
 * Portal Multi (example.json rev 26131: 1.1202625 = 1.0325 at grade 12 × 1.085), not the Void
 * Portal Multiplier its line names.
 */
const unreadFuel: Readonly<Record<string, readonly string[]>> = {
  void: ['Void Portal Base Multi'],
  minotaur: ['Void Portal Multiplier'],
};

/**
 * Drone suits, from the export's snapshot of each: `equipped` lines count once and
 * `perUpgradeLevel` lines at the suit's level (`drones_suit_level_array`, by `jsonIndex`) while it
 * is equipped; `fuelled` lines count once and `perFuelGrade` lines at its fuel grade while it is
 * equipped and fueled. Drone and coal upgrades, Elixir buffs (timed, divided out of the export,
 * D50), suit enhancements, the upgrade levels of `disputedSlots` and the `unreadFuel` lines are not
 * read.
 */
export function droneLines(stats: ExportStats): SourceLine[] {
  const exported = new Map<string, unknown>(Object.entries(stats));
  const flag = (key: string) => {
    const value = exported.get(key);
    return typeof value === 'boolean' ? value : undefined;
  };
  const number = (key: string) => {
    const value = exported.get(key);
    return typeof value === 'number' ? value : undefined;
  };
  return droneData.droneSuits.flatMap((suit) => {
    const name = exportName(suit);
    const equipped = flag(`is_drone_${name}_equipped`);
    const fueled = flag(`is_drone_${name}_equipped_and_fueled`);
    const unread = unreadFuel[suit.id] ?? [];
    const fuel = (effects: readonly StatEffect[]) =>
      effects.filter((effect) => !unread.includes(effect.stat));
    const suitLevel = disputedSlots.has(suit.id)
      ? undefined
      : stats.drones_suit_level_array?.[suit.jsonIndex];
    const at = (effects: readonly StatEffect[], level: number | undefined) =>
      effects.map((effect): SourceLine => ({
        scope: 'drones',
        menu: 'Drones',
        source: suit.id,
        names: [suit.sourceId, suit.name],
        effect,
        level,
      }));
    return [
      ...at(suit.equipped, counted(equipped, 1)),
      ...at(suit.perUpgradeLevel, counted(equipped, suitLevel)),
      ...at(fuel(suit.fuelled), counted(fueled, 1)),
      ...at(
        fuel(suit.perFuelGrade),
        counted(fueled, number(`${name}_fuel_grade`)),
      ),
    ];
  });
}
