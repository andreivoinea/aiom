import type { JSX } from '@solidjs/web';
import { createUniqueId, type ParentProps } from 'solid-js';

/** One labelled block of the user page; `actions` sit at the end of its heading row. */
export function Section(
  props: ParentProps<{ title: string; actions?: JSX.Element }>,
) {
  const id = createUniqueId();
  return (
    <section
      aria-labelledby={id}
      class="space-y-3 rounded-lg border border-neutral-200 bg-white p-4 dark:border-neutral-800 dark:bg-neutral-900"
    >
      <div class="flex items-center justify-between gap-2">
        <h2 id={id} class="text-lg font-semibold">
          {props.title}
        </h2>
        {props.actions}
      </div>
      {props.children}
    </section>
  );
}
