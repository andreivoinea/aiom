import {
  type EntryView,
  type SkillNode,
  skillTreeNodes,
  skillTreeSize,
  wikiLineAt,
} from '@aiom/engine';
import {
  createMemo,
  createSignal,
  createUniqueId,
  flush,
  For,
  onCleanup,
  Show,
} from 'solid-js';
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

const steps: Partial<Record<string, readonly [number, number]>> = {
  ArrowUp: [0, -1],
  ArrowDown: [0, 1],
  ArrowLeft: [-1, 0],
  ArrowRight: [1, 0],
};

/**
 * The nearest node from `from` in direction `step` (columns, rows): the least distance along it
 * plus twice the distance across it; ties go to the first in tree order.
 */
const nearest = (
  list: readonly TreeNode[],
  from: SkillNode,
  [dx, dy]: readonly [number, number],
) => {
  let best: TreeNode | undefined;
  let bestScore = Infinity;
  for (const item of list) {
    const columns = item.node.column - from.column;
    const rows = item.node.row - from.row;
    const along = columns * dx + rows * dy;
    const score = along + 2 * Math.abs(columns * dy + rows * dx);
    if (along > 0 && score < bestScore) {
      best = item;
      bestScore = score;
    }
  }
  return best;
};

/**
 * The skill tree as the game draws it: icon nodes on their grid, a right-angled line from each
 * parent (across at its row, then up or down at the child's column), and the selected skill's
 * effects and level controls beside the tree (pinned to the bottom of the screen on narrow, tall
 * ones, as in the game; nodes keep its height as a scroll margin so focus never lands behind it,
 * and a focused node scrolls clear again when the panel grows). Nodes shrink with the width down
 * to 36px; narrower, the tree scrolls inside its box. Rows keep the data's order without its
 * empty rows (`skillTreeNodes`). The tree is one Tab stop: arrow keys move to the nearest node
 * that way, Home and End to the first and last, Enter or Space selects.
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
  /** The node that takes the tree's one Tab stop: the last one focused, else the selected one. */
  const [focused, setFocused] = createSignal<string>();
  const tabStop = () =>
    (nodes().find((item) => item.node.id === focused()) ?? current())?.node.id;
  const buttons = new Map<string, HTMLButtonElement>();
  const moveFocus = (event: KeyboardEvent, from: SkillNode) => {
    const list = nodes();
    const step = steps[event.key];
    const to =
      event.key === 'Home'
        ? list[0]
        : event.key === 'End'
          ? list.at(-1)
          : step === undefined
            ? undefined
            : (nearest(list, from, step) ?? { node: from });
    if (to === undefined) return;
    event.preventDefault();
    setFocused(to.node.id);
    buttons.get(to.node.id)?.focus();
  };
  const [panelHeight, setPanelHeight] = createSignal(0);
  return (
    <div
      class="grid gap-4 lg:grid-cols-[minmax(0,1fr)_20rem] lg:items-start"
      style={{ '--panel': `${String(panelHeight())}px` }}
    >
      <div class="@container max-h-[60vh] overflow-auto rounded-md border border-neutral-200 bg-neutral-50 bg-[radial-gradient(var(--color-neutral-300)_1px,transparent_1.5px)] bg-size-[24px_24px] lg:max-h-[75vh] dark:border-neutral-800 dark:bg-neutral-950 dark:bg-[radial-gradient(var(--color-neutral-800)_1px,transparent_1.5px)]">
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
                        ? 'stroke-fuchsia-600 dark:stroke-fuchsia-400'
                        : 'stroke-neutral-500'
                    }
                  />
                )}
              </For>
            </svg>
            <div role="toolbar" aria-label="Skills" class="contents">
              <For each={nodes()} keyed={(item) => item.node.id}>
                {(item) => {
                  const state = () => stateOf(item().entry);
                  const edited = () => item().entry.editedFrom !== undefined;
                  const level = () =>
                    `${String(item().entry.value)}/${String(item().entry.cap)}`;
                  return (
                    <button
                      type="button"
                      ref={(el) => {
                        buttons.set(item().node.id, el);
                      }}
                      aria-label={`${item().entry.name}, ${level()}, ${state()}${edited() ? ', edited' : ''}`}
                      aria-current={current() === item() ? 'true' : undefined}
                      tabindex={tabStop() === item().node.id ? 0 : -1}
                      onClick={() => {
                        setSelected(item().node.id);
                        setFocused(item().node.id);
                      }}
                      onKeyDown={(event) => {
                        moveFocus(event, item().node);
                      }}
                      class={[
                        'absolute grid size-(--s) -translate-1/2 place-items-center max-lg:tall:scroll-mb-[calc(var(--panel)+1rem)] rounded-lg border-2 bg-white p-1 text-neutral-600 transition-[translate,scale,background-color] duration-150 ease-ui hover:scale-105 hover:bg-neutral-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-fuchsia-500 active:scale-95 motion-reduce:transition-none dark:bg-neutral-900 dark:text-neutral-300 dark:hover:bg-neutral-800',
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
                          {
                            'opacity-40 grayscale': state() === 'not unlocked',
                          },
                        ]}
                      >
                        <Icon
                          name={skillArt(item().node.id)}
                          class="size-full"
                        />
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
      </div>
      <Show when={current()}>
        {(item) => {
          const entry = () => item().entry;
          const edited = () => entry().editedFrom !== undefined;
          /** Level 0 shows what level 1 gives. */
          const shownLevel = () => Math.max(entry().value, 1);
          const resize = new ResizeObserver(([box]) => {
            setPanelHeight(box?.borderBoxSize[0]?.blockSize ?? 0);
            // Selecting a node can grow the panel over it: apply the new margin, then scroll it.
            const active = document.activeElement;
            if (
              active instanceof HTMLButtonElement &&
              [...buttons.values()].includes(active)
            ) {
              flush();
              active.scrollIntoView({ block: 'nearest' });
            }
          });
          onCleanup(() => {
            resize.disconnect();
          });
          return (
            <div
              ref={(el) => {
                resize.observe(el);
              }}
              role="group"
              aria-label={`About ${entry().name}`}
              class="rounded-md border border-neutral-200 bg-white p-3 max-lg:tall:sticky max-lg:tall:bottom-0 max-lg:tall:shadow-lg lg:sticky lg:top-18 dark:border-neutral-800 dark:bg-neutral-900"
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
