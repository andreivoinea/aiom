import {
  lootbugAdvice,
  lootbugAdvisorManualStats,
  lootbugAdvisorRefusal,
  lootbugBuffCountsBlueCowsOnly,
  lootbugBuffIsTimed,
  type LootbugEstimateGap,
  type LootbugOption,
  type LootbugUnusableStats,
  readLootbugAdvisorInputs,
  statDefinitions,
  type StatValue,
} from '@aiom/engine';
import {
  createMemo,
  createSignal,
  For,
  Match,
  Show,
  Switch,
  useContext,
} from 'solid-js';
import { Icon, type IconName } from '../../icons/Icon';
import { readProfile } from '../../user/profile';
import { UserContext } from '../../user/store';
import { formatAmount } from '../format';
import { ManualStatField } from '../ManualStatField';

const muted = 'text-neutral-500 dark:text-neutral-400';
const num = 'py-1.5 pl-2 text-right tabular-nums';

const labels = new Map(statDefinitions.map((d) => [d.id, d.label]));
const label = (id: string) => labels.get(id) ?? id;

/** A net gain with its sign: `+128`, `-3`. */
const formatNet = (net: number) =>
  net > 0 ? `+${formatAmount(net)}` : formatAmount(net);

/** Each gem buff's game art, by option id; one without falls back to a Lucide icon. */
const buffArt: Readonly<Partial<Record<string, IconName>>> = {
  gem_item_chest: 'game:item-chest',
  gem_relic_chest: 'game:relic-chest',
  gem_cherry_bomb: 'game:cherry-bomb',
  gem_2x_ore_income: 'game:ore-income',
  gem_3x_vein_spawn_rate: 'game:vein-spawn-rate',
  gem_2x_game_speed: 'game:game-speed',
  gem_10x_bomb_recharge: 'game:bomb-recharge',
  gem_2x_star_spawn_rate: 'game:star-spawn-rate',
  gem_100_percent_auto_catch: 'game:auto-catch',
  gem_archaeology_banked_seconds: 'game:archaeology',
  gem_fishing_ticks: 'game:fishing-ticks',
};

/** The icon and accessible label of a buff whose gems back aren't shown. */
type Dash = readonly [IconName, string];

const notComputedDash = {
  'no-gems': ['ban', 'No gems'],
  'bomb-shots': ['bomb', 'Gems only through bomb shots: not computed'],
} as const satisfies Record<string, Dash>;

const unknownDash: Dash = ['circle-alert', 'Not computed'];

const gapDash = (gap: LootbugEstimateGap | undefined): Dash => {
  if (gap === undefined) return unknownDash;
  if ('tooLarge' in gap) return ['chevrons-up', 'Too large to count'];
  if (gap.invalid.length > 0)
    return ['circle-alert', 'Export value out of range'];
  return ['pencil', 'Needs your input'];
};

/** The tool's reason it can't use a value of stat `id`, shown at its field. */
const checkFor = (id: string) => (value: StatValue) => {
  const range = lootbugAdvisorRefusal(id, value);
  return range === undefined ? undefined : `Must be ${range}.`;
};

const permanentLabel = {
  buff: 'Permanent: adds time you never reach',
  'blue-cows': 'Permanent 2x Game Speed: Blue Cows add time you never reach',
} as const;

const Alert = (props: { children: string; ids: readonly string[] }) => (
  <Show when={props.ids.length > 0}>
    <p role="alert" class="flex gap-1.5 text-sm text-red-700 dark:text-red-400">
      <Icon name="circle-alert" class="mt-0.5 size-4" />
      <span>
        {props.children} {props.ids.map(label).join(', ')}.
      </span>
    </p>
  </Show>
);

