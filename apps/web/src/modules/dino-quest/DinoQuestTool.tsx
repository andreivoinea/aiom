import {
  type BuildRate,
  type BunsTier,
  dinoQuest,
  dinoQuestDefaults,
  dinoQuestPlan,
  dinoQuestRank,
  maxDinoQuestReadings,
  DinoQuestSettings,
  parseNumber,
  petQuestRankXp,
  bunsQuestRequirementMultiplier,
  type QuestReading,
  type QuestTarget,
} from '@aiom/engine';
import {
  createMemo,
  createSignal,
  createUniqueId,
  For,
  Show,
  useContext,
} from 'solid-js';
import { Icon } from '../../icons/Icon';
import { readProfile } from '../../user/profile';
import { UserContext } from '../../user/store';
import { useToolSettings } from '../../user/toolSettings';
import { hasNewerData } from '../../user/userDoc';
import { alert, Field, field, muted } from '../fields';
import { formatAmount, formatDuration } from '../format';
import { Segmented } from '../Segmented';

const buns = ['none', 'standard', 'gilded', 'polychrome'] as const;
const bunsLabel: Record<BunsTier, string> = {
  none: 'None',
  standard: 'Card',
  gilded: 'Gilded',
  polychrome: 'Poly',
};

const th = 'py-1.5 font-medium';
const num = 'py-1.5 pl-2 text-right tabular-nums';
const head = 'text-xs text-neutral-500 dark:text-neutral-400';
const rows = 'divide-y divide-neutral-200 dark:divide-neutral-800';
const button =
  'inline-flex h-9 items-center justify-center gap-1.5 rounded-md bg-fuchsia-700 px-3 text-sm font-medium text-white transition-colors duration-150 ease-ui hover:bg-fuchsia-800 disabled:opacity-60';

const when = (at: number) =>
  new Date(at).toLocaleString(undefined, {
    dateStyle: 'short',
    timeStyle: 'short',
  });

const buildName = (build: string) => (build === '' ? 'No name' : build);

/** Time to earn `xp` at `rate`. */
const eta = (xp: number, rate: BuildRate) => {
  if (xp === 0) return 'Done';
  return rate.xpPerHour === 0 ? 'No gain' : formatDuration(xp / rate.xpPerHour);
};

/** Dino quest XP per arch build, and the time each build takes to the next ranks. */
export function DinoQuestTool() {
  const user = useContext(UserContext);
  const [settings, setSettings] = useToolSettings(
    'dino-quest',
    DinoQuestSettings,
    dinoQuestDefaults,
  );
  const locked = () => hasNewerData(user.doc);
  const plan = createMemo(() => dinoQuestPlan(settings()));
  const exportRank = createMemo(() => {
    const view = readProfile(user.doc.profile);
    const stats =
      view.kind === 'loaded' ? view.loaded.export?.stats : undefined;
    return stats === undefined ? undefined : dinoQuestRank(stats);
  });
  const update = (change: Partial<DinoQuestSettings>) =>
    setSettings({ ...settings(), ...change });
  const builds = createMemo(() => [
    ...new Set(settings().readings.map(({ build }) => build)),
  ]);
  return (
    <div class="grid gap-4 @3xl:grid-cols-[18rem_minmax(0,36rem)] @3xl:items-start @3xl:gap-8">
      <fieldset disabled={locked()} class="min-w-0 space-y-3">
        <Segmented
          icon="game:pet-dino"
          label="Buns misc card"
          values={buns}
          labels={bunsLabel}
          value={settings().buns}
          onSelect={(tier) => update({ buns: tier })}
        />
        <ReadingForm
          rank={plan()?.latest.rank ?? exportRank() ?? 0}
          build={plan()?.latest.build ?? ''}
          builds={builds()}
          full={settings().readings.length >= maxDinoQuestReadings}
          buns={settings().buns}
          onLog={(reading) =>
            update({ readings: [...settings().readings, reading] })
          }
        />
        <p class={muted}>
          1 quest XP per stage cleared from stage 110. Log a reading, then
          another after a few hours on the same build. A new build name starts a
          new rate.
        </p>
      </fieldset>
      <div class="min-w-0 space-y-4">
        <Show when={plan()} fallback={<p class={muted}>No readings yet.</p>}>
          {(current) => (
            <>
              <p class="text-sm">
                Rank{' '}
                <span class="font-semibold tabular-nums">
                  {current().latest.rank}
                </span>
                <Show when={current().need}>
                  {(need) => (
                    <span class="tabular-nums">
                      {' · '}
                      {formatAmount(current().latest.xp)} /{' '}
                      {formatAmount(need())} XP
                    </span>
                  )}
                </Show>
              </p>
              <Targets targets={current().targets} rates={current().rates} />
              <Readings
                readings={settings().readings}
                locked={locked()}
                onDelete={(at) =>
                  update({
                    readings: settings().readings.filter((r) => r.at !== at),
                  })
                }
              />
            </>
          )}
        </Show>
      </div>
    </div>
  );
}

