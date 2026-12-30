import {
  type ArrayView,
  arrayViews,
  type EditableArray,
  type EntryView,
} from '@aiom/engine';
import type { JSX } from '@solidjs/web';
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
  ifEditsAre,
  type ProfileEdit,
  readProfile,
  resetEdited,
  shownEdits,
  updateProfile,
} from '../../user/profile';
import { Icon, type IconName } from '../../icons/Icon';
import { UserContext } from '../../user/store';
import { ResetIcon } from './icons';
import { LevelError, LevelStepper } from './LevelStepper';
import { petArt } from './petArt';
import { Section } from './Section';
import { SkillTree } from './SkillTree';

/** Columns by the section's own width (`@container`): the page is capped, and two fit its names. */
const columns = 'gap-x-6 @2xl:columns-2';
const accent = 'text-fuchsia-600 drop-shadow-glow dark:text-fuchsia-400';
const muted = 'text-neutral-500 dark:text-neutral-400';

const artOf = (entry: EntryView): IconName | undefined =>
  entry.key === 'pet_array' ? petArt[entry.id] : undefined;

/**
 * One entry: its art if any, its name (wrapping) and, while edited, the export's level; then its
 * `LevelStepper`, under the name when the row is too narrow for both (`@container`), so names wrap
 * only between words. `error`: why its last change was refused.
 */
function EntryRow(props: {
  readonly entry: EntryView;
  readonly error: string | undefined;
  readonly apply: (edit: ProfileEdit) => void;
  readonly refuse: (message: string) => void;
}) {
  const errorId = createUniqueId();
  const edited = () => props.entry.editedFrom !== undefined;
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
        <LevelStepper
          entry={props.entry}
          error={props.error}
          errorId={errorId}
          apply={props.apply}
          refuse={props.refuse}
          class="self-end @2xs:self-auto"
        />
      </div>
      <LevelError id={errorId} message={props.error} />
    </li>
  );
}

/** Why the last change was refused, and the entry it was about (none: reset-all). */
interface Refusal {
  readonly index: number | undefined;
  readonly message: string;
}

/**
 * One menu: its groups as compact cards (the skill tree as a tree), and a reset of the edits it
 * shows.
 */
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
      <Show
        when={props.view.key !== 'skill_tree_nodes_array'}
        fallback={
          <SkillTree
            entries={props.view.groups.flatMap((group) => group.entries)}
            errorOf={errorOf}
            apply={apply}
            refuse={(index, message) => {
              setError({ index, message });
            }}
          />
        }
      >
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
      </Show>
    </Section>
  );
}

/** The export's editable menu `only` (skill tree or pets) with steppers; `fallback` without one. */
export function ArrayViews(props: {
  readonly only: EditableArray;
  readonly fallback?: JSX.Element;
}) {
  const user = useContext(UserContext);
  const views = createMemo(() => {
    const view = readProfile(user.doc.profile);
    return view.kind === 'loaded'
      ? arrayViews(view.loaded).filter(({ key }) => key === props.only)
      : [];
  });
  return (
    <For each={views()} keyed={(view) => view.key} fallback={props.fallback}>
      {(view) => <ArrayViewSection view={view()} />}
    </For>
  );
}
