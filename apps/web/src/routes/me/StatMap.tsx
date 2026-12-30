import type {
  LinkNode,
  MenuNode,
  MenuSource,
  StatExplanation,
} from '@aiom/engine';
import { For, type ParentProps, Show } from 'solid-js';
import {
  checkSentence,
  isIdle,
  joinSign,
  mapNumber,
  residualText,
  sourceName,
  statLabel,
} from './statMap';

/** A node's shape; `node` adds the usual border colour, a node that stands out sets its own. */
const box = 'rounded-md border bg-white px-3 py-2 text-sm dark:bg-neutral-900';
const node = `${box} border-neutral-200 dark:border-neutral-700`;
const muted = 'text-xs text-neutral-500 dark:text-neutral-400';
/**
 * A branch of the tree: a line down its left edge, a tick to each child. Vertical on a phone; from
 * `sm`, the children sit to the right of their parent.
 */
const branch =
  'ml-3 space-y-2 border-l-2 border-neutral-300 pl-4 dark:border-neutral-700';
const tick =
  'relative before:absolute before:top-4 before:-left-4 before:w-4 before:border-t-2 before:border-neutral-300 dark:before:border-neutral-700';

/** Why a node is unknown, folded away. */
function Reasons(props: { readonly reasons: readonly string[] }) {
  return (
    <details class={muted}>
      <summary class="cursor-pointer">Why unknown</summary>
      <ul class="mt-1 list-disc space-y-0.5 pl-4">
        <For each={props.reasons}>
          {(reason) => <li class="wrap-anywhere">{reason}</li>}
        </For>
      </ul>
    </details>
  );
}

/** One child of a branch, with the tick that joins it to the branch's line. */
function Child(props: ParentProps<{ readonly idle?: boolean }>) {
  return (
    <li
      class={[
        tick,
        'flex flex-col gap-2 sm:flex-row sm:items-start',
        { 'opacity-50': props.idle === true },
      ]}
    >
      {props.children}
    </li>
  );
}

function SourceLeaf(props: { readonly source: MenuSource }) {
  const idle = () => props.source.level === 0;
  return (
    <li class={[tick, { 'opacity-50': idle() }]}>
      <div class={node}>
        <span class="wrap-anywhere">{sourceName(props.source.id)}</span>{' '}
        <span class={muted}>
          {props.source.level === undefined
            ? 'no level'
            : `Lv ${String(props.source.level)}`}
        </span>
      </div>
    </li>
  );
}

function MenuBranch(props: { readonly menu: MenuNode }) {
  const idle = () => isIdle(props.menu);
  return (
    <Child idle={idle()}>
      <div class={`${node} shrink-0 space-y-1 sm:w-56`}>
        <div class="flex items-baseline justify-between gap-2">
          <span class="font-medium">
            <span aria-hidden="true" class={muted}>
              {joinSign(props.menu)}{' '}
            </span>
            <span class="sr-only">
              {props.menu.joins === 'multiply' ? 'Multiplies:' : 'Adds:'}{' '}
            </span>
            {props.menu.menu}
          </span>
          <span>
            {props.menu.part === undefined
              ? props.menu.unknown === undefined
                ? '—'
                : '?'
              : mapNumber(props.menu.part.value)}
          </span>
        </div>
        <Show when={idle()}>
          <p class={muted}>No source at your state.</p>
        </Show>
        <Show when={props.menu.unknown}>
          {(reasons) => <Reasons reasons={reasons()} />}
        </Show>
      </div>
      <Show when={props.menu.sources.length > 0}>
        <ul aria-label={`${props.menu.menu} sources`} class={branch}>
          <For each={props.menu.sources}>
            {(source) => <SourceLeaf source={source} />}
          </For>
        </ul>
      </Show>
    </Child>
  );
}

function LinkLeaf(props: {
  readonly link: LinkNode;
  readonly href: (key: string) => string;
}) {
  return (
    <Child>
      <a
        href={props.href(props.link.key)}
        class={`${node} block shrink-0 border-dashed hover:border-fuchsia-500 sm:w-56 dark:hover:border-fuchsia-400`}
      >
        <span class="flex items-baseline justify-between gap-2">
          <span class="font-medium">
            <span aria-hidden="true" class={muted}>
              ×{' '}
            </span>
            <span class="text-link">{statLabel(props.link.key)}</span>
          </span>
          <span>
            {props.link.value === undefined ? '?' : mapNumber(props.link.value)}
          </span>
        </span>
        <span class={muted}>
          Factored in,{' '}
          {props.link.from === 'export' ? 'as exported' : 'our value'}
        </span>
      </a>
    </Child>
  );
}

/** The stat itself: its values and how the export checks against the sources. */
function Centre(props: { readonly explained: StatExplanation }) {
  const check = () => props.explained.check;
  return (
    <div
      class={[
        box,
        'shrink-0 space-y-1 border-2 sm:w-64',
        check().status === 'mismatch'
          ? 'border-red-500 dark:border-red-400'
          : check().status === 'verified'
            ? 'border-emerald-600 dark:border-emerald-400'
            : 'border-neutral-300 dark:border-neutral-600',
      ]}
    >
      <p class="font-semibold">{statLabel(props.explained.key)}</p>
      <dl class="grid grid-cols-[auto_1fr] gap-x-3 text-sm">
        <dt class={muted}>Exported</dt>
        <dd>
          {props.explained.exported === undefined
            ? '—'
            : mapNumber(props.explained.exported)}
        </dd>
        <dt class={muted}>Ours</dt>
        <dd>
          {props.explained.known === undefined
            ? '?'
            : mapNumber(props.explained.known)}
        </dd>
        <Show when={props.explained.base}>
          {(base) => (
            <>
              <dt class={muted}>Base</dt>
              <dd>{mapNumber(base())}</dd>
            </>
          )}
        </Show>
      </dl>
      <p
        class={
          check().status === 'mismatch'
            ? 'text-sm font-medium text-red-700 dark:text-red-400'
            : muted
        }
      >
        {checkSentence(check())}
      </p>
      <Show when={props.explained.blocked.length > 0}>
        <Reasons reasons={props.explained.blocked} />
      </Show>
    </div>
  );
}

/**
 * How a stat is built (`explainStat`): the stat in the centre, a branch per menu with its sources
 * as leaves, the stats factored in as links to their own maps, and what the unknown menus must give.
 */
export function StatMap(props: {
  readonly explained: StatExplanation;
  /** Where a factored-in stat's map is. */
  readonly href: (key: string) => string;
}) {
  const residual = () => residualText(props.explained.check);
  const empty = () =>
    props.explained.menus.length === 0 && props.explained.links.length === 0;
  return (
    <div class="flex flex-col gap-2 sm:flex-row sm:items-start">
      <Centre explained={props.explained} />
      <Show when={!empty()}>
        <ul aria-label="Menus" class={branch}>
          <For each={props.explained.menus}>
            {(menu) => <MenuBranch menu={menu} />}
          </For>
          <For each={props.explained.links}>
            {(link) => <LinkLeaf link={link} href={props.href} />}
          </For>
          <Show when={residual()}>
            {(text) => (
              <Child>
                <p
                  class={`${box} border-dashed border-amber-500 sm:w-56 dark:border-amber-400`}
                >
                  Unknown menus must give <strong>{text()}</strong>
                </p>
              </Child>
            )}
          </Show>
        </ul>
      </Show>
    </div>
  );
}
