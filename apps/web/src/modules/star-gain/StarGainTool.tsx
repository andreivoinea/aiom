import {
  parseNumber,
  type StarFollowing,
  type StarGainResult,
  StarGainSettings,
  starGain,
  starGainDefaults,
  type StarRates,
} from '@aiom/engine';
import { Struct } from 'effect';
import {
  createEffect,
  createMemo,
  createSignal,
  createUniqueId,
  For,
  type ParentProps,
  Match,
  Show,
  Switch,
  useContext,
} from 'solid-js';
import { type IconName, Icon } from '../../icons/Icon';
import { readProfile } from '../../user/profile';
import { UserContext } from '../../user/store';
import { useToolSettings } from '../../user/toolSettings';
import { hasNewerData } from '../../user/userDoc';
import { formatAmount, formatDuration } from '../format';
import { ManualStatField } from '../ManualStatField';

const muted = 'text-sm text-neutral-600 dark:text-neutral-400';
const alert = 'text-sm text-red-700 dark:text-red-400';
const field =
  'h-9 w-full min-w-0 rounded-md border border-neutral-300 bg-white px-2 text-sm tabular-nums aria-invalid:border-red-600 disabled:opacity-60 dark:border-neutral-700 dark:bg-neutral-950 dark:aria-invalid:border-red-400';
const fieldLabel =
  'flex items-center gap-1.5 text-sm font-medium text-neutral-700 dark:text-neutral-300';
const accentIcon =
  'size-4 text-fuchsia-600 drop-shadow-glow dark:text-fuchsia-400';
const rateLabel =
  'flex items-center gap-1.5 text-xs text-neutral-600 dark:text-neutral-400';
const rateUnit =
  'ml-1 text-xs font-normal text-neutral-500 dark:text-neutral-400';

const followLabel: Record<StarFollowing, string> = {
  none: 'No follow',
  follow: 'Follow',
  wish: 'Wish',
};

const UserPageLink = (props: ParentProps) => (
  <a href="/me" class="text-link">
    {props.children}
  </a>
);

/** A labelled input, its label above it. */
function Field(props: ParentProps<{ icon?: IconName; label: string }>) {
  return (
    <label class="block space-y-1">
      <span class={fieldLabel}>
        <Show when={props.icon}>
          {(name) => <Icon name={name()} class="size-4 text-neutral-500" />}
        </Show>
        {props.label}
      </span>
      {props.children}
    </label>
  );
}

/**
 * One mode's stars and Super Stars per hour. Spans two rows of its parent grid, header and rates,
 * so side-by-side modes keep their rates level when one header wraps.
 */
function Rates(props: {
  label: string;
  /** What the rates count, shown after the label. */
  qualifier?: string;
  icon: IconName;
  rates: StarRates | undefined;
}) {
  const amount = (pick: (rates: StarRates) => number) => {
    const rates = props.rates;
    return rates === undefined ? '—' : formatAmount(pick(rates));
  };
  return (
    <section
      aria-label={
        props.qualifier === undefined
          ? props.label
          : `${props.label}, ${props.qualifier}`
      }
      class="row-span-2 grid grid-rows-subgrid gap-2 rounded-lg border border-neutral-200 bg-neutral-50 p-3 dark:border-neutral-800 dark:bg-neutral-950"
    >
      <h3 class="flex flex-wrap items-center self-start gap-x-1.5 text-xs font-medium tracking-wide text-neutral-500 uppercase dark:text-neutral-400">
        <Icon name={props.icon} class="size-3.5" />
        {props.label}
        <Show when={props.qualifier}>
          {(qualifier) => (
            <span class="font-normal tracking-normal normal-case">
              {qualifier()}
            </span>
          )}
        </Show>
      </h3>
      <dl class="space-y-1.5">
        <div>
          <dt class={rateLabel}>
            <Icon name="star" class={accentIcon} />
            Stars
          </dt>
          <dd class="text-2xl font-semibold tracking-tight tabular-nums">
            {amount((r) => r.stars)}
            <span class={rateUnit}>/h</span>
          </dd>
        </div>
        <div>
          <dt class={rateLabel}>
            <Icon name="sparkles" class={accentIcon} />
            Super Stars
          </dt>
          <dd class="text-lg font-semibold tracking-tight tabular-nums">
            {amount((r) => r.superStars)}
            <span class={rateUnit}>/h</span>
          </dd>
        </div>
      </dl>
    </section>
  );
}

