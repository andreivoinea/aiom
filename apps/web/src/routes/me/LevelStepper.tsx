import type { EntryView } from '@aiom/engine';
import { createSignal, Show, useContext } from 'solid-js';
import {
  editEntry,
  ifEditsAre,
  type ProfileEdit,
  resetEntry,
  shownEdits,
} from '../../user/profile';
import { UserContext } from '../../user/store';
import { MinusIcon, PlusIcon, ResetIcon } from './icons';

const iconButton =
  'grid size-7 shrink-0 place-items-center rounded-md text-neutral-600 transition-colors duration-150 ease-ui hover:bg-neutral-100 hover:text-neutral-900 active:scale-95 disabled:pointer-events-none disabled:opacity-30 motion-reduce:transition-none dark:text-neutral-400 dark:hover:bg-neutral-800 dark:hover:text-neutral-100';

/**
 * One entry's level controls: reset while edited, − level /cap +. `error`: why its last change was
 * refused, shown by the caller as `errorId`. A typed level is a draft until Enter or blur: other
 * entries' updates leave it, and it is refused if this entry or the export changed.
 */
export function LevelStepper(props: {
  readonly entry: EntryView;
  readonly error: string | undefined;
  readonly errorId: string;
  readonly apply: (edit: ProfileEdit) => void;
  readonly refuse: (message: string) => void;
  readonly class?: string;
}) {
  const user = useContext(UserContext);
  const [draft, setDraft] = createSignal<string>();
  /** What the draft started from (`shownEdits`): its save is refused once that changed. */
  let base: string | undefined;
  const edited = () => props.entry.editedFrom !== undefined;
  const from = () => String(props.entry.editedFrom);
  const set = (value: number) => {
    props.apply(editEntry(props.entry.key, props.entry.index, value));
  };
  return (
    <div class={['flex shrink-0 items-center gap-1', props.class ?? '']}>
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
        aria-describedby={props.error === undefined ? undefined : props.errorId}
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
      <span
        class={
          'w-7 text-sm text-neutral-500 tabular-nums dark:text-neutral-400'
        }
      >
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
  );
}

/** Why an entry's last change was refused, as `LevelStepper`'s `errorId`. */
export function LevelError(props: {
  readonly id: string;
  readonly message: string | undefined;
}) {
  return (
    <Show when={props.message}>
      {(message) => (
        <p
          id={props.id}
          role="alert"
          class="mt-0.5 text-xs text-red-700 dark:text-red-400"
        >
          {message()}
        </p>
      )}
    </Show>
  );
}
