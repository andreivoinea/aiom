import type { BestFloorResult } from '@aiom/engine';
import { Show } from 'solid-js';
import { Drones } from './Drones';

/** The best floor, its best drones and how many slots they leave free. */
export function BestFloor(props: { result: BestFloorResult }) {
  const drones = () => props.result.floors[0]?.drones ?? [];
  const free = () => props.result.droneCount - drones().length;
  return (
    <>
      <p class="text-2xl font-semibold tracking-tight tabular-nums">
        Floor {props.result.floors[0]?.floor}{' '}
      </p>
      <Show when={props.result.droneCount >= 1}>
        <div class="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm">
          <Drones drones={drones()} />
          <Show when={free() >= 1}>
            <span class="text-neutral-600 dark:text-neutral-400">
              {free()} {free() === 1 ? 'slot' : 'slots'} free
            </span>
          </Show>
        </div>
      </Show>
    </>
  );
}
