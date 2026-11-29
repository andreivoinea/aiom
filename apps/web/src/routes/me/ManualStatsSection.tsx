import {
  type EffectiveStat,
  statCategories,
  type StatDefinition,
  statDefinitions,
  type StatValue,
} from '@aiom/engine';
import {
  createMemo,
  createSignal,
  createUniqueId,
  For,
  Show,
  useContext,
} from 'solid-js';
import {
  clearManual,
  MANUAL_CHANGED,
  manualValue,
  readProfile,
  statsOf,
  type UnusedManual,
  unusedManual,
  updateProfile,
} from '../../user/profile';
import { UserContext } from '../../user/store';
import {
  formatStat,
  inputText,
  matchesQuery,
  parseStatInput,
  rangeHint,
} from './statInput';
import {
  type Conflict,
  type Press,
  type PressBy,
  type SaveResult,
  saveStat,
  settleConflict,
  type StatChange,
  trackPress,
} from './statSave';
import { Section } from './Section';

const muted = 'text-sm text-slate-600 dark:text-slate-400';
const fieldClass =
  'w-full rounded-md border border-slate-300 bg-white px-2 py-1 text-sm sm:w-48 dark:border-slate-700 dark:bg-slate-950';
const clearButton =
  'rounded-md border border-slate-300 px-2 py-1 text-sm hover:bg-slate-100 dark:border-slate-700 dark:hover:bg-slate-800';

const sourceText: Record<EffectiveStat['source'] | 'invalid', string> = {
  export: 'from export',
  manual: 'manual',
  missing: 'missing',
  invalid: 'invalid',
};

const valueText = (value: StatValue | undefined) =>
  value === undefined ? 'not set' : formatStat(value);
const changeText = (change: StatChange) =>
  valueText(change.kind === 'set' ? change.value : undefined);

/** Calls `away` when the pointer pressing `element` is released off it or cancelled: no click. */
const whenReleasedAway = (element: Element, away: () => void) => {
  const released = new AbortController();
  const options = { signal: released.signal };
  document.addEventListener(
    'pointerup',
    (event) => {
      released.abort();
      if (!(event.target instanceof Node && element.contains(event.target)))
        away();
    },
    options,
  );
  document.addEventListener(
    'pointercancel',
    () => {
      released.abort();
      away();
    },
    options,
  );
};

/** A held Enter clicks again on each repeat: a prompt that asks again needs a new press. */
const ignoreRepeat = (event: KeyboardEvent) => {
  if (event.key === 'Enter' && event.repeat) event.preventDefault();
};

const byCategory = statCategories
  .map((category) => ({
    category,
    stats: statDefinitions.filter((stat) => stat.category === category),
  }))
  .filter(({ stats }) => stats.length > 0);