/** What each lootbug gem buff costs the player, and the gems it brings back. */
export function LootbugAdvisorTool() {
  const user = useContext(UserContext);
  const view = createMemo(() => readProfile(user.doc.profile));
  const loaded = () => {
    const current = view();
    return current.kind === 'loaded' ? current.loaded : undefined;
  };
  const read = createMemo(() => {
    const profile = loaded();
    if (profile === undefined) return undefined;
    const result = readLootbugAdvisorInputs(profile);
    const gaps: readonly LootbugEstimateGap[] =
      'inputs' in result ? Object.values(result.gaps) : [result];
    const unusable = gaps.filter(
      (gap): gap is LootbugUnusableStats => !('tooLarge' in gap),
    );
    return {
      result,
      asked: lootbugAdvisorManualStats(profile),
      needsInput: unusable.some((gap) => gap.missing.length > 0),
      invalid: [...new Set(unusable.flatMap((gap) => gap.invalid))],
      tooLarge: [
        ...new Set(
          gaps.flatMap((gap) => ('tooLarge' in gap ? gap.tooLarge : [])),
        ),
      ],
    };
  });
  const options = createMemo(() => {
    const current = read()?.result;
    if (current === undefined || !('inputs' in current)) return undefined;
    return lootbugAdvice(current.inputs).options.map((option) => ({
      option,
      dash: dashOf(option, current.gaps),
    }));
  });
  return (
    <Switch>
      <Match when={view().kind === 'invalid'}>
        <p role="alert" class="text-sm text-red-700 dark:text-red-400">
          Saved stats unreadable. Check your{' '}
          <a href="/me" class="text-link">
            user page
          </a>
          .
        </p>
      </Match>
      <Match when={view().kind === 'empty'}>
        <p class="text-sm">
          <a href="/me" class="text-link">
            Import your stats
          </a>{' '}
          to see lootbug prices.
        </p>
      </Match>
      <Match when={read()}>
        {(current) => (
          <div class="flex flex-col gap-4 @3xl:grid @3xl:grid-cols-[minmax(0,36rem)_18rem] @3xl:items-start @3xl:gap-8">
            <Show when={options()}>
              {(rows) => (
                <table aria-label="Gem buffs" class="w-full text-sm">
                  <thead class={`text-xs ${muted}`}>
                    <tr>
                      <th scope="col" class="py-1.5 text-left font-medium">
                        Buff
                      </th>
                      <th scope="col" class={`${num} font-medium`}>
                        Price
                      </th>
                      <th scope="col" class={`${num} font-medium`}>
                        Back
                      </th>
                      <th scope="col" class={`${num} font-medium`}>
                        Net
                      </th>
                    </tr>
                  </thead>
                  <tbody class="divide-y divide-neutral-200 dark:divide-neutral-800">
                    {/* By id: a save updates the rows in place, so a click on a mark lands. */}
                    <For each={rows()} keyed={(row) => row.option.id}>
                      {(row) => (
                        <OptionRow option={row().option} dash={row().dash} />
                      )}
                    </For>
                  </tbody>
                </table>
              )}
            </Show>
            {/* Inputs first while one is missing: the card shows them before the table. */}
            <div
              class={[
                'space-y-3',
                current().needsInput && 'order-first @3xl:order-none',
              ]}
            >
              <Alert ids={current().invalid}>
                Out of range in your export:
              </Alert>
              <Alert ids={current().tooLarge}>Too large to count:</Alert>
              <For each={current().asked}>
                {(id) => (
                  <ManualStatField
                    id={id}
                    check={checkFor(id)}
                    {...(id.startsWith('permanent_')
                      ? { icon: 'infinity' as const }
                      : {})}
                  />
                )}
              </For>
            </div>
          </div>
        )}
      </Match>
    </Switch>
  );
}

/** Why an option has no gems back: its estimate's gap, or the reason it isn't computed. */
const dashOf = (
  option: LootbugOption,
  gaps: Partial<Readonly<Record<string, LootbugEstimateGap>>>,
): Dash | undefined => {
  const { gems } = option;
  if ('notComputed' in gems) return notComputedDash[gems.notComputed];
  if ('unestimated' in gems) return gapDash(gaps[gems.unestimated]);
  return undefined;
};

