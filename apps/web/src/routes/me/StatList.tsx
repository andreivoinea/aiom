import {
  type EffectiveStat,
  explainStat,
  type StatDefinition,
  type StatValue,
} from '@aiom/engine';
import {
  createEffect,
  createMemo,
  createSignal,
  createUniqueId,
  For,
  onCleanup,
  Show,
  useContext,
} from 'solid-js';
import {
  MANUAL_CHANGED,
  manualValue,
  readProfile,
  statsInUse,
  statsOf,
  type UnusedManual,
  unusedManual,
} from '../../user/profile';
import { UserContext, type UserStore } from '../../user/store';
import {
  formatStat,
  inputText,
  parseStatInput,
  rangeHint,
} from '../../user/statInput';
import {
  answer,
  clearNote,
  type Conflict,
  createSeenStats,
  type DraftBase,
  isOnScreen,
  notesOf,
  rowParts,
  rowValues,
  saveDraft,
  type SaveResult,
  saveShown,
  type StatChange,
} from './statSave';
import { Section } from './Section';
import { byCategory, checkBadge, type StatMenu } from './statMenus';

const muted = 'text-sm text-neutral-600 dark:text-neutral-400';
const fieldClass =
  'w-full rounded-md border border-neutral-300 bg-white px-2 py-1 text-sm sm:w-48 dark:border-neutral-700 dark:bg-neutral-950';
const clearButton =
  'rounded-md border border-neutral-300 px-2 py-1 text-sm hover:bg-neutral-100 dark:border-neutral-700 dark:hover:bg-neutral-800';

const badgeClass =
  'ml-1 rounded bg-neutral-100 px-1.5 py-0.5 text-xs text-neutral-700 dark:bg-neutral-800 dark:text-neutral-300';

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
const savedText = (held: Conflict) =>
  'note' in held ? held.note.saved : valueText(held.saved);

/** A press on Use mine (`mine`) or Keep saved (`saved`), and when it began. */
interface Press {
  readonly choice: 'mine' | 'saved';
  readonly at: number;
}

/**
 * When an input event happened: its time stamp, not when its handler ran after a busy main thread.
 * Capped at now, for a browser that stamps on another clock.
 */
const timeOf = (event: Event) => Math.min(event.timeStamp, performance.now());

/** A touch or pen by its `pointerId`, and the mouse as `mouse`: a chord's mousedown has no id. */
type Pointer = number | 'mouse';
const pointerOf = (event: PointerEvent): Pointer =>
  event.pointerType === 'mouse' ? 'mouse' : event.pointerId;
/**
 * A primary mousedown while another mouse button is held: a chord, whose press fires no
 * pointerdown. A touch's compatibility mousedown holds no other button, so it is never one.
 */
const isChord = (event: MouseEvent) => event.button === 0 && event.buttons > 1;

/** Which values each row has shown long enough (D46): kept across route changes and remounts. */
const seen = createSeenStats();
/**
 * Stores `seen` hears from: kept, as rows not mounted must forget what sync changed, and must know
 * what this tab saved while their menu was closed, e.g. an import on the user page.
 */
const heard = new WeakSet<UserStore>();