/** One stat: its effective value and source, and an input while the export does not have it. */
function StatRow(props: {
  readonly definition: StatDefinition;
  readonly stat: EffectiveStat;
  /** Saved manual values of this stat the engine rejects. */
  readonly unused: readonly UnusedManual[];
  readonly hidden: boolean;
}) {
  const user = useContext(UserContext);
  const id = createUniqueId();
  const noteId = createUniqueId();
  const errorId = createUniqueId();
  let row: HTMLLIElement | undefined;
  let field: HTMLInputElement | HTMLSelectElement | undefined;
  const [draft, setDraft] = createSignal<string>();
  const [error, setError] = createSignal<string>();
  const [conflict, setConflict] = createSignal<Conflict>();
  /** The manual value in use when the draft started: its commit is checked against it. */
  let base: { readonly value: StatValue | undefined } | undefined;
  const inUse = () => manualValue(props.stat);
  /** The same for a pick in the select and for a press of Clear, from when it started. */
  const pick = trackPress();
  const clearPress = trackPress();
  const startPress = (press: Press, event: PointerEvent | KeyboardEvent) => {
    // A held key repeats; its press started with the first keydown.
    if (event instanceof KeyboardEvent && event.repeat) return;
    press.start(inUse(), event instanceof KeyboardEvent ? 'key' : 'pointer');
  };
  /** Focus left the element: forget its press. Not when the window lost it: a held press goes on. */
  const leave = (press: Press, by?: PressBy) => {
    if (document.hasFocus()) press.abandon(by);
  };
  const stored = () =>
    props.stat.source === 'manual' ? inputText(props.stat.value) : '';
  const source = () =>
    props.stat.source === 'missing' && props.unused.length > 0
      ? 'invalid'
      : props.stat.source;
  /** Saved manual values that are not used, and why. */
  const notUsed = (): readonly UnusedManual[] =>
    props.stat.source === 'export' && props.stat.shadowed !== undefined
      ? [
          {
            saved: formatStat(props.stat.shadowed),
            reason: 'the export has this stat',
            field: 'manual',
            key: props.definition.id,
          },
          ...props.unused,
        ]
      : props.unused;
  const noteIdAt = (index: number) => `${noteId}-${String(index)}`;
  const describedBy = () => {
    const ids = [
      ...notUsed().map((_, index) => noteIdAt(index)),
      ...(error() === undefined ? [] : [errorId]),
    ];
    return ids.length === 0 ? undefined : ids.join(' ');
  };
  const edit = (refused: string | undefined) => {
    setError(refused);
    if (refused !== undefined) return;
    setDraft(undefined);
    base = undefined;
  };
  const show = (result: SaveResult) => {
    setConflict(result.kind === 'conflict' ? result : undefined);
    // An error shown before was about an earlier draft, not the one the prompt holds back.
    if (result.kind === 'conflict') setError(undefined);
    else edit(result.kind === 'refused' ? result.message : undefined);
  };
  /** Saves `change` unless the value in use is no longer `expected`: then the user chooses. */
  const save = (change: StatChange, expected: StatValue | undefined) => {
    const result = saveStat(user, props.definition.id, change, expected);
    show(result);
    // A draft saved as Clear is pressed (focus leaves the field) is the user's own value.
    if (result.kind === 'done')
      clearPress.saved(change.kind === 'set' ? change.value : undefined);
  };
  const commit = (raw: string, expected: StatValue | undefined) => {
    const input = parseStatInput(props.definition, raw);
    if (input.kind === 'error') {
      setError(input.message);
      return;
    }
    save(input, expected);
  };
  const settle = (choice: 'mine' | 'saved') => {
    const held = conflict();
    if (held === undefined) return;
    const result = settleConflict(user, props.definition.id, held, choice);
    show(result);
    // The prompt goes away: keep focus in this row. A prompt that asks again keeps it.
    if (result.kind !== 'conflict') field?.focus();
  };
  /** Clears the unused value a note names. */
  const clear = ({ key, field: saved }: UnusedManual) => {
    // Clearing never adds the stat to the export, so the row keeps or lacks its input.
    const next = props.stat.source === 'export' ? row : field;
    edit(updateProfile(user, clearManual(key, saved)));
    // The clicked button goes away: keep focus in this row.
    next?.focus();
  };
  return (
    <li
      ref={(element) => {
        row = element;
      }}
      tabindex="-1"
      class="space-y-1 py-2"
      hidden={props.hidden}
    >
      <div class="flex flex-wrap items-baseline justify-between gap-x-3">
        <label for={id} class="text-sm font-medium">
          {props.definition.label}
        </label>
        <span class="text-sm">
          {props.stat.source === 'missing' ? '—' : formatStat(props.stat.value)}{' '}
          <span class="text-xs text-slate-500 dark:text-slate-400">
            ({sourceText[source()]})
          </span>
        </span>
      </div>
      <Show when={props.definition.description}>
        {(description) => <p class="text-xs text-slate-500">{description()}</p>}
      </Show>
      <Show when={props.stat.source !== 'export'}>
        <div class="flex items-center gap-2">
          <Show
            when={props.definition.kind === 'boolean'}
            fallback={
              <input
                ref={(element) => {
                  field = element;
                }}
                id={id}
                type="text"
                autocomplete="off"
                placeholder={rangeHint(props.definition)}
                value={draft() ?? stored()}
                onInput={(event) => {
                  base ??= { value: inUse() };
                  setDraft(event.currentTarget.value);
                }}
                onChange={(event) => {
                  commit(
                    event.currentTarget.value,
                    base === undefined ? inUse() : base.value,
                  );
                }}
                aria-invalid={error() === undefined ? 'false' : 'true'}
                aria-describedby={describedBy()}
                class={fieldClass}
              />
            }
          >
            <select
              ref={(element) => {
                field = element;
              }}
              id={id}
              value={stored()}
              onPointerDown={(event) => {
                startPress(pick, event);
              }}
              onKeyDown={(event) => {
                startPress(pick, event);
              }}
              onBlur={() => {
                leave(pick);
              }}
              onChange={(event) => {
                commit(event.currentTarget.value, pick.end(inUse()));
              }}
              aria-invalid={error() === undefined ? 'false' : 'true'}
              aria-describedby={describedBy()}
              class={fieldClass}
            >
              <option value="">Not set</option>
              <option value="true">Yes</option>
              <option value="false">No</option>
            </select>
          </Show>
          <Show when={props.stat.source === 'manual'}>
            <button
              type="button"
              class={clearButton}
              aria-label={`Clear ${props.definition.label}`}
              onPointerDown={(event) => {
                startPress(clearPress, event);
                whenReleasedAway(event.currentTarget, () => {
                  clearPress.abandon('pointer');
                });
              }}
              onKeyDown={(event) => {
                if (event.key === ' ' || event.key === 'Enter')
                  startPress(clearPress, event);
              }}
              onBlur={() => {
                // A mouse still down on Clear clicks it when released over it.
                leave(clearPress, 'key');
              }}
              onClick={() => {
                save({ kind: 'clear' }, clearPress.end(inUse()));
                // The clicked button goes away: keep focus in this row.
                field?.focus();
              }}
            >
              Clear
            </button>
          </Show>
        </div>
      </Show>
      <For each={notUsed()} keyed={(u) => `${u.field}.${u.key}`}>
        {(unused, index) => (
          <p class="flex flex-wrap items-center gap-2 text-xs text-slate-600 dark:text-slate-400">
            <span id={noteIdAt(index())} class="wrap-anywhere">
              Your manual value {unused().saved} is not used: {unused().reason}.
            </span>
            <button
              type="button"
              class={clearButton}
              aria-label={`Clear manual ${props.definition.label}`}
              aria-describedby={noteIdAt(index())}
              onClick={() => {
                clear(unused());
              }}
            >
              Clear
            </button>
          </p>
        )}
      </For>
      <Show when={conflict()}>
        {(held) => (
          <div
            role="alert"
            class="space-y-1 text-xs text-amber-800 dark:text-amber-300"
          >
            <p>
              {props.definition.label} {MANUAL_CHANGED}. Saved:{' '}
              {valueText(held().saved)}. Yours: {changeText(held().mine)}.
            </p>
            <div class="flex flex-wrap gap-2">
              <button
                type="button"
                class={clearButton}
                aria-label={`Keep saved ${props.definition.label}`}
                onKeyDown={ignoreRepeat}
                onClick={() => {
                  settle('saved');
                }}
              >
                Keep saved
              </button>
              <button
                type="button"
                class={clearButton}
                aria-label={`Use mine for ${props.definition.label}`}
                onKeyDown={ignoreRepeat}
                onClick={() => {
                  settle('mine');
                }}
              >
                Use mine
              </button>
            </div>
          </div>
        )}
      </Show>
      <Show when={error()}>
        {(message) => (
          <p
            id={errorId}
            class="text-xs text-red-700 dark:text-red-400"
            role="alert"
          >
            {message()}
          </p>
        )}
      </Show>
    </li>
  );
}

