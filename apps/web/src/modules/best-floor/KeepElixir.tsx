import { Show } from 'solid-js';
import { droneArt } from '../../icons/farmArt';
import { Icon } from '../../icons/Icon';
import { fieldLabel } from '../fields';

/** A switch: the Elixir Drone always takes a slot. */
export function KeepElixir(props: {
  on: boolean;
  /** False when the choice wasn't saved. */
  onSwitch: (on: boolean) => boolean;
}) {
  return (
    <label
      class={`${fieldLabel} min-h-9 cursor-pointer has-disabled:cursor-default`}
    >
      <Show when={droneArt('elixir')}>
        {(name) => <Icon name={name()} class="size-5" />}
      </Show>
      Keep Elixir
      <input
        type="checkbox"
        role="switch"
        class="relative ml-auto h-6 w-10 shrink-0 cursor-pointer appearance-none rounded-full bg-neutral-500 transition-colors duration-150 ease-ui before:absolute before:top-1 before:left-1 before:size-4 before:rounded-full before:bg-white before:transition-[translate] before:duration-150 before:ease-ui checked:bg-fuchsia-700 checked:before:translate-x-4 focus-visible:rounded-full disabled:cursor-default disabled:opacity-60 motion-reduce:before:transition-none forced-colors:appearance-auto forced-colors:before:hidden dark:bg-neutral-600 dark:checked:bg-fuchsia-700"
        checked={props.on}
        onChange={(event) => {
          // Refused: show the saved choice again.
          if (!props.onSwitch(event.currentTarget.checked))
            event.currentTarget.checked = props.on;
        }}
      />
    </label>
  );
}
