import type { FarmFloor, FarmOre } from '@aiom/engine';
import { For, Show } from 'solid-js';
import { oreArt } from '../../icons/farmArt';
import { Icon } from '../../icons/Icon';
import { formatEffectLine } from '../format';
import { Delta } from './Delta';
import { Drones } from './Drones';
import { head, headRow, num, rows } from './table';

/** Floors listed, best first. */
const SHOWN = 10;

const critLabel = { super: 'Super', ultra: 'Ultra', omega: 'Omega' } as const;

/** An ore's modifier as the game writes it: `Ultra crit+ only`, `Golden floor = 50%`. */
const modifierText = ({ modifier }: FarmOre) =>
  modifier === undefined
    ? undefined
    : modifier.kind === 'crit_only'
      ? `${critLabel[modifier.crit]} crit+ only`
      : formatEffectLine(modifier.effect);

function FloorRow(props: { floor: FarmFloor; drones: boolean }) {
  return (
    <tr>
      <th
        scope="row"
        class="py-1.5 pr-3 text-left align-top font-semibold tabular-nums"
      >
        {props.floor.floor}
      </th>
      <td class="py-1.5 align-top">
        <For each={props.floor.ores}>
          {(ore) => (
            <div class="flex gap-1.5">
              <Show when={oreArt(ore.id)}>
                {(name) => <Icon name={name()} class="size-5" />}
              </Show>
              <div class="min-w-0">
                {ore.name} <span class="tabular-nums">{ore.share}%</span>
                <Show when={modifierText(ore)}>
                  {(text) => (
                    <span class="block text-xs text-neutral-600 dark:text-neutral-400">
                      {text()}
                    </span>
                  )}
                </Show>
              </div>
            </div>
          )}
        </For>
      </td>
      <Show when={props.drones}>
        <td class="py-1.5 pl-2 align-top">
          <Drones drones={props.floor.drones} iconsOnly />
        </td>
      </Show>
      <td class={`${num} align-top`}>
        <Delta relative={props.floor.relative} />
      </td>
    </tr>
  );
}

/** The best floors, each with its ores and its best drones. */
export function FloorsTable(props: { floors: readonly FarmFloor[] }) {
  /** Worth a column: some floor has a drone. */
  const drones = () => props.floors.some((floor) => floor.drones.length > 0);
  return (
    <table aria-label="Floors" class="w-full text-sm">
      <thead class={headRow}>
        <tr>
          <th scope="col" class={`${head} pr-3`}>
            Floor
          </th>
          <th scope="col" class={head}>
            Ores
          </th>
          <Show when={drones()}>
            <th scope="col" class={`${head} pl-2`}>
              Drones
            </th>
          </Show>
          <th scope="col" class={`${num} font-medium`}>
            Delta
          </th>
        </tr>
      </thead>
      <tbody class={rows}>
        <For each={props.floors.slice(0, SHOWN)}>
          {(floor) => <FloorRow floor={floor} drones={drones()} />}
        </For>
      </tbody>
    </table>
  );
}