/** Item Chests' gems back count only their Blue Cows (D48). */
const blueCowsOnly = 'Counts Blue Cows only';

/**
 * A mark that explains itself: its icon, and a tap or click shows `label` as text, since touch
 * screens have no hover. `dash` marks a missing number: a trailing `—`, the text right-aligned.
 * Otherwise the text takes its own line after the marks of a wrapping flex row.
 */
function Reason(props: {
  icon: IconName;
  label: string;
  dash?: boolean;
  class?: string;
}) {
  const [open, setOpen] = createSignal(false);
  return (
    <>
      <button
        type="button"
        // Focus moves at the click, not the press: leaving a field saves it, and a save can move
        // the table (inputs first while one is missing) between press and release.
        onMouseDown={(event) => {
          event.preventDefault();
        }}
        onClick={(event) => {
          setOpen((shown) => !shown);
          event.currentTarget.focus();
        }}
        class={[
          '-my-0.5 inline-flex min-h-6 min-w-6 items-center justify-center transition-colors duration-150 ease-ui motion-reduce:transition-none',
          props.class,
        ]}
      >
        <span
          role="img"
          aria-label={props.label}
          title={props.label}
          class="inline-flex items-center gap-1"
        >
          <Icon
            name={props.icon}
            class={props.icon === 'infinity' ? 'size-4' : 'size-3.5'}
          />
          {props.dash === true ? '—' : ''}
        </span>
      </button>
      <Show when={open()}>
        <span
          aria-hidden="true"
          class={[
            'block animate-fade text-xs',
            props.dash === true
              ? 'ml-auto max-w-44'
              : `order-last basis-full ${muted}`,
          ]}
        >
          {props.label}
        </span>
      </Show>
    </>
  );
}

/** A quiet mark turns to full text colour on hover. */
const hoverStrong = 'hover:text-neutral-900 dark:hover:text-neutral-100';

function OptionRow(props: { option: LootbugOption; dash: Dash | undefined }) {
  const back = () => {
    const { gems } = props.option;
    return 'back' in gems ? gems : undefined;
  };
  return (
    <tr>
      <th scope="row" class="py-1.5 text-left font-normal">
        <span class="flex flex-wrap items-center gap-x-2">
          {/* One flex item, so a long name wraps beside its icon, not under it. */}
          <span class="flex min-w-0 items-center gap-x-2">
            <Icon
              name={
                buffArt[props.option.id] ??
                (lootbugBuffIsTimed(props.option.id)
                  ? 'hourglass'
                  : 'package-open')
              }
              class={`size-4 ${muted}`}
            />
            <span>{props.option.name}</span>
          </span>
          <Show when={lootbugBuffCountsBlueCowsOnly(props.option.id)}>
            <Reason
              icon="funnel"
              label={blueCowsOnly}
              class={`${muted} ${hoverStrong}`}
            />
          </Show>
          <Show when={props.option.permanent}>
            {(permanent) => (
              <Reason
                icon="infinity"
                label={permanentLabel[permanent()]}
                class="text-fuchsia-700 drop-shadow-glow dark:text-fuchsia-400"
              />
            )}
          </Show>
        </span>
      </th>
      <td class={num}>{formatAmount(props.option.price)}</td>
      <Show
        when={back()}
        fallback={
          <td colspan={2} class={`${num} ${muted}`}>
            <Reason
              icon={(props.dash ?? unknownDash)[0]}
              label={(props.dash ?? unknownDash)[1]}
              dash
              class={hoverStrong}
            />
          </td>
        }
      >
        {(gems) => (
          <>
            <td class={num}>{formatAmount(gems().back)}</td>
            <td
              class={[
                num,
                gems().net > 0
                  ? 'font-medium text-fuchsia-700 dark:text-fuchsia-400'
                  : muted,
              ]}
            >
              {formatNet(gems().net)}
            </td>
          </>
        )}
      </Show>
    </tr>
  );
}
