import { type StatValue, statDefinitions } from '@aiom/engine';
import {
  createEffect,
  createSignal,
  createUniqueId,
  Show,
  useContext,
} from 'solid-js';
import { Icon, type IconName } from '../icons/Icon';
import { saveManual } from '../user/manualStat';
import {
  MANUAL_CHANGED,
  readProfile,
  savedManual,
  statsOf,
} from '../user/profile';
import { inputText, parseStatInput, rangeHint } from '../user/statInput';
import { UserContext } from '../user/store';
import { hasNewerData } from '../user/userDoc';

const field =
  'w-full rounded-md border border-neutral-300 bg-white px-2 py-1 text-sm disabled:opacity-60 dark:border-neutral-700 dark:bg-neutral-950';

/**
 * A manual stat (the one `/me` edits), asked for inside a tool: a value the export lacks or a
 * yes/no only the player knows. Saved on change; refused when the saved value changed elsewhere
 * since the edit began, and then the field shows that value. `check` gives why the tool can't use
 * a value (e.g. `Must be below 15.`): such a value isn't saved, and a saved one shows the reason.
 * `label` replaces the stat's.
 */
export function ManualStatField(props: {
  id: string;
  icon?: IconName;
  check?: (value: StatValue) => string | undefined;
  label?: string | undefined;
}) {
  const user = useContext(UserContext);
  const inputId = createUniqueId();
  const errorId = createUniqueId();
  const definition = () => {
    const found = statDefinitions.find((d) => d.id === props.id);
    if (found === undefined) throw new Error(`No stat ${props.id}`);
    return found;
  };
  const saved = () =>
    savedManual(statsOf(readProfile(user.doc.profile))?.[props.id]);
  const stored = () => {
    const value = saved();
    return value === undefined ? '' : inputText(value);
  };
  /** A newer version's data takes no changes here (D21): the saved value is shown, locked. */
  const locked = () => hasNewerData(user.doc);
  /** The typed text, until it is saved or left: a sync doesn't replace it, a lock drops it. */
  const [draft, setDraft] = createSignal<string>();
  const [error, setError] = createSignal<string>();
  const message = () => {
    const value = saved();
    return error() ?? (value === undefined ? undefined : props.check?.(value));
  };
  /**
   * The saved value when the edit began, at focus: a save over a newer one is refused. A draft
   * kept after leaving keeps it until that draft is saved.
   */
  let base: { readonly value: StatValue | undefined } | undefined;
  createEffect(
    () => locked(),
    (isLocked) => {
      if (!isLocked) return;
      setDraft(undefined);
      setError(undefined);
      base = undefined;
    },
  );
  const begin = () => {
    base ??= { value: saved() };
  };
  const leave = () => {
    if (error() !== undefined && draft() !== undefined) return;
    setDraft(undefined);
    base = undefined;
  };
  const commit = (element: HTMLInputElement | HTMLSelectElement) => {
    const change = parseStatInput(definition(), element.value);
    if (change.kind === 'error') {
      setError(change.message);
      return;
    }
    const unusable =
      change.kind === 'set' ? props.check?.(change.value) : undefined;
    if (unusable !== undefined) {
      setError(unusable);
      return;
    }
    const refused = saveManual(
      user,
      props.id,
      change,
      (base ?? { value: saved() }).value,
    );
    if (refused !== MANUAL_CHANGED && refused !== undefined) {
      setError(refused);
      return;
    }
    setDraft(undefined);
    if (refused === undefined) {
      // The field may keep focus (Enter): the next edit begins at this value.
      base = { value: change.kind === 'set' ? change.value : undefined };
      setError(undefined);
      return;
    }
    base = { value: saved() };
    element.value = stored();
    setError('Changed on another device.');
  };
  const invalid = () => (message() === undefined ? 'false' : 'true');
  const describedBy = () => (message() === undefined ? undefined : errorId);
  return (
    <div class="space-y-1">
      <label
        for={inputId}
        class="flex items-center gap-1.5 text-sm font-medium"
      >
        <Show when={props.icon}>
          {(name) => (
            <Icon
              name={name()}
              class="size-4 text-neutral-500 dark:text-neutral-400"
            />
          )}
        </Show>
        {props.label ?? definition().label}
      </label>
      <Show
        when={definition().kind === 'boolean'}
        fallback={
          <input
            id={inputId}
            type="text"
            inputmode="decimal"
            autocomplete="off"
            placeholder={rangeHint(definition())}
            disabled={locked()}
            value={draft() ?? stored()}
            onFocus={begin}
            onInput={(event) => {
              setDraft(event.currentTarget.value);
            }}
            onChange={(event) => {
              commit(event.currentTarget);
            }}
            onBlur={leave}
            aria-invalid={invalid()}
            aria-describedby={describedBy()}
            class={field}
          />
        }
      >
        <select
          id={inputId}
          value={stored()}
          disabled={locked()}
          onFocus={begin}
          onChange={(event) => {
            commit(event.currentTarget);
          }}
          onBlur={leave}
          aria-invalid={invalid()}
          aria-describedby={describedBy()}
          class={field}
        >
          <option value="">Not set</option>
          <option value="true">Yes</option>
          <option value="false">No</option>
        </select>
      </Show>
      <Show when={message()}>
        {(text) => (
          <p id={errorId} class="text-xs text-red-700 dark:text-red-400">
            {text()}
          </p>
        )}
      </Show>
    </div>
  );
}
