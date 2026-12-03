import {
  bestFloor,
  bestFloorDefaults,
  bestFloorRefusal,
  type BestFloorResult,
  BestFloorSettings,
  type FarmFloor,
  type FarmOre,
  type BombAdvice,
  type FarmTarget,
  statDefinitions,
  type StatValue,
} from '@aiom/engine';
import { createMemo, For, Match, Show, Switch, useContext } from 'solid-js';
import { readProfile } from '../../user/profile';
import { UserContext } from '../../user/store';
import { useToolSettings } from '../../user/toolSettings';
import { hasNewerData } from '../../user/userDoc';
import { alert, Field, field, muted, UserPageLink } from '../fields';
import { Icon } from '../../icons/Icon';
import { formatAmount, formatEffectLine, formatShare } from '../format';
import { ManualStatField } from '../ManualStatField';

/** Floors listed, best first. */
const SHOWN = 10;

const labels = new Map(statDefinitions.map((d) => [d.id, d.label]));
const head = 'py-1.5 text-left font-medium';

const kinds = [
  ['ore', 'Ores and bars'],
  ['vein', 'Veins'],
] as const satisfies readonly (readonly [FarmTarget['kind'], string])[];

const critLabel = { super: 'Super', ultra: 'Ultra', omega: 'Omega' } as const;

/** An ore's modifier as the game writes it: `Ultra crit+ only`, `Golden floor = 50%`. */
const modifierText = ({ modifier }: FarmOre) =>
  modifier === undefined
    ? undefined
    : modifier.kind === 'crit_only'
      ? `${critLabel[modifier.crit]} crit+ only`
      : formatEffectLine(modifier.effect);

/** The Void Drone's state at export, when its portals aren't at full strength. */
const droneNote: Record<BestFloorResult['voidDrone'], string | undefined> = {
  fueled: undefined,
  unfueled: 'Void Drone not fueled at export.',
  off: 'Void Drone not equipped at export.',
};

/** Each bomb's name and the other one's. */
const bombNames: Record<BombAdvice['bomb'], readonly [string, string]> = {
  bomb_of_plenty: ['Bomb of Plenty', 'Transmuter Bomb'],
  transmuter_bomb: ['Transmuter Bomb', 'Bomb of Plenty'],
};

/** The tool's reason it can't use a value of stat `id`, shown at its field. */
const checkFor = (id: string) => (value: StatValue) => {
  const range = bestFloorRefusal(id, value);
  return range === undefined ? undefined : `Must be ${range}.`;
};

const droneText = (floor: FarmFloor) => (floor.portals ? 'On' : 'Off');

function FloorRow(props: { floor: FarmFloor; drone: boolean }) {
  return (
    <tr>
      <th
        scope="row"
        class="py-1.5 pr-3 text-left align-top font-semibold tabular-nums"
      >
        {props.floor.floor}
      </th>
      <td class="py-1.5 align-top">
        <For each={props.floor.ores}>
          {(ore) => (
            <div>
              {ore.name} <span class="tabular-nums">{ore.share}%</span>
              <Show when={modifierText(ore)}>
                {(text) => (
                  <span class="block text-xs text-neutral-600 dark:text-neutral-400">
                    {text()}
                  </span>
                )}
              </Show>
            </div>
          )}
        </For>
      </td>
      <Show when={props.drone}>
        <td
          class={[
            'py-1.5 pl-2 align-top',
            props.floor.portals &&
              'font-medium text-fuchsia-700 dark:text-fuchsia-400',
          ]}
        >
          {droneText(props.floor)}
        </td>
      </Show>
      <td class="py-1.5 pl-2 text-right align-top tabular-nums">
        {formatShare(props.floor.relative)}
      </td>
    </tr>
  );
}

