import {
  hoursToGoal,
  offlineHours,
  parseNumber,
  readStarGainInputs,
  type StarFollowing,
  type StarGainAssumption,
  type StarGainEstimate,
  type StarGainStats,
  starGainEstimate,
  starGainExcluded,
  statDefinitions,
  timedBuffs,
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
import { formatAmount, formatDuration, formatShare } from '../format';

const muted = 'text-sm text-neutral-600 dark:text-neutral-400';
const card =
  'space-y-3 rounded-lg border border-neutral-200 bg-white p-4 dark:border-neutral-800 dark:bg-neutral-900';
const cell = 'px-3 py-1.5 text-right tabular-nums';
const field =
  'w-full rounded-md border border-neutral-300 bg-white px-2 py-1 text-sm sm:w-48 dark:border-neutral-700 dark:bg-neutral-950';

const labels = new Map(statDefinitions.map((d) => [d.id, d.label]));
const label = (id: string) => labels.get(id) ?? id;
const buffNames = new Map(timedBuffs.map((b) => [b.id, b.name]));
const buffName = (id: string) => buffNames.get(id) ?? id;

type Mode = 'online' | 'offline';
const modes: readonly Mode[] = ['online', 'offline'];
const modeLabel = { online: 'Online', offline: 'Offline' } as const;

const followings: readonly StarFollowing[] = ['none', 'follow', 'wish'];
const followingLabel = {
  none: 'No follow',
  follow: 'Follow',
  wish: 'Wish',
} as const;
const followSource = {
  skill_tree_nodes_array: "your export's skill tree",
  follow_stars_unlocked: `${label('follow_stars_unlocked')} on your user page`,
} as const;
const floorCounts: readonly number[] = [5, 4, 3, 2, 1];

/** What each assumption means for the player, worded from their stats. */
const assumptionText: Record<
  StarGainAssumption,
  (current: { inputs: StarGainStats; estimate: StarGainEstimate }) => string
> = {
  'rates-as-given': () =>
    "Your export's rates hold on the star's floor the whole time: Game Speed Multiplier, Star Spawn Rate, Super Star Spawn Multiplier, the double, triple, Super Star triple and 10x chances, and Star Auto Catch Chance. Your export's Game Speed Multiplier keeps the speed penalty of the world you export on (World 3: × 0.7, unless the Fishing upgrade Remove World 3 -30% Game Speed Mod removed it), so export on the star's world. Buffs you ticked as running when you exported are taken out: a multiplier buff is divided out, and 100% Star Auto-Catch's +100 percentage points are subtracted, not divided. A buff you ticked and also marked permanent stays as exported. Buffs you marked permanent but didn't tick are put back in, so if you imported with nothing ticked, every permanent buff is put back in. An import from before the checklist recorded no ticks at all: then your permanent buffs count as running when you exported, and nothing is taken out or put back. Effects already in your export stay in unless you ticked that buff.",
  'buff-factors': ({ inputs }) => {
    const names = (inputs.unprovenBuffs ?? []).map(buffName);
    return `These buffs are taken out or put back in at exactly the amount in their name, which isn't checked in-game yet: ${names.join(', ')}.`;
  },
  'all-floors-unlocked': () =>
    "All 5 of the star's floors are unlocked. Following loses a fifth of the offline gain for each one that isn't: set Star floors unlocked if you have fewer.",
  'chance-cap': () =>
    'A double, triple or Super Star chance above 100% counts as 100%.',
  'spawn-chance-uncapped': () =>
    'A spawn chance above 100% gives more than one spawn per clear.',
  'super-stars-offline': () =>
    'Super Stars take the same offline factors as stars.',
};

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
  const ticksConflicts = () => {
    const current = read();
    return current !== undefined && 'ticksConflicts' in current
      ? current.ticksConflicts
      : undefined;
  };
  const missing = () => {
    const current = read();
    return current !== undefined && 'missing' in current
      ? current.missing
      : undefined;
  };
  const tooLarge = () => {
    const current = read();
    return current !== undefined && 'tooLarge' in current
      ? current.tooLarge
      : undefined;
  };
  const [choice, setChoice] = createSignal<StarFollowing>('none');
  const [unlockedFloors, setUnlockedFloors] = createSignal<number>();
  const followName = createUniqueId();
  const ready = createMemo(() => {
    const current = read();
    if (current === undefined || !('inputs' in current)) return undefined;
    const following =
      choice() === 'follow' && !current.followUnlocked ? 'none' : choice();
    return {
      ...current,
      following,
      estimate: starGainEstimate({
        ...current.inputs,
        following,
        unlockedFloors: unlockedFloors(),
      }),
    };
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
        <Match when={ticksConflicts()}>
          {(conflicts) => (
            <div class="space-y-1">
              <p>The buffs you ticked as running at export don't fit it:</p>
              <ul class="list-disc pl-5 text-sm">
                <For each={conflicts()}>
                  {(conflict) => (
                    <li>
                      Your export's {label(conflict.stat)} is too low for{' '}
                      {conflict.buffs.map(buffName).join(', ')} to have been
                      running.
                    </li>
                  )}
                </For>
              </ul>
              <p>
                Import your export again on your <UserPageLink /> with the right
                buffs ticked.
              </p>
            </div>
          )}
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
        <Match when={tooLarge()}>
          {(ids) => (
            <div class="space-y-1">
              <p>
                Your stats give more stars than this tool can count. One of
                these is far too large; check it on your <UserPageLink />:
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
                <fieldset class="flex flex-wrap gap-x-4 gap-y-1 text-sm">
                  <legend class="mb-1 font-medium">Offline, you</legend>
                  <For each={followings}>
                    {(option) => (
                      <label class="flex items-center gap-1">
                        <input
                          type="radio"
                          name={followName}
                          checked={current().following === option}
                          disabled={
                            option === 'follow' && !current().followUnlocked
                          }
                          onChange={() => {
                            setChoice(option);
                          }}
                        />
                        {followingLabel[option]}
                      </label>
                    )}
                  </For>
                </fieldset>
                <Show when={!current().followUnlocked}>
                  <p class={muted}>
                    Follow needs Ctrl+F 'Stars', and{' '}
                    {followSource[current().followFrom]} says it isn't unlocked.
                  </p>
                </Show>
                <Show when={current().following === 'follow'}>
                  <label class="block space-y-1">
                    <span class="block text-sm font-medium">
                      Star floors unlocked
                    </span>
                    <select
                      class={field}
                      onChange={(event) => {
                        setUnlockedFloors(Number(event.currentTarget.value));
                      }}
                    >
                      <For each={floorCounts}>
                        {(count) => (
                          <option
                            value={count}
                            selected={(unlockedFloors() ?? 5) === count}
                          >
                            {count} of 5
                          </option>
                        )}
                      </For>
                    </select>
                  </label>
                </Show>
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
                <p class={muted}>
                  Stars and Super Stars caught per hour, before the multipliers
                  under Not included.
                </p>
                <Show when={current().estimate.autoCatch < 1}>
                  <p class={muted}>
                    Online counts auto-caught stars. At 100% catch, the estimate
                    is {formatAmount(current().estimate.spawned.stars)} stars
                    and {formatAmount(current().estimate.spawned.superStars)}{' '}
                    Super Stars an hour in total.
                  </p>
                </Show>
              </section>

              <section aria-label="Assumptions" class={card}>
                <h2 class="font-medium">Assumptions</h2>
                <p class={muted}>
                  The wiki doesn't say these, so the numbers above assume them:
                </p>
                <ul class="list-disc space-y-0.5 pl-5 text-sm">
                  <For each={current().estimate.assumptions}>
                    {(id) => <li>{assumptionText[id](current())}</li>}
                  </For>
                </ul>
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
                    Floors: {formatAmount(current().inputs.floorsPerMinute)} a
                    minute at 1x × 60 ×{' '}
                    {formatAmount(current().inputs.gameSpeed)}x game speed ={' '}
                    {formatAmount(current().estimate.floorsPerHour)} an hour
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
                    Offline: × {formatAmount(current().estimate.offlineFactor)}{' '}
                    × {formatAmount(current().estimate.followShare)} (
                    {followingLabel[current().following]})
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
                <p class={muted}>Also left out:</p>
                <ul class={['list-disc space-y-0.5 pl-5', muted]}>
                  <li>
                    Other stars on your floor: offline with No follow, you also
                    gain the other stars that can spawn there.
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
