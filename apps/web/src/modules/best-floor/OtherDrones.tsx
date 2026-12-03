import type { FarmDroneSet } from '@aiom/engine';
import { For } from 'solid-js';
import { Delta } from './Delta';
import { Drones } from './Drones';
import { head, headRow, num, rows } from './table';

/** The next best sets of drones on the best floor. */
export function OtherDrones(props: { sets: readonly FarmDroneSet[] }) {
  return (
    <table aria-label="Other drones" class="w-full text-sm">
      <thead class={headRow}>
        <tr>
          <th scope="col" class={head}>
            Other drones
          </th>
          <th scope="col" class={`${num} font-medium`}>
            Delta
          </th>
        </tr>
      </thead>
      <tbody class={rows}>
        <For each={props.sets}>
          {(set) => (
            <tr>
              <td class="py-1.5">
                <Drones drones={set.drones} />
              </td>
              <td class={`${num} align-top`}>
                <Delta relative={set.relative} />
              </td>
            </tr>
          )}
        </For>
      </tbody>
    </table>
  );
}
