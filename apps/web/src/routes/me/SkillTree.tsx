import {
  type EntryView,
  type SkillNode,
  skillTreeNodes,
  skillTreeSize,
  wikiLineAt,
} from '@aiom/engine';
import { createMemo, createSignal, createUniqueId, For, Show } from 'solid-js';
import { Icon } from '../../icons/Icon';
import { formatAmount, formatEffectLine } from '../../modules/format';
import type { ProfileEdit } from '../../user/profile';
import { LevelError, LevelStepper } from './LevelStepper';
import { skillArt } from './skillArt';

const accent = 'text-fuchsia-600 drop-shadow-glow dark:text-fuchsia-400';
const muted = 'text-neutral-500 dark:text-neutral-400';

interface TreeNode {
  readonly node: SkillNode;
  readonly entry: EntryView;
}

type State = 'not unlocked' | 'in progress' | 'maxed';

const stateOf = (entry: EntryView): State =>
  entry.value <= 0
    ? 'not unlocked'
    : entry.value >= entry.cap
      ? 'maxed'
      : 'in progress';

const frame: Record<State, string> = {
  'not unlocked': 'border-neutral-300 dark:border-neutral-700',
  'in progress': 'border-neutral-500 dark:border-neutral-400',
  maxed: 'border-fuchsia-500 shadow-[0_0_8px] shadow-fuchsia-500/50',
};

/**
 * A node's centre in tree units: columns across, from the first column's centre to the last's (the
 * field sits inset by half a node), and rows down.
 */
const x = (node: SkillNode) => node.column - 1;
const y = (node: SkillNode) => node.row + 0.5;
const spanX = skillTreeSize.columns - 1;

const nameOf = new Map(skillTreeNodes.map((node) => [node.id, node.name]));

/** What a skill needs: `Obelisk Level 72 and Straight Outta Yanille`. */
const needs = (node: SkillNode) =>
  [
    ...(node.obeliskLevel === undefined
      ? []
      : [`Obelisk Level ${String(node.obeliskLevel)}`]),
    ...node.parents.map((id) => nameOf.get(id) ?? id),
  ].join(' and ');

/**
 * The skill tree as the game draws it: icon nodes on their grid, a right-angled line from each
 * parent (across at its row, then up or down at the child's column), and the selected skill's
 * effects and level controls beside the tree (below it on narrow screens). Nodes shrink with the
 * width down to 36px; narrower, the tree scrolls inside its box. Rows keep the data's order
 * without its empty rows (`skillTreeNodes`).
 */