/** One stat: its effective value and source, and an input while the export does not have it. */
function StatRow(props: {
  readonly definition: StatDefinition;
  readonly stat: EffectiveStat;
  /** Saved manual values of this stat the engine rejects. */
  readonly unused: readonly UnusedManual[];
  /** How the value checks against its sources (`checkBadge`), if worth showing. */
  readonly badge: string | undefined;
  /** Its node map: how the stat is built. */
  readonly mapHref: string;
  /** `isOnScreen`: the time its values are seen runs (D46). */
  readonly onScreen: boolean;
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
  let base: DraftBase | undefined;
  /** When the prompt's held values were last set: new, replacing another or asking again. */
  let shownAt = 0;
  /** Pointer presses on Use mine or Keep saved, latest last, and the last Enter or Space press. */
  const pointers = new Map<Pointer, Press>();
  let key: Press | undefined;
  const inUse = () => manualValue(props.stat);
  /** What Clear, a pick or a note's Clear acts on: they ask first until it is seen (D46). */
  const values = createMemo(() => rowValues(props.stat, props.unused));
  const parts = createMemo(() => rowParts(props.stat, props.unused));
  createEffect(
    () => ({ shown: parts(), onScreen: props.onScreen }),
    ({ shown, onScreen }) => {
      seen.show(props.definition.id, shown, onScreen, performance.now());
    },
  );
  onCleanup(() => {
    seen.hide(props.definition.id, performance.now());
  });
  const isSeen = () =>
    seen.seen(props.definition.id, parts(), performance.now());
  const stored = () =>
    props.stat.source === 'manual' ? inputText(props.stat.value) : '';
  const source = () =>
    props.stat.source === 'missing' && props.unused.length > 0
      ? 'invalid'
      : props.stat.source;
  const notUsed = () => notesOf(props.definition.id, props.stat, props.unused);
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
    if (result.kind === 'conflict') shownAt = performance.now();
    setConflict(result.kind === 'conflict' ? result : undefined);
    // An error shown before was about an earlier draft, not the one the prompt holds back.
    if (result.kind === 'conflict') setError(undefined);
    else edit(result.kind === 'refused' ? result.message : undefined);
  };
  /** Clear or a pick, on the value the row shows. */
  const act = (change: StatChange) =>
    saveShown(user, props.definition.id, change, inUse(), isSeen());
  const commit = (raw: string, apply: (change: StatChange) => SaveResult) => {
    const input = parseStatInput(props.definition, raw);
    if (input.kind === 'error') {
      setError(input.message);
      return;
    }
    show(apply(input));
  };
  /**
   * Use mine or Keep saved, clicked. It answers only if its press began `PROMPT_PAUSE_MS` after
   * the prompt appeared: a press may have put the prompt up, by blurring the field (D46). A click
   * with no press of its own on this button, e.g. from assistive tech, began when it came.
   */
  const settle = (choice: 'mine' | 'saved', event: MouseEvent) => {
    // A pointer's click counts its clicks; a key's or a script's has none.
    const byPointer = event.detail > 0;
    const press = byPointer ? takePointer(event) : key;
    if (!byPointer) key = undefined;
    const held = conflict();
    if (held === undefined) return;
    const result = answer(
      user,
      props.definition.id,
      held,
      choice,
      shownAt,
      press?.choice === choice ? press.at : timeOf(event),
    );
    if (result === undefined) return;
    show(result);
    // The prompt goes away: keep focus in this row. A prompt that asks again keeps it.
    if (result.kind !== 'conflict') field?.focus();
  };
  const pressPointer = (
    choice: 'mine' | 'saved',
    id: Pointer,
    event: MouseEvent,
  ) => {
    pointers.delete(id);
    pointers.set(id, { choice, at: timeOf(event) });
  };
  /**
   * The press a pointer's click began with, which the click consumes: its own pointer's, or the
   * latest where the click names no pointer (a browser whose click is no PointerEvent).
   */
  const takePointer = (event: MouseEvent) => {
    const id =
      event instanceof PointerEvent
        ? pointerOf(event)
        : [...pointers.keys()].at(-1);
    if (id === undefined) return undefined;
    const press = pointers.get(id);
    pointers.delete(id);
    return press;
  };
  /**
   * Only a first Enter or Space keydown presses, not Shift, Tab and the like. A repeat does nothing:
   * a held Enter would click again, and a held Space would arm the button that focus moved to.
   */
  const pressKey = (choice: 'mine' | 'saved', event: KeyboardEvent) => {
    if (event.key !== 'Enter' && event.key !== ' ') return;
    if (event.repeat) event.preventDefault();
    else key = { choice, at: timeOf(event) };
  };
  /** Use mine or Keep saved: it records its presses for `settle`. */
  const promptButton = (
    choice: 'mine' | 'saved',
    label: string,
    text: string,
  ) => (
    <button
      type="button"
      class={clearButton}
      aria-label={label}
      onPointerDown={(event) => {
        pressPointer(choice, pointerOf(event), event);
      }}
      onMouseDown={(event) => {
        if (isChord(event)) pressPointer(choice, 'mouse', event);
      }}
      onPointerCancel={(event) => {
        pointers.delete(pointerOf(event));
      }}
      onKeyDown={(event) => {
        pressKey(choice, event);
      }}
      // A key press belongs to the button it began on. Its key is released elsewhere only once
      // focus has left.
      onBlur={() => {
        key = undefined;
      }}
      onClick={(event) => {
        settle(choice, event);
      }}
    >
      {text}
    </button>
  );
  /** Clears the unused value a note names. */
  const clear = (note: UnusedManual) => {
    // Clearing never adds the stat to the export, so the row keeps or lacks its input.
    const next = props.stat.source === 'export' ? row : field;
    const result = clearNote(
      user,
      props.definition.id,
      note,
      values(),
      isSeen(),
    );
    if (result.kind === 'conflict') {
      show(result);
      return;
    }
    edit(result.kind === 'refused' ? result.message : undefined);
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
    >
      <div class="flex flex-wrap items-baseline justify-between gap-x-3">
        <label for={id} class="text-sm font-medium">
          {props.definition.label}
        </label>
        <span class="text-sm">
          {props.stat.source === 'missing' ? '—' : formatStat(props.stat.value)}{' '}
          <span class="text-xs text-neutral-500 dark:text-neutral-400">
            ({sourceText[source()]})
          </span>
          <Show when={props.badge}>
            {(badge) => <span class={badgeClass}>{badge()}</span>}
          </Show>{' '}
          <a
            href={props.mapHref}
            aria-label={`How ${props.definition.label} is built`}
            class="text-link ml-1 text-xs"
          >
            Map
          </a>
        </span>
      </div>
      <Show when={props.definition.description}>
        {(description) => (
          <p class="text-xs text-neutral-500 dark:text-neutral-400">
            {description()}
          </p>
        )}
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
                  base ??= { value: inUse(), seen: isSeen() };
                  setDraft(event.currentTarget.value);
                }}
                onChange={(event) => {
                  commit(event.currentTarget.value, (change) =>
                    saveDraft(
                      user,
                      props.definition.id,
                      change,
                      base,
                      inUse(),
                      isSeen(),
                    ),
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
              onChange={(event) => {
                commit(event.currentTarget.value, act);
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
              onClick={() => {
                show(act({ kind: 'clear' }));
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
          <p class="flex flex-wrap items-center gap-2 text-xs text-neutral-600 dark:text-neutral-400">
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
              {savedText(held())}. Yours: {changeText(held().mine)}.
            </p>
            <div class="flex flex-wrap gap-2">
              {promptButton(
                'saved',
                `Keep saved ${props.definition.label}`,
                'Keep saved',
              )}
              {promptButton(
                'mine',
                `Use mine for ${props.definition.label}`,
                'Use mine',
              )}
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

/** One menu's stats: entered by hand where the export does not have it. */
export function StatList(props: { readonly menu: StatMenu }) {
  const user = useContext(UserContext);
  const view = createMemo(() => readProfile(user.doc.profile));
  const stats = createMemo(() => statsOf(view()));
  const unused = createMemo(() => unusedManual(view()));
  /** A grouped menu's stats under their categories; another's as one unlabelled list. */
  const groups = (): readonly {
    readonly category?: string;
    readonly stats: readonly StatDefinition[];
  }[] =>
    props.menu.grouped
      ? byCategory(props.menu.stats)
      : [{ stats: props.menu.stats }];
  const badges = createMemo(() => {
    const inUse = statsInUse(view());
    return new Map(
      props.menu.stats.map(({ id }) => [
        id,
        checkBadge(explainStat(id, inUse).check),
      ]),
    );
  });
  // This tab's saves are seen (D46), from the doc each one saved; synced changes are not.
  if (!heard.has(user)) {
    heard.add(user);
    user.onUpdate(seen.saved);
    user.onReplace(seen.synced);
  }
  const [tabVisible, setTabVisible] = createSignal(
    document.visibilityState === 'visible',
  );
  const onVisibility = () => {
    setTabVisible(document.visibilityState === 'visible');
  };
  document.addEventListener('visibilitychange', onVisibility);
  onCleanup(() => {
    document.removeEventListener('visibilitychange', onVisibility);
  });
  return (
    <Section title="Stats">
      <Show
        when={stats()}
        fallback={
          <p class={muted}>
            Your saved stats cannot be read by this version of AIOM; see the
            import section on your page.
          </p>
        }
      >
        {(effective) => (
          <>
            <p class={muted}>
              Enter stats the export does not have. A stat the export has comes
              from it; import a new export to change it.
            </p>
            <For each={groups()}>
              {(group) => (
                <div>
                  <Show when={group.category}>
                    {(category) => (
                      <h3 class="pt-2 text-xs font-medium tracking-wide text-neutral-500 uppercase dark:text-neutral-400">
                        {category()}
                      </h3>
                    )}
                  </Show>
                  <ul
                    aria-label={group.category}
                    class="divide-y divide-neutral-200 dark:divide-neutral-800"
                  >
                    <For each={group.stats}>
                      {(definition) => (
                        <StatRow
                          definition={definition}
                          stat={
                            effective()[definition.id] ?? { source: 'missing' }
                          }
                          unused={unused().get(definition.id) ?? []}
                          badge={badges().get(definition.id)}
                          mapHref={`/me/stats/${props.menu.slug}/${definition.id}`}
                          onScreen={isOnScreen({
                            shown: true,
                            open: true,
                            tabVisible: tabVisible(),
                          })}
                        />
                      )}
                    </For>
                  </ul>
                </div>
              )}
            </For>
          </>
        )}
      </Show>
    </Section>
  );
}
