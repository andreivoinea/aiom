import { type ArrayView, arrayViews, type EntryView } from '@aiom/engine';
import { createMemo, createSignal, For, Show, useContext } from 'solid-js';
import {
  editEntry,
  type ProfileEdit,
  readProfile,
  resetEntries,
  resetEntry,
  updateProfile,
} from '../../user/profile';
import { UserContext } from '../../user/store';
import { EditedIcon, MinusIcon, PlusIcon, ResetIcon } from './icons';
import { Section } from './Section';

const iconButton =
  'grid size-7 place-items-center rounded-md text-neutral-600 transition-colors duration-150 ease-ui hover:bg-neutral-100 hover:text-neutral-900 active:scale-95 disabled:pointer-events-none disabled:opacity-30 motion-reduce:transition-none dark:text-neutral-400 dark:hover:bg-neutral-800 dark:hover:text-neutral-100';
const columns = 'gap-x-6 sm:columns-2 lg:columns-3 2xl:columns-4';
const accent = 'text-fuchsia-600 drop-shadow-glow dark:text-fuchsia-400';

/** One entry: name, then − level / cap +, and a reset while it is edited. */
function EntryRow(props: {
  readonly entry: EntryView;
  readonly apply: (edit: ProfileEdit) => void;
}) {
  const edited = () => props.entry.editedFrom !== undefined;
  const set = (value: number) => {
    props.apply(editEntry(props.entry.key, props.entry.index, value));
  };
  return (
    <li class="flex break-inside-avoid items-center gap-1 py-0.5">
      <span
        class={['min-w-0 flex-1 truncate text-sm', edited() && accent]}
        title={props.entry.name}
      >
        {props.entry.name}
      </span>
      <Show when={edited()}>
        <span
          class={accent}
          title={`Export: ${String(props.entry.editedFrom)}`}
        >
          <EditedIcon />
        </span>
        <button
          type="button"
          class={iconButton}
          aria-label={`Reset ${props.entry.name}`}
          title={`Reset to ${String(props.entry.editedFrom)}`}
          onClick={() => {
            props.apply(resetEntry(props.entry.key, props.entry.index));
          }}
        >
          <ResetIcon />
        </button>
      </Show>
      <button
        type="button"
        class={iconButton}
        aria-label={`Lower ${props.entry.name}`}
        disabled={props.entry.value <= 0}
        onClick={() => {
          set(props.entry.value - 1);
        }}
      >
        <MinusIcon />
      </button>
      <input
        type="text"
        inputmode="numeric"
        aria-label={props.entry.name}
        value={String(props.entry.value)}
        onChange={(event) => {
          const text = event.currentTarget.value.trim();
          const value = Number(text);
          if (text !== '' && Number.isInteger(value)) set(value);
          event.currentTarget.value = String(props.entry.value);
        }}
        class={[
          'w-9 rounded-md border bg-white px-1 py-0.5 text-right text-sm tabular-nums dark:bg-neutral-950',
          edited()
            ? 'border-fuchsia-500'
            : 'border-neutral-300 dark:border-neutral-700',
        ]}
      />
      <span class="w-7 text-sm text-neutral-500 tabular-nums dark:text-neutral-400">
        /{props.entry.cap}
      </span>
      <button
        type="button"
        class={iconButton}
        aria-label={`Raise ${props.entry.name}`}
        disabled={props.entry.value >= props.entry.cap}
        onClick={() => {
          set(props.entry.value + 1);
        }}
      >
        <PlusIcon />
      </button>
    </li>
  );
}

/** One menu: its groups as compact cards, and a reset of all its edits. */
function ArrayViewSection(props: { readonly view: ArrayView }) {
  const user = useContext(UserContext);
  const [error, setError] = createSignal<string>();
  const apply = (edit: ProfileEdit) => {
    setError(updateProfile(user, edit));
  };
  /** One unlabelled group: its entries take the columns instead of the cards. */
  const single = () => props.view.groups.length === 1;
  const edits = () =>
    props.view.groups
      .flatMap((group) => group.entries)
      .filter((entry) => entry.editedFrom !== undefined).length;
  return (
    <Section
      title={props.view.title}
      actions={
        <Show when={edits() > 0}>
          <button
            type="button"
            class={`flex items-center gap-1 rounded-md px-2 py-1 text-sm ${accent} hover:bg-neutral-100 dark:hover:bg-neutral-800`}
            aria-label={`Reset all ${props.view.title} edits`}
            onClick={() => {
              apply(resetEntries(props.view.key));
            }}
          >
            <ResetIcon />
            {edits()}
          </button>
        </Show>
      }
    >
      <Show when={error()}>
        {(message) => (
          <p role="alert" class="text-sm text-red-700 dark:text-red-400">
            {message()}
          </p>
        )}
      </Show>
      <div class={single() ? '' : columns}>
        <For each={props.view.groups} keyed={(group) => group.label}>
          {(group) => (
            <div
              role="group"
              aria-label={group().label || undefined}
              class="mb-3 min-w-0 break-inside-avoid rounded-md border border-neutral-200 px-3 py-2 motion-safe:animate-enter dark:border-neutral-800"
            >
              <Show when={group().label}>
                <h3 class="mb-1 text-xs font-medium tracking-wide text-neutral-500 uppercase dark:text-neutral-400">
                  {group().label}
                </h3>
              </Show>
              <ul class={single() ? columns : ''}>
                <For each={group().entries} keyed={(entry) => entry.index}>
                  {(entry) => <EntryRow entry={entry()} apply={apply} />}
                </For>
              </ul>
            </div>
          )}
        </For>
      </div>
    </Section>
  );
}

/** The export's editable menus (skill tree, pets) with steppers; nothing without an export. */
export function ArrayViews() {
  const user = useContext(UserContext);
  const views = createMemo(() => {
    const view = readProfile(user.doc.profile);
    return view.kind === 'loaded' ? arrayViews(view.loaded) : [];
  });
  return (
    <For each={views()} keyed={(view) => view.key}>
      {(view) => <ArrayViewSection view={view()} />}
    </For>
  );
}
