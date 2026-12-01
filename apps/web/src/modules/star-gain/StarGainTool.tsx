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
import { formatAmount, formatDuration } from '../format';
import { ManualStatField } from '../ManualStatField';

const muted = 'text-sm text-neutral-600 dark:text-neutral-400';
const alert = 'text-sm text-red-700 dark:text-red-400';
const field =
  'h-9 w-full min-w-0 rounded-md border border-neutral-300 bg-white px-2 text-sm tabular-nums aria-invalid:border-red-600 dark:border-neutral-700 dark:bg-neutral-950 dark:aria-invalid:border-red-400';
const fieldLabel =
  'flex items-center gap-1.5 text-sm font-medium text-neutral-700 dark:text-neutral-300';
const accentIcon =
  'size-4 text-fuchsia-600 drop-shadow-glow dark:text-fuchsia-400';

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

/** One mode's stars and Super Stars per hour. */
function Rates(props: {
  label: string;
  icon: IconName;
  rates: StarRates | undefined;
}) {
  const amount = (pick: (rates: StarRates) => number) => {
    const rates = props.rates;
    return rates === undefined ? '—' : formatAmount(pick(rates));
  };
  return (
    <section
      aria-label={props.label}
      class="space-y-2 rounded-lg border border-neutral-200 bg-neutral-50 p-3 dark:border-neutral-800 dark:bg-neutral-950"
    >
      <h3 class="flex items-center gap-1.5 text-xs font-medium tracking-wide text-neutral-500 uppercase dark:text-neutral-400">
        <Icon name={props.icon} class="size-3.5" />
        {props.label}
      </h3>
      <dl class="space-y-1">
        <div class="flex items-center gap-1.5">
          <dt>
            <Icon name="star" class={accentIcon} />
            <span class="sr-only">Stars/h</span>
          </dt>
          <dd class="text-2xl font-semibold tracking-tight tabular-nums">
            {amount((r) => r.stars)}
            <span class="ml-1 text-xs font-normal text-neutral-500 dark:text-neutral-400">
              /h
            </span>
          </dd>
        </div>
        <div class="flex items-center gap-1.5">
          <dt>
            <Icon name="sparkles" class={accentIcon} />
            <span class="sr-only">Super Stars/h</span>
          </dt>
          <dd class="text-lg font-semibold tracking-tight tabular-nums">
            {amount((r) => r.superStars)}
            <span class="ml-1 text-xs font-normal text-neutral-500 dark:text-neutral-400">
              /h
            </span>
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
 * marked, and saves nothing.
 */
function HighestFloorField(props: {
  saved: number | undefined;
  /** False when the floor wasn't saved. */
  onSave: (floor: number | undefined) => boolean;
}) {
  const errorId = createUniqueId();
  /** The invalid text the field keeps showing; undefined while the entry is valid. */
  const [invalid, setInvalid] = createSignal<string>();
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
  const followName = createUniqueId();
  /** What the player typed; the field shows the stored goal unless focused and different. */
  const [goalDraft, setGoalDraft] = createSignal<string>();
  const [goalFocused, setGoalFocused] = createSignal(false);
  const storesGoal = (text: string) => {
    const trimmed = text.trim();
    if (trimmed === '') return settings().goal === undefined;
    const goal = parseNumber(trimmed);
    return goal !== undefined && goal === settings().goal;
  };
  const goalText = () => {
    const draft = goalDraft();
    return draft !== undefined && (goalFocused() || storesGoal(draft))
      ? draft
      : (settings().goal?.toString() ?? '');
  };
  const goalError = () => {
    const text = goalText().trim();
    const goal = parseNumber(text);
    return text !== '' && (goal === undefined || goal < 0);
  };
  const setGoal = (text: string) => {
    setGoalDraft(text);
    const goal = parseNumber(text.trim());
    if (text.trim() === '') setSettings(Struct.omit(settings(), ['goal']));
    else if (goal !== undefined && goal >= 0) update({ goal });
  };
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
            <div class="space-y-3">
              <section aria-label="Star gain" class="grid grid-cols-2 gap-2">
                <Rates label="Online" icon="wifi" rates={current().online} />
                <Rates
                  label="Offline"
                  icon="wifi-off"
                  rates={current().offline}
                />
              </section>
              <Show when={current().goalHours}>
                {(hours) => (
                  <section
                    aria-label="Time to goal"
                    class="flex items-center gap-3 rounded-lg border border-neutral-200 px-3 py-2 text-sm dark:border-neutral-800"
                  >
                    <Icon name="target" class={accentIcon} />
                    <span class="flex items-center gap-1">
                      <Icon name="wifi" class="size-3.5 text-neutral-500" />
                      <span class="sr-only">Online</span>
                      <span class="font-semibold tabular-nums">
                        {duration(hours().online)}
                      </span>
                    </span>
                    <span class="flex items-center gap-1">
                      <Icon name="wifi-off" class="size-3.5 text-neutral-500" />
                      <span class="sr-only">Offline</span>
                      <span class="font-semibold tabular-nums">
                        {duration(hours().offline)}
                      </span>
                    </span>
                  </section>
                )}
              </Show>
            </div>
            <div class="grid gap-3 @sm:grid-cols-2">
              <Field icon="telescope" label="Star">
                <select
                  class={field}
                  onChange={(event) => {
                    update({ star: event.currentTarget.value });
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
              <Field icon="target" label="Star goal">
                <input
                  type="text"
                  inputmode="decimal"
                  placeholder="e.g. 1.5m"
                  aria-invalid={goalError() ? 'true' : 'false'}
                  class={field}
                  value={goalText()}
                  onFocus={() => {
                    const draft = goalDraft();
                    if (draft !== undefined && !storesGoal(draft)) {
                      setGoalDraft(undefined);
                    }
                    setGoalFocused(true);
                  }}
                  onBlur={() => setGoalFocused(false)}
                  onInput={(event) => {
                    setGoal(event.currentTarget.value);
                  }}
                />
              </Field>
              <Show when={modes(current()).length > 1}>
                <fieldset class="space-y-1 @sm:col-span-2">
                  <legend class={fieldLabel}>
                    <Icon name="wifi-off" class="size-4 text-neutral-500" />
                    Offline mode
                  </legend>
                  <div class="flex rounded-md border border-neutral-300 p-0.5 dark:border-neutral-700">
                    <For each={modes(current())}>
                      {(mode) => (
                        <label class="relative flex h-8 flex-1 cursor-pointer items-center justify-center rounded text-sm transition-colors duration-150 ease-ui has-checked:bg-fuchsia-700 has-checked:text-white has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-fuchsia-500">
                          <input
                            type="radio"
                            class="absolute inset-0 cursor-pointer appearance-none rounded focus-visible:outline-none"
                            name={followName}
                            checked={current().following === mode}
                            onChange={() => {
                              update({ following: mode });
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
                  onSave={(highestFloor) =>
                    setSettings(
                      highestFloor === undefined
                        ? Struct.omit(settings(), ['highestFloor'])
                        : { ...settings(), highestFloor },
                    )
                  }
                />
              </Show>
            </div>
          </div>
        )}
      </Match>
    </Switch>
  );
}
