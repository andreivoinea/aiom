import { type ParentProps, Show } from 'solid-js';
import { Icon, type IconName } from '../icons/Icon';

export const muted = 'text-sm text-neutral-600 dark:text-neutral-400';
export const alert = 'text-sm text-red-700 dark:text-red-400';
export const field =
  'h-9 w-full min-w-0 rounded-md border border-neutral-300 bg-white px-2 text-sm tabular-nums aria-invalid:border-red-600 disabled:opacity-60 dark:border-neutral-700 dark:bg-neutral-950 dark:aria-invalid:border-red-400';
export const fieldLabel =
  'flex items-center gap-1.5 text-sm font-medium text-neutral-700 dark:text-neutral-300';

export const UserPageLink = (props: ParentProps) => (
  <a href="/me" class="text-link">
    {props.children}
  </a>
);

/** A labelled input, its label above it. */
export function Field(props: ParentProps<{ icon?: IconName; label: string }>) {
  return (
    <label class="block space-y-1">
      <span class={fieldLabel}>
        <Show when={props.icon}>
          {(name) => <Icon name={name()} class="size-4 text-neutral-500" />}
        </Show>
        {props.label}
      </span>
      {props.children}
    </label>
  );
}
