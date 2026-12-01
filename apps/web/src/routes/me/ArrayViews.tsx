import { type ArrayView, arrayViews, type EntryView } from '@aiom/engine';
import {
  createMemo,
  createSignal,
  createUniqueId,
  For,
  Show,
  useContext,
} from 'solid-js';
import {
  editedEntries,
  editEntry,
  ifEditsAre,
  type ProfileEdit,
  readProfile,
  resetEdited,
  resetEntry,
  shownEdits,
  updateProfile,
} from '../../user/profile';
import { Icon, type IconName } from '../../icons/Icon';
import { UserContext } from '../../user/store';
import { MinusIcon, PlusIcon, ResetIcon } from './icons';
import { petArt } from './petArt';
import { Section } from './Section';

const iconButton =
  'grid size-7 shrink-0 place-items-center rounded-md text-neutral-600 transition-colors duration-150 ease-ui hover:bg-neutral-100 hover:text-neutral-900 active:scale-95 disabled:pointer-events-none disabled:opacity-30 motion-reduce:transition-none dark:text-neutral-400 dark:hover:bg-neutral-800 dark:hover:text-neutral-100';
/** Columns by the section's own width (`@container`): the page is capped, and two fit its names. */
const columns = 'gap-x-6 @2xl:columns-2';
const accent = 'text-fuchsia-600 drop-shadow-glow dark:text-fuchsia-400';
const muted = 'text-neutral-500 dark:text-neutral-400';

const artOf = (entry: EntryView): IconName | undefined =>
  entry.key === 'pet_array' ? petArt[entry.id] : undefined;

/**
 * One entry: its art if any, its name (wrapping) and, while edited, the export's level; then reset,
 * − level /cap + together, under the name when the row is too narrow for both (`@container`), so
 * names wrap only between words. `error`: why its last change was refused. A typed level is a draft
 * until Enter or blur: other entries' updates leave it, and it is refused if this entry or the
 * export changed.
 */
function EntryRow(props: {
  readonly entry: EntryView;
  readonly error: string | undefined;
  readonly apply: (edit: ProfileEdit) => void;
  readonly refuse: (message: string) => void;
}) {
  const user = useContext(UserContext);
  const errorId = createUniqueId();
  const [draft, setDraft] = createSignal<string>();
  /** What the draft started from (`shownEdits`): its save is refused once that changed. */
  let base: string | undefined;
  const edited = () => props.entry.editedFrom !== undefined;
  const from = () => String(props.entry.editedFrom);
  const set = (value: number) => {
    props.apply(editEntry(props.entry.key, props.entry.index, value));
  };
  return (
    <li class="@container break-inside-avoid py-1">
      <div class="flex flex-col gap-0.5 @2xs:flex-row @2xs:items-center @2xs:gap-2">
        <div class="flex min-w-0 flex-1 items-center gap-2">
          <Show when={artOf(props.entry)}>
            {(name) => <Icon name={name()} class="size-8" />}
          </Show>
          <div class="min-w-0 flex-1 text-sm break-words">
            <span class={edited() ? accent : ''}>{props.entry.name}</span>
            <Show when={edited()}>
              <span class={`block text-xs ${muted}`}>
                Export: {props.entry.editedFrom}
              </span>
            </Show>
          </div>
        </div>
        <div class="flex shrink-0 items-center gap-1 self-end @2xs:self-auto">
          <Show when={edited()} fallback={<span class="size-7" />}>
            <button
              type="button"
              class={iconButton}
              aria-label={`Reset ${props.entry.name} to ${from()}`}
              title={`Reset to ${from()}`}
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
            aria-invalid={props.error === undefined ? undefined : 'true'}
            aria-describedby={props.error === undefined ? undefined : errorId}
            value={draft() ?? String(props.entry.value)}
            onInput={(event) => {
              base ??= shownEdits(
                user.doc.profile,
                props.entry.key,
                props.entry.index,
              );
              setDraft(event.currentTarget.value);
            }}
            onChange={(event) => {
              const text = event.currentTarget.value.trim();
              const started = base;
              base = undefined;
              setDraft(undefined);
              if (/^\d+$/u.test(text)) {
                const { key, index } = props.entry;
                const edit = editEntry(key, index, Number(text));
                props.apply(
                  started === undefined
                    ? edit
                    : ifEditsAre(key, index, started, edit),
                );
              } else {
                const max = String(props.entry.max);
                props.refuse(`Enter a whole number from 0 to ${max}.`);
              }
              event.currentTarget.value = String(props.entry.value);
            }}
            // A draft taken back to its start gets no `change` (that comes before `blur`): drop it.
            onBlur={() => {
              base = undefined;
              setDraft(undefined);
            }}
            class={[
              'w-9 rounded-md border bg-white px-1 py-0.5 text-right text-sm tabular-nums dark:bg-neutral-950',
              edited()
                ? 'border-fuchsia-500'
                : 'border-neutral-300 dark:border-neutral-700',
            ]}
          />
          <span class={`w-7 text-sm tabular-nums ${muted}`}>
            /{props.entry.cap}
          </span>
          <button
            type="button"
            class={iconButton}
            aria-label={`Raise ${props.entry.name}`}
            disabled={props.entry.value >= props.entry.max}
            onClick={() => {
              set(props.entry.value + 1);
            }}
          >
            <PlusIcon />
          </button>
        </div>
      </div>
      <Show when={props.error}>
        {(message) => (
          <p
            id={errorId}
            role="alert"
            class="mt-0.5 text-xs text-red-700 dark:text-red-400"
          >
            {message()}
          </p>
        )}
      </Show>
    </li>
  );
}