/** Labels the tool gives a missing stat in place of the stat's own. */
const statLabel: Readonly<Record<string, string>> = {
  floors_cleared_per_minute: 'Floors cleared per minute at 1x speed',
};

const duration = (hours: number | undefined) =>
  hours === undefined ? '—' : formatDuration(hours);

/**
 * The highest floor the player reached; an invalid entry, or one the save refuses, keeps its text,
 * marked, and saves nothing. `locked` drops that text and shows the saved floor.
 */
function HighestFloorField(props: {
  saved: number | undefined;
  locked: boolean;
  /** False when the floor wasn't saved. */
  onSave: (floor: number | undefined) => boolean;
}) {
  const errorId = createUniqueId();
  /** The invalid text the field keeps showing; undefined while the entry is valid. */
  const [kept, setInvalid] = createSignal<string>();
  const invalid = () => (props.locked ? undefined : kept());
  createEffect(
    () => props.locked,
    (locked) => {
      if (locked) setInvalid(undefined);
    },
  );
  const commit = (input: HTMLInputElement) => {
    const text = input.value.trim();
    const floor = Number(text);
    const valid = text === '' || (/^\d+$/.test(text) && floor >= 1);
    if (!valid || !props.onSave(text === '' ? undefined : floor)) {
      setInvalid(input.value);
      return;
    }
    setInvalid(undefined);
  };
  return (
    <div class="space-y-1">
      <Field icon="layers" label="Highest floor reached">
        <input
          type="text"
          inputmode="numeric"
          autocomplete="off"
          aria-invalid={invalid() === undefined ? 'false' : 'true'}
          aria-describedby={invalid() === undefined ? undefined : errorId}
          class={field}
          // Reads `locked` through `invalid`: locking also replaces text typed but not committed.
          value={invalid() ?? props.saved ?? ''}
          onChange={(event) => {
            commit(event.currentTarget);
          }}
        />
      </Field>
      <Show when={invalid() !== undefined}>
        <p id={errorId} class="text-xs text-red-700 dark:text-red-400">
          Whole number from 1.
        </p>
      </Show>
    </div>
  );
}

/** A goal as typed: `{ goal: undefined }` when empty, `undefined` when it isn't a goal. */
const readGoal = (
  text: string,
): { readonly goal: number | undefined } | undefined => {
  const trimmed = text.trim();
  if (trimmed === '') return { goal: undefined };
  const goal = parseNumber(trimmed);
  if (goal === undefined || goal < 0) return undefined;
  // `-0` reads as 0: a save refuses -0, as JSON turns it into 0.
  return { goal: goal === 0 ? 0 : goal };
};

/**
 * The star goal. The text stays local while typed and is saved on change or Enter, so a prefix
 * never replaces the saved goal. An invalid entry is marked with a hint and saves nothing; blur
 * shows the saved goal again. An entry the save refuses keeps its text, marked, until edited.
 * `locked` drops the text and shows the saved goal.
 */