/** Rank, XP and build as read in-game, saved with the time of saving. */
function ReadingForm(props: {
  rank: number;
  build: string;
  builds: readonly string[];
  buns: BunsTier;
  /** At the reading cap: nothing more is saved. */
  full: boolean;
  /** False when the reading wasn't saved. */
  onLog: (reading: QuestReading) => boolean;
}) {
  const listId = createUniqueId();
  const [rank, setRank] = createSignal<string>();
  const [xp, setXp] = createSignal('');
  const [build, setBuild] = createSignal<string>();
  const [refused, setRefused] = createSignal(false);
  const rankText = () => rank() ?? String(props.rank);
  const buildText = () => build() ?? props.build;
  const reading = createMemo(() => {
    const r = Number(rankText());
    const x = parseNumber(xp());
    if (!Number.isInteger(r) || r < 0 || r > dinoQuest.maxRank)
      return `Rank is a whole number from 0 to ${String(dinoQuest.maxRank)}.`;
    if (x === undefined || x < 0) return 'XP is a number, e.g. 19900.';
    if (r < dinoQuest.maxRank) {
      const need = petQuestRankXp(
        dinoQuest,
        r,
        bunsQuestRequirementMultiplier(props.buns),
      );
      if (x >= need) return `Rank ${String(r)} needs ${formatAmount(need)}.`;
    }
    if (buildText().length > 40) return 'Build name: at most 40 characters.';
    if (props.full)
      return `${String(maxDinoQuestReadings)} readings saved: delete old ones to log more.`;
    return { rank: r, xp: x === 0 ? 0 : x, build: buildText().trim() };
  });
  const hint = () => {
    const current = reading();
    if (refused()) return "This reading can't be saved.";
    return typeof current === 'string' && (props.full || xp().trim() !== '')
      ? current
      : undefined;
  };
  return (
    <form
      class="space-y-2"
      onSubmit={(event) => {
        event.preventDefault();
        const current = reading();
        if (typeof current === 'string') return;
        if (!props.onLog({ ...current, at: Date.now() })) {
          setRefused(true);
          return;
        }
        setXp('');
        setRank(undefined);
        setBuild(undefined);
      }}
    >
      <div class="grid grid-cols-[5rem_minmax(0,1fr)] gap-2">
        <Field label="Rank">
          <input
            type="text"
            inputmode="numeric"
            autocomplete="off"
            class={field}
            value={rankText()}
            onInput={(event) => {
              setRank(event.currentTarget.value);
              setRefused(false);
            }}
          />
        </Field>
        <Field label="Quest XP">
          <input
            type="text"
            autocomplete="off"
            placeholder="e.g. 19900"
            aria-invalid={hint() === undefined ? 'false' : 'true'}
            class={field}
            value={xp()}
            onInput={(event) => {
              setXp(event.currentTarget.value);
              setRefused(false);
            }}
          />
        </Field>
      </div>
      <Field label="Build">
        <input
          type="text"
          autocomplete="off"
          placeholder="e.g. 30 Luck 55 Str 10 Agi"
          list={listId}
          class={field}
          value={buildText()}
          onInput={(event) => {
            setBuild(event.currentTarget.value);
            setRefused(false);
          }}
        />
        <datalist id={listId}>
          <For each={props.builds}>{(name) => <option value={name} />}</For>
        </datalist>
      </Field>
      <Show when={hint()}>
        {(text) => (
          <p role="alert" class={alert}>
            {text()}
          </p>
        )}
      </Show>
      <button
        type="submit"
        class={button}
        disabled={typeof reading() === 'string'}
      >
        <Icon name="plus" class="size-4" />
        Log reading
      </button>
    </form>
  );
}