/** Every known stat by category: entered by hand where the export does not have it. */
export function ManualStatsSection() {
  const user = useContext(UserContext);
  const view = createMemo(() => readProfile(user.doc.profile));
  const stats = createMemo(() => statsOf(view()));
  const unused = createMemo(() => unusedManual(view()));
  const [query, setQuery] = createSignal('');
  // Groups the user opened without a filter, kept for when it is cleared. A filter opens every
  // group except those the user closed since it last changed.
  const [opened, setOpened] = createSignal<ReadonlySet<string>>(new Set());
  const [closed, setClosed] = createSignal<ReadonlySet<string>>(new Set());
  const filtering = () => query().trim() !== '';
  const isOpen = (category: string) =>
    filtering() ? !closed().has(category) : opened().has(category);
  const withToggled = (
    set: ReadonlySet<string>,
    category: string,
    add: boolean,
  ) => {
    const next = new Set(set);
    if (add) next.add(category);
    else next.delete(category);
    return next;
  };
  const toggled = (category: string, open: boolean) => {
    // The page's own toggles match isOpen(); any other one is the user's.
    if (open === isOpen(category)) return;
    if (filtering()) setClosed(withToggled(closed(), category, !open));
    else setOpened(withToggled(opened(), category, open));
  };
  // Rows are filtered by hiding them, so their inputs and the open categories stay as they are.
  const shown = createMemo(() => {
    const words = query().trim();
    return new Set(statDefinitions.filter((stat) => matchesQuery(stat, words)));
  });
  return (
    <Section title="Manual stats">
      <Show
        when={stats()}
        fallback={
          <p class={muted}>
            Your saved stats cannot be read by this version of AIOM; see the
            import section above.
          </p>
        }
      >
        {(effective) => (
          <>
            <p class={muted}>
              Enter stats the export does not have. A stat the export has comes
              from it; import a new export to change it.
            </p>
            <input
              type="search"
              aria-label="Filter stats"
              placeholder="Filter stats"
              value={query()}
              onInput={(event) => {
                setQuery(event.currentTarget.value);
                setClosed(new Set<string>());
              }}
              class={[fieldClass, 'sm:w-72']}
            />
            <Show when={shown().size === 0}>
              <p class={muted}>No stat matches.</p>
            </Show>
            <For each={byCategory}>
              {(group) => (
                <details
                  open={isOpen(group.category)}
                  onToggle={(event) => {
                    toggled(group.category, event.currentTarget.open);
                  }}
                  hidden={!group.stats.some((stat) => shown().has(stat))}
                  class="rounded-md border border-slate-200 px-3 dark:border-slate-700"
                >
                  <summary class="cursor-pointer py-2 font-medium">
                    {group.category}{' '}
                    <span class={muted}>({group.stats.length})</span>
                  </summary>
                  <ul class="divide-y divide-slate-200 dark:divide-slate-800">
                    <For each={group.stats}>
                      {(definition) => (
                        <StatRow
                          definition={definition}
                          stat={
                            effective()[definition.id] ?? { source: 'missing' }
                          }
                          unused={unused().get(definition.id) ?? []}
                          hidden={!shown().has(definition)}
                        />
                      )}
                    </For>
                  </ul>
                </details>
              )}
            </For>
          </>
        )}
      </Show>
    </Section>
  );
}
