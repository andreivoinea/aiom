import { createUniqueId, type ParentProps } from 'solid-js';

/** One labelled block of the user page. */
export function Section(props: ParentProps<{ title: string }>) {
  const id = createUniqueId();
  return (
    <section
      aria-labelledby={id}
      class="space-y-3 rounded-lg border border-neutral-200 bg-white p-4 dark:border-neutral-800 dark:bg-neutral-900"
    >
      <h2 id={id} class="text-lg font-semibold">
        {props.title}
      </h2>
      {props.children}
    </section>
  );
}
