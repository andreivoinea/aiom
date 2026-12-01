import { type StatValue, statDefinitions } from '@aiom/engine';
import { createSignal, createUniqueId, Show, useContext } from 'solid-js';
import { Icon, type IconName } from '../icons/Icon';
import { inputText, parseStatInput, rangeHint } from '../routes/me/statInput';
import { saveStat } from '../routes/me/statSave';
import { readProfile, savedManual, statsOf } from '../user/profile';
import { UserContext } from '../user/store';

const field =
  'w-full rounded-md border border-neutral-300 bg-white px-2 py-1 text-sm dark:border-neutral-700 dark:bg-neutral-950';

/**
 * A manual stat (the one `/me` edits), asked for inside a tool: a value the export lacks or a
 * yes/no only the player knows. Saved on change; refused when the saved value changed elsewhere
 * since the field got focus, and then the field shows that value. `label` replaces the stat's.
 */
export function ManualStatField(props: {
  id: string;
  icon?: IconName;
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
  const [error, setError] = createSignal<string>();
  /** The saved value when the edit began: a save over a newer one is refused. */
  let base: { readonly value: StatValue | undefined } | undefined;
  const begin = () => {
    base ??= { value: saved() };
  };
  const commit = (element: HTMLInputElement | HTMLSelectElement) => {
    const change = parseStatInput(definition(), element.value);
    if (change.kind === 'error') {
      setError(change.message);
      return;
    }
    const result = saveStat(
      user,
      props.id,
      change,
      (base ?? { value: saved() }).value,
    );
    base = undefined;
    if (result.kind === 'conflict') {
      element.value = stored();
      setError('Changed on another device.');
    } else {
      setError(result.kind === 'refused' ? result.message : undefined);
    }
  };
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
            value={stored()}
            onFocus={begin}
            onInput={begin}
            onChange={(event) => {
              commit(event.currentTarget);
            }}
            aria-invalid={error() === undefined ? 'false' : 'true'}
            aria-describedby={error() === undefined ? undefined : errorId}
            class={field}
          />
        }
      >
        <select
          id={inputId}
          value={stored()}
          onFocus={begin}
          onChange={(event) => {
            commit(event.currentTarget);
          }}
          aria-invalid={error() === undefined ? 'false' : 'true'}
          aria-describedby={error() === undefined ? undefined : errorId}
          class={field}
        >
          <option value="">Not set</option>
          <option value="true">Yes</option>
          <option value="false">No</option>
        </select>
      </Show>
      <Show when={error()}>
        {(message) => (
          <p id={errorId} class="text-xs text-red-700 dark:text-red-400">
            {message()}
          </p>
        )}
      </Show>
    </div>
  );
}