/** Why the last change was refused, and the entry it was about (none: reset-all). */
interface Refusal {
  readonly index: number | undefined;
  readonly message: string;
}

/** One menu: its groups as compact cards, and a reset of the edits it shows. */
function ArrayViewSection(props: { readonly view: ArrayView }) {
  const user = useContext(UserContext);
  const [error, setError] = createSignal<Refusal>();
  /** Every change replaces the last refusal: it is about an earlier change. */
  const apply = (edit: ProfileEdit, index?: number) => {
    const message = updateProfile(user, edit);
    setError(message === undefined ? undefined : { index, message });
  };
  /** One unlabelled group: its entries take the columns instead of the cards. */
  const single = () => props.view.groups.length === 1;
  const edits = () => editedEntries(props.view).length;
  /**
   * What the reset-all press acts on (`shownEdits`), from when it began: a sync before the click
   * must not change its targets. A press that ends without a click (other button, scrolled,
   * dragged off, focus moved) is dropped. A click with no press of its own began when it came.
   */
  let pressed: string | undefined;
  const press = () => {
    pressed = shownEdits(user.doc.profile, props.view.key);
  };
  const cancel = () => {
    pressed = undefined;
  };
  const errorOf = (index?: number) => {
    const refusal = error();
    return refusal?.index === index ? refusal?.message : undefined;
  };
  return (
    <Section
      title={props.view.title}
      actions={
        <Show when={edits() > 0}>
          <button
            type="button"
            class={`flex items-center gap-1 rounded-md px-2 py-1 text-sm ${accent} hover:bg-neutral-100 dark:hover:bg-neutral-800`}
            aria-label={`Reset ${String(edits())} ${props.view.title} edit${edits() === 1 ? '' : 's'}`}
            onPointerDown={(event) => {
              if (event.button === 0) press();
            }}
            onPointerCancel={cancel}
            onPointerLeave={(event) => {
              if (event.buttons !== 0) cancel();
            }}
            onBlur={cancel}
            onKeyDown={(event) => {
              if (!event.repeat && (event.key === 'Enter' || event.key === ' '))
                press();
            }}
            onClick={() => {
              const shown =
                pressed ?? shownEdits(user.doc.profile, props.view.key);
              pressed = undefined;
              apply(
                ifEditsAre(
                  props.view.key,
                  undefined,
                  shown,
                  resetEdited(props.view),
                ),
              );
            }}
          >
            <ResetIcon />
            {edits()}
          </button>
        </Show>
      }
    >
      <Show when={errorOf()}>
        {(message) => (
          <p role="alert" class="text-sm text-red-700 dark:text-red-400">
            {message()}
          </p>
        )}
      </Show>
      <div class="@container">
        <div class={single() ? '' : columns}>
          <For each={props.view.groups} keyed={(group) => group.label}>
            {(group) => (
              <div
                role="group"
                aria-label={group().label || undefined}
                class="mb-3 min-w-0 break-inside-avoid rounded-md border border-neutral-200 px-3 py-2 motion-safe:animate-enter dark:border-neutral-800"
              >
                <Show when={group().label}>
                  <h3
                    class={`mb-1 text-xs font-medium tracking-wide uppercase ${muted}`}
                  >
                    {group().label}
                  </h3>
                </Show>
                <ul class={single() ? columns : ''}>
                  <For each={group().entries} keyed={(entry) => entry.index}>
                    {(entry) => (
                      <EntryRow
                        entry={entry()}
                        error={errorOf(entry().index)}
                        apply={(edit) => {
                          apply(edit, entry().index);
                        }}
                        refuse={(message) => {
                          setError({ index: entry().index, message });
                        }}
                      />
                    )}
                  </For>
                </ul>
              </div>
            )}
          </For>
        </div>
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