function GoalField(props: {
  saved: number | undefined;
  locked: boolean;
  /** False when the goal wasn't saved. */
  onSave: (goal: number | undefined) => boolean;
}) {
  const hintId = createUniqueId();
  /** The text typed since the last save; undefined shows the saved goal. */
  const [draft, setDraft] = createSignal<string>();
  /** True when the save refused the draft. */
  const [refused, setRefused] = createSignal(false);
  createEffect(
    () => props.locked,
    (locked) => {
      if (!locked) return;
      setDraft(undefined);
      setRefused(false);
    },
  );
  const hint = () => {
    const text = draft();
    if (text === undefined) return undefined;
    if (readGoal(text) === undefined) return 'A number, e.g. 5000 or 1.5m.';
    return refused() ? "This goal can't be saved." : undefined;
  };
  return (
    <div class="space-y-1">
      <Field icon="target" label="Star goal">
        <input
          type="text"
          autocomplete="off"
          placeholder="e.g. 1.5m"
          aria-invalid={hint() === undefined ? 'false' : 'true'}
          aria-describedby={hint() === undefined ? undefined : hintId}
          class={field}
          value={draft() ?? props.saved?.toString() ?? ''}
          onInput={(event) => {
            setDraft(event.currentTarget.value);
            setRefused(false);
          }}
          onChange={(event) => {
            const read = readGoal(event.currentTarget.value);
            if (read === undefined) return;
            if (!props.onSave(read.goal)) {
              setRefused(true);
              return;
            }
            setDraft(undefined);
          }}
          onBlur={() => {
            if (!refused()) setDraft(undefined);
          }}
        />
      </Field>
      <Show when={hint()}>
        {(text) => (
          <p id={hintId} class="text-xs text-red-700 dark:text-red-400">
            {text()}
          </p>
        )}
      </Show>
    </div>
  );
}

