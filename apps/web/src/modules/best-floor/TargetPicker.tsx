import type { FarmTarget } from '@aiom/engine';
import { createSignal, createUniqueId, For, Show } from 'solid-js';
import { barArt, oreArt, veinArt } from '../../icons/farmArt';
import { Icon } from '../../icons/Icon';

/** Ore `tin`'s bar is `tin_bar`. */
const artOf = ({ id, kind }: FarmTarget) =>
  (kind === 'ore' ? [oreArt(id), barArt(`${id}_bar`)] : [veinArt(id)]).filter(
    (name) => name !== undefined,
  );

/** Its floors as shown and as read out: `F.71-72` and `Floors 71 to 72`. */
const floorsOf = ({ minFloor, maxFloor }: FarmTarget) => {
  const [min, max] = [String(minFloor), String(maxFloor)];
  return minFloor === maxFloor
    ? ([`F.${min}`, `Floor ${min}`] as const)
    : ([`F.${min}-${max}`, `Floors ${min} to ${max}`] as const);
};

/** An ore with its bar, or a vein, and at the right its floors. Its parent is `relative`. */
function TargetRow(props: { target: FarmTarget }) {
  return (
    <>
      <span class="flex gap-1">
        <For each={artOf(props.target)}>
          {(name) => <Icon name={name} class="size-5" />}
        </For>
      </span>
      <span class="min-w-0 flex-1 text-left wrap-break-word">
        {props.target.name}
      </span>
      <span
        aria-hidden="true"
        class="text-xs text-neutral-600 tabular-nums dark:text-neutral-400"
      >
        {floorsOf(props.target)[0]}
      </span>
      <span class="sr-only">{floorsOf(props.target)[1]}</span>
    </>
  );
}

const row = 'relative flex min-h-9 w-full items-center gap-2 py-1 text-sm';

/**
 * Under the button, or above it when there is more room there, as wide as the button. A browser
 * without anchor positioning centers it on the screen.
 */
const placed =
  'm-auto max-h-[min(24rem,calc(100%-1rem))] w-80 max-w-[calc(100vw-2rem)] [position-area:bottom_center] [position-try:most-height_flip-block] supports-[position-area:bottom]:mx-0 supports-[position-area:bottom]:my-1 supports-[position-area:bottom]:w-full';

/** Where each key moves focus to, from option `at` of `count`. */
const moves: Readonly<
  Partial<Record<string, (at: number, count: number) => number>>
> = {
  ArrowDown: (at, count) => Math.min(at + 1, count - 1),
  ArrowUp: (at) => Math.max(at - 1, 0),
  Home: () => 0,
  End: (_, count) => count - 1,
};

/**
 * The chosen target, and a list to choose another from: a native select can't show icons. The popover
 * closes on Escape and on a press outside, and gives focus back to the button. Its options are only
 * there while it is open, so their icons load only then.
 */
export function TargetPicker(props: {
  label: string;
  targets: readonly FarmTarget[];
  /** Id of one of `targets`. */
  chosen: string;
  onSelect: (id: string) => void;
}) {
  const listId = createUniqueId();
  const [open, setOpen] = createSignal(false);
  return (
    <>
      <button
        type="button"
        popovertarget={listId}
        aria-haspopup="listbox"
        class={`${row} rounded-md border border-neutral-300 bg-white px-2 disabled:opacity-60 dark:border-neutral-700 dark:bg-neutral-950`}
        onClick={(event) => {
          // Safari doesn't focus a pressed button, and the popover gives focus back to what had it.
          event.currentTarget.focus();
        }}
      >
        <span class="sr-only">{props.label}:</span>
        <Show when={props.targets.find(({ id }) => id === props.chosen)}>
          {(target) => <TargetRow target={target()} />}
        </Show>
        <Icon name="chevron-down" class="size-4 text-neutral-500" />
      </button>
      <div
        id={listId}
        popover="auto"
        role="listbox"
        aria-label={props.label}
        class={`${placed} overflow-y-auto overscroll-contain rounded-md border border-neutral-300 bg-white p-1 text-neutral-900 shadow-lg dark:border-neutral-700 dark:bg-neutral-950 dark:text-neutral-100`}
        onBeforeToggle={(event) => {
          if (event.newState === 'open') setOpen(true);
        }}
        onToggle={(event) => {
          // Emptied only once closed: closing gives focus back only from inside the list.
          if (event.newState === 'closed') {
            setOpen(false);
            return;
          }
          const list = event.currentTarget;
          const chosen = list.querySelector<HTMLElement>(
            '[aria-selected="true"]',
          );
          if (chosen === null) return;
          // Not `scrollIntoView`: centering the option would scroll the page too.
          list.scrollTop =
            chosen.offsetTop - (list.clientHeight - chosen.offsetHeight) / 2;
          chosen.focus({ preventScroll: true });
        }}
        onKeyDown={(event) => {
          const list = event.currentTarget;
          // As from a select: on to the control next to the button.
          if (event.key === 'Tab') list.hidePopover();
          const move = moves[event.key];
          if (move === undefined) return;
          event.preventDefault();
          const options = [
            ...list.querySelectorAll<HTMLElement>('[role="option"]'),
          ];
          const at = options.findIndex((o) => o === document.activeElement);
          const next = options[move(at, options.length)];
          next?.scrollIntoView({ block: 'nearest' });
          next?.focus({ preventScroll: true });
        }}
      >
        <For each={open() ? props.targets : []}>
          {(target) => (
            <button
              type="button"
              role="option"
              tabindex={-1}
              aria-selected={target.id === props.chosen ? 'true' : 'false'}
              class={`${row} rounded px-1.5 -outline-offset-2 hover:bg-neutral-100 focus:bg-neutral-100 aria-selected:font-semibold aria-selected:text-fuchsia-700 dark:hover:bg-neutral-800 dark:focus:bg-neutral-800 dark:aria-selected:text-fuchsia-400`}
              onClick={(event) => {
                props.onSelect(target.id);
                event.currentTarget
                  .closest<HTMLElement>('[popover]')
                  ?.hidePopover();
              }}
            >
              <TargetRow target={target} />
            </button>
          )}
        </For>
      </div>
    </>
  );
}