/** The best floor, the better bomb for its bars and the ranking. */
function BestFloors(props: { result: BestFloorResult }) {
  return (
    <div class="space-y-3">
      <p
        role="status"
        aria-label="Best floor"
        class="text-2xl font-semibold tracking-tight tabular-nums"
      >
        <Show when={props.result.floors[0]}>
          {(best) => (
            <>
              Floor {best().floor}{' '}
              <Show when={props.result.voidDrone !== 'off'}>
                <span class="text-sm font-normal text-neutral-600 dark:text-neutral-400">
                  Void Drone {droneText(best()).toLowerCase()}
                </span>
              </Show>
            </>
          )}
        </Show>
      </p>
      <Show when={droneNote[props.result.voidDrone]}>
        {(note) => <p class={muted}>{note()}</p>}
      </Show>
      <Show when={props.result.bomb}>
        {(advice) => (
          <p class="flex items-baseline gap-1.5 text-sm">
            <Icon
              name="bomb"
              class="size-4 shrink-0 self-center text-neutral-500"
            />
            <span>
              Bars:{' '}
              <Show
                when={formatAmount(advice().times) !== '1'}
                fallback={
                  <span class="font-medium">
                    {bombNames[advice().bomb].join(' ≈ ')}
                  </span>
                }
              >
                <span class="font-medium">{bombNames[advice().bomb][0]}</span>{' '}
                <span class="text-neutral-600 tabular-nums dark:text-neutral-400">
                  {formatAmount(advice().times)}x {bombNames[advice().bomb][1]}
                </span>
              </Show>
            </span>
          </p>
        )}
      </Show>
      <table aria-label="Floors" class="w-full text-sm">
        <thead class="text-xs text-neutral-600 dark:text-neutral-400">
          <tr>
            <th scope="col" class={head}>
              Floor
            </th>
            <th scope="col" class={head}>
              Ores
            </th>
            <Show when={props.result.voidDrone !== 'off'}>
              <th scope="col" class={`${head} pl-2`}>
                Void Drone
              </th>
            </Show>
            <th scope="col" class="py-1.5 pl-2 text-right font-medium">
              Of best
            </th>
          </tr>
        </thead>
        <tbody class="divide-y divide-neutral-200 dark:divide-neutral-800">
          <For each={props.result.floors.slice(0, SHOWN)}>
            {(floor) => (
              <FloorRow
                floor={floor}
                drone={props.result.voidDrone !== 'off'}
              />
            )}
          </For>
        </tbody>
      </table>
    </div>
  );
}

/** The best floors for the ore or vein the player looks for. */
export function BestFloorTool() {
  const user = useContext(UserContext);
  const [settings, setSettings] = useToolSettings(
    'best-floor',
    BestFloorSettings,
    bestFloorDefaults,
  );
  const view = createMemo(() => readProfile(user.doc.profile));
  const output = createMemo(() => {
    const current = view();
    return current.kind === 'loaded'
      ? bestFloor(current.loaded, settings())
      : undefined;
  });
  const missing = () => {
    const current = output();
    return current !== undefined && 'missing' in current
      ? current.missing
      : undefined;
  };
  const changed = () => {
    const current = output();
    return current !== undefined && 'changed' in current ? current : undefined;
  };
  const ready = () => {
    const current = output();
    return current !== undefined && 'floors' in current ? current : undefined;
  };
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
          <UserPageLink>Import your stats export</UserPageLink> to see your best
          floors.
        </p>
      </Match>
      <Match when={output()}>
        {(current) => (
          <div class="grid gap-4 @3xl:grid-cols-[18rem_minmax(0,36rem)] @3xl:items-start @3xl:gap-8">
            <Field icon="target" label="Ore or vein">
              <select
                class={field}
                // A newer version's data takes no changes here (D21).
                disabled={hasNewerData(user.doc)}
                onChange={(event) => {
                  const id = event.currentTarget.value;
                  const kind =
                    current().targets.find((t) => t.id === id)?.kind ?? 'ore';
                  // Refused: show the target the floors are for again.
                  if (!setSettings({ ...settings(), kind, [kind]: id }))
                    event.currentTarget.value = current().target;
                }}
              >
                <For each={kinds}>
                  {([kind, label]) => (
                    <optgroup label={label}>
                      <For
                        each={current().targets.filter((t) => t.kind === kind)}
                      >
                        {(target) => (
                          <option
                            value={target.id}
                            selected={current().target === target.id}
                          >
                            {target.name}
                          </option>
                        )}
                      </For>
                    </optgroup>
                  )}
                </For>
              </select>
            </Field>
            <Switch>
              <Match when={missing()}>
                {(ids) => (
                  <div class="grid gap-3 @lg:grid-cols-2">
                    <For each={ids()}>
                      {(id) => <ManualStatField id={id} check={checkFor(id)} />}
                    </For>
                  </div>
                )}
              </Match>
              <Match when={changed()}>
                {(refused) => (
                  <p role="alert" class={alert}>
                    Floor {refused().exportFloor}, where you exported, changes
                    your{' '}
                    {refused()
                      .changed.map((id) => labels.get(id) ?? id)
                      .join(', ')}
                    . Export on another floor and{' '}
                    <UserPageLink>import again</UserPageLink>.
                  </p>
                )}
              </Match>
              <Match when={ready()}>
                {(result) => <BestFloors result={result()} />}
              </Match>
            </Switch>
          </div>
        )}
      </Match>
    </Switch>
  );
}
