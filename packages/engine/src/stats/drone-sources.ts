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
 * Drone suits, from the export's snapshot of each: `equipped` lines count once and
 * `perUpgradeLevel` lines at the suit's level (`drones_suit_level_array`, by `jsonIndex`) while it
 * is equipped; `fuelled` lines count once and `perFuelGrade` lines at its fuel grade while it is
 * equipped and fueled. Drone and coal upgrades, Elixir buffs (timed, divided out of the export,
 * D50) and suit enhancements are not read.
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
      ...at(
        suit.perUpgradeLevel,
        counted(equipped, stats.drones_suit_level_array?.[suit.jsonIndex]),
      ),
      ...at(suit.fuelled, counted(fueled, 1)),
      ...at(suit.perFuelGrade, counted(fueled, number(`${name}_fuel_grade`))),
    ];
  });
}
