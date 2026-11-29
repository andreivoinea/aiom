import {
  hoursToGoal,
  offlineHours,
  parseNumber,
  readStarGainInputs,
  starGainEstimate,
  starGainExcluded,
  statDefinitions,
} from '@aiom/engine';
import {
  createMemo,
  createSignal,
  createUniqueId,
  For,
  Match,
  Show,
  Switch,
  useContext,
} from 'solid-js';
import { readProfile, statsOf } from '../../user/profile';
import { UserContext } from '../../user/store';
import { formatAmount, formatDuration, formatShare } from './format';

const muted = 'text-sm text-slate-600 dark:text-slate-400';
const card =
  'space-y-3 rounded-lg border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900';
const cell = 'px-3 py-1.5 text-right tabular-nums';
const field =
  'w-full rounded-md border border-slate-300 bg-white px-2 py-1 text-sm sm:w-48 dark:border-slate-700 dark:bg-slate-950';

const labels = new Map(statDefinitions.map((d) => [d.id, d.label]));
const label = (id: string) => labels.get(id) ?? id;

type Mode = 'online' | 'offline';
const modes: readonly Mode[] = ['online', 'offline'];
const modeLabel = { online: 'Online', offline: 'Offline' } as const;

const followSource = {
  skill_tree_nodes_array: "Ctrl+F 'Stars' in your export's skill tree",
  follow_stars_unlocked: label('follow_stars_unlocked'),
} as const;

/** Most hours one offline session gives, without and with Founder. */
const offlineCap = {
  standard: offlineHours(Infinity, false),
  founder: offlineHours(Infinity, true),
};

const UserPageLink = () => (
  <a href="/me" class="text-link">
    user page
  </a>
);

