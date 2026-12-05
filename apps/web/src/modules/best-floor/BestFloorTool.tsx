import {
  bestFloor,
  type BestFloorChoice,
  bestFloorDefaults,
  bestFloorRefusal,
  BestFloorSettings,
  type FarmTarget,
  statDefinitions,
  type StatValue,
} from '@aiom/engine';
import { createMemo, For, Match, Show, Switch, useContext } from 'solid-js';
import { readProfile } from '../../user/profile';
import { UserContext } from '../../user/store';
import { useToolSettings } from '../../user/toolSettings';
import { hasNewerData } from '../../user/userDoc';
import { alert, muted, UserPageLink } from '../fields';
import { ManualStatField } from '../ManualStatField';
import { Segmented } from '../Segmented';
import { BestFloor } from './BestFloor';
import { BombLine } from './BombLine';
import { FloorsTable } from './FloorsTable';
import { KeepElixir } from './KeepElixir';
import { OtherDrones } from './OtherDrones';
import { TargetPicker } from './TargetPicker';

const labels = new Map(statDefinitions.map((d) => [d.id, d.label]));

const kinds = ['ore', 'vein'] as const satisfies readonly FarmTarget['kind'][];
const kindLabel = { ore: 'Ore', vein: 'Vein' } as const;

const hasVeins = (targets: readonly FarmTarget[]) =>
  targets.some(({ kind }) => kind === 'vein');

/** The tool's reason it can't use a value of stat `id`, shown at its field. */
const checkFor = (id: string) => (value: StatValue) => {
  const range = bestFloorRefusal(id, value);
  return range === undefined ? undefined : `Must be ${range}.`;
};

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
  /** Without a slot there is nothing to keep it in. */
  const canKeepElixir = () => {
    const result = ready();
    return result?.ownsElixir === true && result.droneCount >= 1;
  };
  /** The kind the output is for: an ore without a researched vein, whatever kind is saved. */
  const kindOf = ({ targets, target }: BestFloorChoice) =>
    targets.find(({ id }) => id === target)?.kind ?? settings().kind;
  const update = (change: Partial<BestFloorSettings>) =>
    setSettings({ ...settings(), ...change });
  return (
    <div class="grid gap-4 @3xl:grid-cols-[18rem_minmax(0,36rem)] @3xl:items-start @3xl:gap-8">
      <Show when={output()}>
        {(current) => (
          <fieldset
            // A newer version's data takes no changes here (D21).
            disabled={hasNewerData(user.doc)}
            class="min-w-0 space-y-2"
          >
            <Show when={hasVeins(current().targets)}>
              <Segmented
                icon="target"
                label="Farm"
                values={kinds}
                labels={kindLabel}
                value={settings().kind}
                onSelect={(kind) => update({ kind })}
              />
            </Show>
            <TargetPicker
              label={kindLabel[kindOf(current())]}
              targets={current().targets.filter(
                ({ kind }) => kind === kindOf(current()),
              )}
              chosen={current().target}
              locked={hasNewerData(user.doc)}
              onSelect={(id) => {
                update({ [kindOf(current())]: id });
              }}
            />
            <Show when={canKeepElixir()}>
              <KeepElixir
                on={settings().keepElixir}
                onSwitch={(keepElixir) => update({ keepElixir })}
              />
            </Show>
          </fieldset>
        )}
      </Show>
      <div class="only:col-span-full">
        {/* Always rendered, so a new best floor is announced whatever was shown before. */}
        <div role="status" aria-label="Best floor">
          <Show when={ready()}>
            {(result) => <BestFloor result={result()} />}
          </Show>
        </div>
        <Switch>
          <Match when={view().kind === 'invalid'}>
            <p role="alert" class={alert}>
              Your saved stats can't be read.{' '}
              <UserPageLink>Check them</UserPageLink>
            </p>
          </Match>
          <Match when={view().kind === 'empty'}>
            <p class={muted}>
              <UserPageLink>Import your stats export</UserPageLink> to see your
              best floors.
            </p>
          </Match>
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
                Floor {refused().exportFloor}, where you exported, changes your{' '}
                {refused()
                  .changed.map((id) => labels.get(id) ?? id)
                  .join(', ')}
                . Export on another floor and{' '}
                <UserPageLink>import again</UserPageLink>.
              </p>
            )}
          </Match>
          <Match when={ready()}>
            {(result) => (
              <div class="mt-3 space-y-3">
                <Show when={result().otherSets.length > 0}>
                  <OtherDrones sets={result().otherSets} />
                </Show>
                <Show when={result().bomb}>
                  {(advice) => <BombLine advice={advice()} />}
                </Show>
                <FloorsTable floors={result().floors} />
              </div>
            )}
          </Match>
        </Switch>
      </div>
    </div>
  );
}
