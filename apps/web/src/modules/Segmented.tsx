import { createUniqueId, For, Show } from 'solid-js';
import { Icon, type IconName } from '../icons/Icon';
import { fieldLabel } from './fields';

/** A few choices side by side, one of them picked. */
export function Segmented<T extends string>(props: {
  icon?: IconName;
  label: string;
  values: readonly T[];
  labels: Readonly<Record<T, string>>;
  value: T;
  /** False when the choice wasn't saved. */
  onSelect: (value: T) => boolean;
}) {
  const name = createUniqueId();
  return (
    <fieldset class="space-y-1">
      <legend class={fieldLabel}>
        <Show when={props.icon}>
          {(icon) => <Icon name={icon()} class="size-4 text-neutral-500" />}
        </Show>
        {props.label}
      </legend>
      <div class="flex rounded-md border border-neutral-300 p-0.5 dark:border-neutral-700">
        <For each={props.values}>
          {(value) => (
            <label class="relative flex h-8 flex-1 cursor-pointer items-center justify-center rounded text-sm transition-colors duration-150 ease-ui has-checked:bg-fuchsia-700 has-checked:text-white has-disabled:cursor-default has-disabled:opacity-60 has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-fuchsia-500">
              <input
                type="radio"
                class="absolute inset-0 cursor-pointer appearance-none rounded focus-visible:outline-none disabled:cursor-default"
                name={name}
                value={value}
                checked={props.value === value}
                onChange={() => {
                  if (props.onSelect(value)) return;
                  // Refused: check the saved choice again.
                  for (const radio of document.getElementsByName(name))
                    if (radio instanceof HTMLInputElement)
                      radio.checked = radio.value === props.value;
                }}
              />
              {props.labels[value]}
            </label>
          )}
        </For>
      </div>
    </fieldset>
  );
}