/** Stars and Super Stars per hour from the player's stats, and the time to a star goal. */
export function StarGainTool() {
  const user = useContext(UserContext);
  const view = createMemo(() => readProfile(user.doc.profile));
  const read = createMemo(() => {
    const current = view();
    return current.kind === 'loaded'
      ? readStarGainInputs(current.loaded)
      : undefined;
  });
  const missing = () => {
    const current = read();
    return current !== undefined && 'missing' in current
      ? current.missing
      : undefined;
  };
  const ready = createMemo(() => {
    const current = read();
    return current !== undefined && 'inputs' in current
      ? { ...current, estimate: starGainEstimate(current.inputs) }
      : undefined;
  });
  const excluded = createMemo(() => {
    const stats = statsOf(view()) ?? {};
    return starGainExcluded.map((id) => {
      const stat = stats[id];
      const value =
        stat === undefined || stat.source === 'missing'
          ? undefined
          : stat.value;
      return {
        label: label(id),
        value: typeof value === 'number' ? formatAmount(value) : '—',
      };
    });
  });
  const [goalText, setGoalText] = createSignal('');
  const [mode, setMode] = createSignal<Mode>('offline');
  const modeName = createUniqueId();
  const goalTime = () => {
    const current = ready();
    const text = goalText().trim();
    if (current === undefined || text === '') return undefined;
    const goal = parseNumber(text);
    if (goal === undefined || goal < 0) {
      return 'Enter a number of stars, e.g. 5000 or 1.5m.';
    }
    const hours = hoursToGoal(goal, current.estimate[mode()].stars);
    return hours === undefined
      ? `No stars are gained ${mode()}, so the goal is never reached.`
      : `${formatAmount(goal)} stars ${mode()}: ${formatDuration(hours)}.`;
  };
  return (
    <div class="space-y-4">
      <p class={muted}>
        For the one star you farm, from your stats: stars caught per hour, and
        Super Stars per hour.
      </p>
      <Switch>
        <Match when={view().kind === 'invalid'}>
          <p role="alert" class="text-sm text-red-700 dark:text-red-400">
            Your saved stats cannot be read. See your <UserPageLink />.
          </p>
        </Match>
        <Match when={view().kind === 'empty'}>
          <p>
            Import your stats export on your <UserPageLink /> to see your star
            gain.
          </p>
        </Match>
        <Match when={missing()}>
          {(ids) => (
            <div class="space-y-1">
              <p>
                Set these stats on your <UserPageLink /> first:
              </p>
              <ul class="list-disc pl-5 text-sm">
                <For each={ids()}>{(id) => <li>{label(id)}</li>}</For>
              </ul>
            </div>
          )}
        </Match>
        <Match when={ready()}>
          {(current) => (
            <>
              <section aria-label="Star gain" class={card}>
                <table class="text-sm">
                  <thead>
                    <tr>
                      <td />
                      <th scope="col" class={cell}>
                        Stars/h
                      </th>
                      <th scope="col" class={cell}>
                        Super Stars/h
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    <For each={modes}>
                      {(row) => (
                        <tr>
                          <th scope="row" class="pr-3 text-left">
                            {modeLabel[row]}
                          </th>
                          <td class={cell}>
                            {formatAmount(current().estimate[row].stars)}
                          </td>
                          <td class={cell}>
                            {formatAmount(current().estimate[row].superStars)}
                          </td>
                        </tr>
                      )}
                    </For>
                  </tbody>
                </table>
                <Show when={current().estimate.autoCatch < 1}>
                  <p class={muted}>
                    Online counts auto-caught stars. Tapping the others gives up
                    to {formatAmount(current().estimate.spawned.stars)} stars
                    and {formatAmount(current().estimate.spawned.superStars)}{' '}
                    Super Stars an hour.
                  </p>
                </Show>
              </section>

              <section aria-label="Star goal" class={card}>
                <label class="block space-y-1">
                  <span class="block text-sm font-medium">Stars to gain</span>
                  <input
                    type="text"
                    inputmode="decimal"
                    class={field}
                    value={goalText()}
                    onInput={(event) => {
                      setGoalText(event.currentTarget.value);
                    }}
                  />
                </label>
                <fieldset class="flex gap-4 text-sm">
                  <legend class="sr-only">Gained</legend>
                  <For each={modes}>
                    {(option) => (
                      <label class="flex items-center gap-1">
                        <input
                          type="radio"
                          name={modeName}
                          checked={mode() === option}
                          onChange={() => {
                            setMode(option);
                          }}
                        />
                        {modeLabel[option]}
                      </label>
                    )}
                  </For>
                </fieldset>
                <p role="status" class="text-sm">
                  {goalTime()}
                </p>
                <Show when={mode() === 'offline'}>
                  <p class={muted}>
                    Offline gains stop after {String(offlineCap.standard)} hours
                    ({String(offlineCap.founder)} with Founder), so this counts
                    offline time in sessions no longer than that.
                  </p>
                </Show>
              </section>

              <details class={card}>
                <summary class="cursor-pointer font-medium">
                  How it adds up
                </summary>
                <ul class="list-disc space-y-0.5 pl-5 text-sm">
                  <li>
                    Floors: {formatAmount(current().floorsPerMinute)} a minute ×
                    60 × {formatAmount(current().gameSpeed)}x game speed ={' '}
                    {formatAmount(current().inputs.floorsPerHour)} an hour
                  </li>
                  <li>
                    Star spawns: {formatShare(current().estimate.spawnChance)}{' '}
                    of clears = {formatAmount(current().estimate.spawnsPerHour)}{' '}
                    an hour, {formatAmount(current().estimate.starsPerSpawn)}{' '}
                    stars each (double{' '}
                    {formatAmount(current().inputs.doubleSpawnChance)}%, triple{' '}
                    {formatAmount(current().inputs.tripleSpawnChance)}%)
                  </li>
                  <li>
                    Super Star spawns:{' '}
                    {formatShare(current().estimate.superSpawnChance)} of star
                    spawns ={' '}
                    {formatAmount(current().estimate.superSpawnsPerHour)} an
                    hour, {formatAmount(current().estimate.superStarsPerSpawn)}{' '}
                    each (triple{' '}
                    {formatAmount(current().inputs.superTripleChance)}
                    %, 10x {formatAmount(current().inputs.superTenChance)}%)
                  </li>
                  <li>
                    Auto-catch: {formatShare(current().estimate.autoCatch)}
                  </li>
                  <li>
                    Offline: × {formatAmount(current().estimate.offlineFactor)},{' '}
                    {current().inputs.following === 'follow'
                      ? 'following the star'
                      : `not following the star: × ${formatAmount(current().estimate.followShare)}`}{' '}
                    (from {followSource[current().followFrom]})
                  </li>
                </ul>
              </details>

              <section aria-label="Not included" class={card}>
                <h2 class="font-medium">Not included</h2>
                <p class={muted}>
                  These change your star income, but how they stack is not known
                  yet, so the numbers above leave them out:
                </p>
                <ul class="grid gap-x-4 text-sm sm:grid-cols-2">
                  <For each={excluded()}>
                    {(stat) => (
                      <li class="flex justify-between gap-2">
                        <span>{stat.label}</span>
                        <span class="tabular-nums">{stat.value}</span>
                      </li>
                    )}
                  </For>
                </ul>
                <ul class={['list-disc space-y-0.5 pl-5', muted]}>
                  <li>
                    Other stars on your floor: offline without following, you
                    also gain the other stars that can spawn there.
                  </li>
                  <li>
                    Star floors you have not unlocked: following loses a fifth
                    of the star for each.
                  </li>
                  <li>
                    Game speed changes of your floor or world, if your Game
                    Speed Multiplier leaves them out.
                  </li>
                </ul>
              </section>
            </>
          )}
        </Match>
      </Switch>
    </div>
  );
}
