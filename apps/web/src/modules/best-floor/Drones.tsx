import { droneName, type FarmDrone } from '@aiom/engine';
import { For, Show } from 'solid-js';
import { droneArt } from '../../icons/farmArt';
import { Icon } from '../../icons/Icon';

function DroneIcon(props: { drone: FarmDrone }) {
  return (
    <Show when={droneArt(props.drone)}>
      {(name) => <Icon name={name()} class="size-5" />}
    </Show>
  );
}

/**
 * A set of drones: icons with short names, or only icons that say their names. The spaces between
 * keep the names apart in the text a screen reader announces.
 */
export function Drones(props: {
  drones: readonly FarmDrone[];
  iconsOnly?: boolean;
}) {
  return (
    <span
      class={[
        'flex flex-wrap gap-y-1',
        props.iconsOnly ? 'gap-x-1' : 'gap-x-3',
      ]}
    >
      <For each={props.drones} fallback="No drones ">
        {(drone) => (
          <>
            <Show
              when={props.iconsOnly}
              fallback={
                <span class="flex items-center gap-1">
                  <DroneIcon drone={drone} />
                  {droneName(drone).replace(' Drone', '')}
                </span>
              }
            >
              <span
                role="img"
                aria-label={droneName(drone)}
                title={droneName(drone)}
              >
                <DroneIcon drone={drone} />
              </span>
            </Show>{' '}
          </>
        )}
      </For>
    </span>
  );
}