/** Stars and Super Stars per hour for the star the player farms, and the time to a star goal. */
export function StarGainTool() {
  const user = useContext(UserContext);
  const [settings, setSettings] = useToolSettings(
    'star-gain',
    StarGainSettings,
    starGainDefaults,
  );
  const view = createMemo(() => readProfile(user.doc.profile));
  const output = createMemo(() => {
    const current = view();
    return current.kind === 'loaded'
      ? starGain(current.loaded, settings())
      : undefined;
  });
  const has = (key: 'noStars' | 'ticksConflicts' | 'tooLarge') => {
    const current = output();
    return current !== undefined && key in current;
  };
  const ready = () => {
    const current = output();
    return current !== undefined && 'online' in current ? current : undefined;
  };
  const missing = () => {
    const current = output();
    return current !== undefined && 'missing' in current
      ? current.missing
      : undefined;
  };
  const update = (change: Partial<StarGainSettings>) =>
    setSettings({ ...settings(), ...change });
  /** A newer version's data takes no changes here (D21): its choices are shown, locked. */
  const locked = () => hasNewerData(user.doc);
  const followName = createUniqueId();
  const modes = (current: StarGainResult): readonly StarFollowing[] => [
    'none',
    ...(current.followUnlocked ? (['follow'] as const) : []),
    ...(current.wishUnlocked ? (['wish'] as const) : []),
  ];
  return (
    <Switch>
      <Match when={view().kind === 'invalid'}>
        <p role="alert" class={alert}>
          Your saved stats can't be read.{' '}
          <UserPageLink>Check them</UserPageLink>
        </p>
      </Match>
      <Match when={view().kind === 'empty'}>
        <p class={muted}>
          <UserPageLink>Import your stats export</UserPageLink> to see your star
          gain.
        </p>
      </Match>
      <Match when={has('noStars')}>
        <p class={muted}>No stars unlocked yet.</p>
      </Match>
      <Match when={has('ticksConflicts')}>
        <p role="alert" class={alert}>
          The buffs ticked at import don't fit your export.{' '}
          <UserPageLink>Import again</UserPageLink>
        </p>
      </Match>
      <Match when={has('tooLarge')}>
        <p role="alert" class={alert}>
          Your rates are too large to count.{' '}
          <UserPageLink>Check your stats</UserPageLink>
        </p>
      </Match>
      <Match when={missing()}>
        {(ids) => (
          <div class="grid gap-3 @lg:grid-cols-2">
            <For each={ids()}>
              {(id) => <ManualStatField id={id} label={statLabel[id]} />}
            </For>
          </div>
        )}
      </Match>
      <Match when={ready()}>
        {(current) => (
          <div class="grid gap-4 @3xl:grid-cols-2 @3xl:items-start">
            <div>
              <section aria-label="Star gain" class="grid grid-cols-2 gap-2">
                <Rates
                  label="Online"
                  qualifier="auto-caught"
                  icon="wifi"
                  rates={current().online}
                />
                <Rates
                  label="Offline"
                  icon="wifi-off"
                  rates={current().offline}
                />
              </section>
              {/* Always rendered, so a committed goal's time is announced. */}
              <div role="status">
                <Show when={current().goalHours}>
                  {(hours) => (
                    <section
                      aria-label="Time to goal"
                      class="mt-3 flex items-center gap-3 rounded-lg border border-neutral-200 px-3 py-2 text-sm dark:border-neutral-800"
                    >
                      <Icon name="target" class={accentIcon} />
                      <span class="sr-only">Time to goal:</span>
                      <span class="flex items-center gap-1">
                        <Icon name="wifi" class="size-3.5 text-neutral-500" />
                        <span class="sr-only">Online</span>
                        <span class="font-semibold tabular-nums">
                          {duration(hours().online)}
                        </span>
                      </span>
                      <span class="flex items-center gap-1">
                        <Icon
                          name="wifi-off"
                          class="size-3.5 text-neutral-500"
                        />
                        <span class="sr-only">Offline</span>
                        <span class="font-semibold tabular-nums">
                          {duration(hours().offline)}
                        </span>
                      </span>
                    </section>
                  )}
                </Show>
              </div>
            </div>
            <fieldset
              disabled={locked()}
              class="grid min-w-0 gap-3 @sm:grid-cols-2"
            >
              <Field icon="telescope" label="Star">
                <select
                  class={field}
                  onChange={(event) => {
                    // Refused: show the star the rates are for again.
                    if (!update({ star: event.currentTarget.value }))
                      event.currentTarget.value = current().star;
                  }}
                >
                  <For each={current().stars}>
                    {(star) => (
                      <option
                        value={star.id}
                        selected={current().star === star.id}
                      >
                        {star.name}
                      </option>
                    )}
                  </For>
                </select>
              </Field>
              <GoalField
                saved={settings().goal}
                locked={locked()}
                onSave={(goal) =>
                  setSettings(
                    goal === undefined
                      ? Struct.omit(settings(), ['goal'])
                      : { ...settings(), goal },
                  )
                }
              />
              <Show when={modes(current()).length > 1}>
                <fieldset class="space-y-1 @sm:col-span-2">
                  <legend class={fieldLabel}>
                    <Icon name="wifi-off" class="size-4 text-neutral-500" />
                    Offline mode
                  </legend>
                  <div class="flex rounded-md border border-neutral-300 p-0.5 dark:border-neutral-700">
                    <For each={modes(current())}>
                      {(mode) => (
                        <label class="relative flex h-8 flex-1 cursor-pointer items-center justify-center rounded text-sm transition-colors duration-150 ease-ui has-checked:bg-fuchsia-700 has-checked:text-white has-disabled:cursor-default has-disabled:opacity-60 has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-fuchsia-500">
                          <input
                            type="radio"
                            class="absolute inset-0 cursor-pointer appearance-none rounded focus-visible:outline-none disabled:cursor-default"
                            name={followName}
                            value={mode}
                            checked={current().following === mode}
                            onChange={() => {
                              if (update({ following: mode })) return;
                              // Refused: check the mode the rates are for again.
                              for (const radio of document.getElementsByName(
                                followName,
                              ))
                                if (radio instanceof HTMLInputElement)
                                  radio.checked =
                                    radio.value === current().following;
                            }}
                          />
                          {followLabel[mode]}
                        </label>
                      )}
                    </For>
                  </div>
                </fieldset>
              </Show>
              <Show when={current().asksHighestFloor}>
                <HighestFloorField
                  saved={settings().highestFloor}
                  locked={locked()}
                  onSave={(highestFloor) =>
                    setSettings(
                      highestFloor === undefined
                        ? Struct.omit(settings(), ['highestFloor'])
                        : { ...settings(), highestFloor },
                    )
                  }
                />
              </Show>
            </fieldset>
          </div>
        )}
      </Match>
    </Switch>
  );
}