/** XP left to each rank, and each build's rate and time to it. */
function Targets(props: {
  targets: readonly QuestTarget[];
  rates: readonly BuildRate[];
}) {
  return (
    <Show
      when={props.targets.length > 0}
      fallback={<p class={muted}>At the rank cap.</p>}
    >
      <div class="overflow-x-auto">
        <table aria-label="Time to rank" class="w-full text-sm">
          <thead class={head}>
            <tr>
              <th scope="col" class={`${th} text-left`}>
                Build
              </th>
              <th scope="col" class={`${num} font-medium`}>
                XP/day
              </th>
              <For each={props.targets}>
                {(target) => (
                  <th scope="col" class={`${num} font-medium`}>
                    Rank {target.rank}
                  </th>
                )}
              </For>
            </tr>
          </thead>
          <tbody class={rows}>
            <tr>
              <th scope="row" class="py-1.5 text-left font-normal">
                XP left
              </th>
              <td class={num} />
              <For each={props.targets}>
                {(target) => <td class={num}>{formatAmount(target.xpLeft)}</td>}
              </For>
            </tr>
            <For each={props.rates}>
              {(rate) => (
                <tr>
                  <th scope="row" class="py-1.5 text-left font-normal">
                    {buildName(rate.build)}
                    <span class={`block text-xs ${head}`}>
                      {formatDuration(rate.hours)} measured
                    </span>
                  </th>
                  <td class={num}>{formatAmount(rate.xpPerHour * 24)}</td>
                  <For each={props.targets}>
                    {(target) => (
                      <td class={num}>{eta(target.xpLeft, rate)}</td>
                    )}
                  </For>
                </tr>
              )}
            </For>
          </tbody>
        </table>
      </div>
      <Show when={props.rates.length === 0}>
        <p class={muted}>Log a second reading to see your rate.</p>
      </Show>
    </Show>
  );
}

/** The saved readings, newest first, each removable. */
function Readings(props: {
  readings: readonly QuestReading[];
  locked: boolean;
  /** False when the change wasn't saved. */
  onDelete: (at: number) => boolean;
}) {
  const newest = () => [...props.readings].sort((a, b) => b.at - a.at);
  return (
    <details>
      <summary class="cursor-pointer text-sm font-medium">
        Readings ({props.readings.length})
      </summary>
      <table aria-label="Readings" class="mt-2 w-full text-sm">
        <thead class={head}>
          <tr>
            <th scope="col" class={`${th} text-left`}>
              When
            </th>
            <th scope="col" class={`${num} font-medium`}>
              Rank
            </th>
            <th scope="col" class={`${num} font-medium`}>
              XP
            </th>
            <th scope="col" class={`${th} pl-2 text-left`}>
              Build
            </th>
            <th scope="col">
              <span class="sr-only">Delete</span>
            </th>
          </tr>
        </thead>
        <tbody class={rows}>
          <For each={newest()} keyed={(reading) => reading.at}>
            {(reading) => (
              <tr>
                <td class="py-1.5 tabular-nums">{when(reading().at)}</td>
                <td class={num}>{reading().rank}</td>
                <td class={num}>{formatAmount(reading().xp)}</td>
                <td class="py-1.5 pl-2">{buildName(reading().build)}</td>
                <td class="py-1.5 pl-2 text-right">
                  <button
                    type="button"
                    disabled={props.locked}
                    aria-label={`Delete reading of ${when(reading().at)}`}
                    class="inline-flex size-6 items-center justify-center rounded text-neutral-500 hover:text-red-700 disabled:opacity-60 dark:hover:text-red-400"
                    onClick={() => props.onDelete(reading().at)}
                  >
                    <Icon name="minus" class="size-4" />
                  </button>
                </td>
              </tr>
            )}
          </For>
        </tbody>
      </table>
    </details>
  );
}