export function SkillTree(props: {
  readonly entries: readonly EntryView[];
  readonly errorOf: (index: number) => string | undefined;
  readonly apply: (edit: ProfileEdit, index: number) => void;
  readonly refuse: (index: number, message: string) => void;
}) {
  const errorId = createUniqueId();
  const nodes = createMemo((): readonly TreeNode[] => {
    const byId = new Map(props.entries.map((entry) => [entry.id, entry]));
    return skillTreeNodes.flatMap((node) => {
      const entry = byId.get(node.id);
      return entry === undefined ? [] : [{ node, entry }];
    });
  });
  const links = createMemo(() => {
    const byId = new Map(nodes().map((item) => [item.node.id, item.node]));
    return nodes().flatMap(({ node, entry }) =>
      node.parents.flatMap((id) => {
        const parent = byId.get(id);
        return parent === undefined
          ? []
          : [
              {
                key: `${id}>${node.id}`,
                d: `M${String(x(parent))} ${String(y(parent))}H${String(x(node))}V${String(y(node))}`,
                lit: entry.value > 0,
              },
            ];
      }),
    );
  });
  const [selected, setSelected] = createSignal<string>();
  const current = () =>
    nodes().find((item) => item.node.id === selected()) ?? nodes()[0];
  return (
    <div class="grid gap-4 lg:grid-cols-[minmax(0,1fr)_20rem] lg:items-start">
      <div class="@container max-h-[60vh] overflow-auto overscroll-contain rounded-md border border-neutral-200 bg-neutral-50 bg-[radial-gradient(var(--color-neutral-300)_1px,transparent_1.5px)] bg-size-[24px_24px] lg:max-h-[75vh] dark:border-neutral-800 dark:bg-neutral-950 dark:bg-[radial-gradient(var(--color-neutral-800)_1px,transparent_1.5px)]">
        <div
          class="relative mx-auto w-full max-w-md min-w-54 [--m:calc(var(--s)/2+4px)] [--p:calc(var(--s)+20px)] [--s:clamp(36px,calc(100cqw/6),52px)]"
          style={{ height: `calc(${String(skillTreeSize.rows)} * var(--p))` }}
        >
          <div class="absolute inset-y-0 right-(--m) left-(--m)">
            <svg
              class="absolute inset-0 size-full"
              viewBox={`0 0 ${String(spanX)} ${String(skillTreeSize.rows)}`}
              preserveAspectRatio="none"
              fill="none"
              stroke-width="2"
              aria-hidden="true"
            >
              <For each={links()} keyed={(link) => link.key}>
                {(link) => (
                  <path
                    d={link().d}
                    vector-effect="non-scaling-stroke"
                    class={
                      link().lit
                        ? 'stroke-fuchsia-500/70'
                        : 'stroke-neutral-300 dark:stroke-neutral-700'
                    }
                  />
                )}
              </For>
            </svg>
            <For each={nodes()} keyed={(item) => item.node.id}>
              {(item) => {
                const state = () => stateOf(item().entry);
                const edited = () => item().entry.editedFrom !== undefined;
                const level = () =>
                  `${String(item().entry.value)}/${String(item().entry.cap)}`;
                return (
                  <button
                    type="button"
                    aria-label={`${item().entry.name}, ${level()}, ${state()}${edited() ? ', edited' : ''}`}
                    aria-pressed={current() === item() ? 'true' : 'false'}
                    onClick={() => {
                      setSelected(item().node.id);
                    }}
                    class={[
                      'absolute grid size-(--s) -translate-1/2 place-items-center rounded-lg border-2 bg-white p-1 text-neutral-600 transition-transform duration-150 ease-ui focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-fuchsia-500 active:scale-95 motion-reduce:transition-none dark:bg-neutral-900 dark:text-neutral-300',
                      frame[state()],
                      current() === item()
                        ? 'ring-2 ring-neutral-900 ring-offset-2 ring-offset-neutral-50 dark:ring-white dark:ring-offset-neutral-950'
                        : '',
                    ]}
                    style={{
                      left: `${String((x(item().node) / spanX) * 100)}%`,
                      top: `calc(${String(y(item().node))} * var(--p))`,
                    }}
                  >
                    <span
                      class={[
                        'grid size-full',
                        { 'opacity-40 grayscale': state() === 'not unlocked' },
                      ]}
                    >
                      <Icon name={skillArt(item().node.id)} class="size-full" />
                    </span>
                    <span
                      aria-hidden="true"
                      class="absolute -bottom-2 left-1/2 -translate-x-1/2 rounded bg-neutral-800 px-1 text-[10px] leading-4 font-medium text-white tabular-nums dark:bg-neutral-200 dark:text-neutral-900"
                    >
                      {level()}
                    </span>
                    <Show when={edited()}>
                      <span
                        aria-hidden="true"
                        class="absolute -top-1.5 -right-1.5 size-3 rounded-full border-2 border-neutral-50 bg-fuchsia-500 dark:border-neutral-950"
                      />
                    </Show>
                  </button>
                );
              }}
            </For>
          </div>
        </div>
      </div>
      <Show when={current()}>
        {(item) => {
          const entry = () => item().entry;
          const edited = () => entry().editedFrom !== undefined;
          /** Level 0 shows what level 1 gives. */
          const shownLevel = () => Math.max(entry().value, 1);
          return (
            <div
              role="group"
              aria-label={`About ${entry().name}`}
              class="rounded-md border border-neutral-200 p-3 lg:sticky lg:top-4 dark:border-neutral-800"
            >
              <div class="flex items-center gap-3">
                <Icon
                  name={skillArt(item().node.id)}
                  class="size-10 text-neutral-600 dark:text-neutral-300"
                />
                <div class="min-w-0 text-sm">
                  <h3
                    class={['font-medium break-words', edited() ? accent : '']}
                  >
                    {entry().name}
                  </h3>
                  <p class={`text-xs ${muted}`}>
                    Level {entry().value}/{entry().cap} · {stateOf(entry())}
                  </p>
                  <Show when={edited()}>
                    <p class={`text-xs ${muted}`}>
                      Export: {entry().editedFrom}
                    </p>
                  </Show>
                </div>
              </div>
              <Show when={needs(item().node)}>
                {(text) => (
                  <p class={`mt-2 text-xs ${muted}`}>Needs {text()}</p>
                )}
              </Show>
              <Show when={entry().value <= 0}>
                <p class={`mt-3 text-xs ${muted}`}>At level 1</p>
              </Show>
              <ul class="mt-2 space-y-0.5 text-sm">
                <For each={item().node.effects}>
                  {(line) => (
                    <li>
                      {formatEffectLine(wikiLineAt(line, shownLevel()))}
                      <Show when={line.per !== undefined && item().node.perCap}>
                        {(cap) => ` (up to ${formatAmount(cap())})`}
                      </Show>
                    </li>
                  )}
                </For>
                <Show when={item().node.unlocks}>
                  {(unlocks) => (
                    <li>
                      {unlocks()}
                      {item().node.onlineOnly ? ' (online only)' : ''}
                    </li>
                  )}
                </Show>
              </ul>
              <LevelStepper
                class="mt-3"
                entry={entry()}
                error={props.errorOf(entry().index)}
                errorId={errorId}
                apply={(edit) => {
                  props.apply(edit, entry().index);
                }}
                refuse={(message) => {
                  props.refuse(entry().index, message);
                }}
              />
              <LevelError id={errorId} message={props.errorOf(entry().index)} />
            </div>
          );
        }}
      </Show>
    </div>
  );
}
