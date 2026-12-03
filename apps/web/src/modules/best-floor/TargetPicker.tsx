import type { FarmTarget } from '@aiom/engine';
import {
  createEffect,
  createMemo,
  createSignal,
  createUniqueId,
  flush,
  For,
  Show,
  untrack,
} from 'solid-js';
import { barArt, oreArt, veinArt } from '../../icons/farmArt';
import { Icon } from '../../icons/Icon';

/** Ore `tin`'s bar is `tin_bar`. */
const artOf = ({ id, kind }: FarmTarget) =>
  (kind === 'ore' ? [oreArt(id), barArt(`${id}_bar`)] : [veinArt(id)]).filter(
    (name) => name !== undefined,
  );

/** `Floors 71-72`, or `Floor 5`. */
const floorsOf = ({ minFloor, maxFloor }: FarmTarget) =>
  minFloor === maxFloor
    ? `Floor ${String(minFloor)}`
    : `Floors ${String(minFloor)}-${String(maxFloor)}`;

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
        {floorsOf(props.target)}
      </span>
      <span class="sr-only">{floorsOf(props.target).replace('-', ' to ')}</span>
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

/** Letters typed further apart than this start a new name. */
const TYPING_MS = 1000;

/**
 * The next of `names` that starts with `typed`, from `at` on, or the first one. As in a native select,
 * one letter typed again and again goes through all its names. -1 without one.
 */
const typeAhead = (names: readonly string[], at: number, typed: string) => {
  const letter = typed.slice(0, 1);
  const same = typed === letter.repeat(typed.length);
  const start = same ? letter : typed;
  const from = same ? at + 1 : at;
  const fits = (name: string) => name.toLowerCase().startsWith(start);
  const next = names.findIndex((name, i) => i >= from && fits(name));
  return next < 0 ? names.findIndex(fits) : next;
};

/**
 * The chosen target, and a list to choose another from: a native select can't show icons. The popover
 * closes on Escape and on a press outside; Escape gives focus back to the button, a press outside
 * doesn't. Its options are only there while it is open, so their icons load only then.
 */
export function TargetPicker(props: {
  label: string;
  targets: readonly FarmTarget[];
  /** Id of one of `targets`. */
  chosen: string;
  /** Nothing can be picked: a newer version's data. */
  locked: boolean;
  onSelect: (id: string) => void;
}) {
  const listId = createUniqueId();
  const [open, setOpen] = createSignal(false);
  let button: HTMLElement | undefined;
  let list: HTMLElement | undefined;
  let typed = '';
  let typedAt = 0;
  /** Where a key moves focus to from option `at`; undefined for a key that isn't the list's. */
  const moveTo = (event: KeyboardEvent, at: number) => {
    const move = moves[event.key];
    if (move) return move(at, props.targets.length);
    // Not Space: it picks the option, and every name's first word is enough to find it.
    if (!/^\S$/u.test(event.key)) return undefined;
    if (event.ctrlKey || event.metaKey || event.altKey) return undefined;
    const going = event.timeStamp - typedAt < TYPING_MS;
    typed = (going ? typed : '') + event.key.toLowerCase();
    typedAt = event.timeStamp;
    return typeAhead(
      props.targets.map(({ name }) => name),
      at,
      typed,
    );
  };
  const buttonTop = () => button?.getBoundingClientRect().top ?? 0;
  /** Where the button was once the list had opened. */
  let openedAt = 0;
  /** Focuses the chosen option at once, so the next key is already the list's. */
  const show = () => {
    typed = '';
    setOpen(true);
    flush();
    if (button) list?.showPopover({ source: button });
    openedAt = buttonTop();
    const chosen = list?.querySelector<HTMLElement>('[aria-selected="true"]');
    if (!list || !chosen) return;
    // Not `scrollIntoView` or `autofocus`: both can scroll the page too.
    list.scrollTop =
      chosen.offsetTop - (list.clientHeight - chosen.offsetHeight) / 2;
    chosen.focus({ preventScroll: true });
  };
  // As a native select: a scroll or a new window size closes it, so it never leaves its button.
  createEffect(open, (isOpen) => {
    if (!isOpen) return;
    const close = ({ target }: Event) => {
      if (target === list) return;
      // Its button didn't move: another card scrolls, or a scroll from before or while it opened
      // (Firefox's scroll anchoring) is only reported now.
      if (target !== window && Math.abs(buttonTop() - openedAt) < 1) return;
      list?.hidePopover();
    };
    window.addEventListener('scroll', close, { capture: true });
    window.addEventListener('resize', close);
    return () => {
      window.removeEventListener('scroll', close, { capture: true });
      window.removeEventListener('resize', close);
    };
  });
  // Other options, or none to pick, come from elsewhere (a sync): the focused one may be gone.
  const options = createMemo(() =>
    [props.locked, ...props.targets.map(({ id }) => id)].join(),
  );
  createEffect(options, () => {
    // Not `:popover-open`: this runs at mount, and a browser without popovers throws on it.
    if (!untrack(open)) return;
    list?.hidePopover();
    button?.focus({ preventScroll: true });
  });
  return (
    <>
      <button
        ref={(element) => {
          button = element;
        }}
        type="button"
        popovertarget={listId}
        aria-haspopup="listbox"
        class={`${row} rounded-md border border-neutral-300 bg-white px-2 disabled:opacity-60 dark:border-neutral-700 dark:bg-neutral-950`}
        onClick={(event) => {
          // Open: `popovertarget` closes it.
          if (list?.matches(':popover-open')) return;
          event.preventDefault();
          // Safari doesn't focus a pressed button, and the popover gives focus back to what had it.
          event.currentTarget.focus({ preventScroll: true });
          show();
        }}
      >
        <span class="sr-only">{props.label}:</span>
        <Show when={props.targets.find(({ id }) => id === props.chosen)}>
          {(target) => <TargetRow target={target()} />}
        </Show>
        <Icon name="chevron-down" class="size-4 text-neutral-500" />
      </button>
      <div
        ref={(element) => {
          list = element;
        }}
        id={listId}
        popover="auto"
        role="listbox"
        aria-label={props.label}
        class={`${placed} overflow-y-auto overscroll-contain rounded-md border border-neutral-300 bg-white p-1 text-neutral-900 shadow-lg dark:border-neutral-700 dark:bg-neutral-950 dark:text-neutral-100`}
        onToggle={(event) => {
          // Emptied only once closed: closing gives focus back only from inside the list.
          if (event.newState === 'closed') setOpen(false);
        }}
        onKeyDown={(event) => {
          const list = event.currentTarget;
          // As from a select: on to the control next to the button.
          if (event.key === 'Tab') list.hidePopover();
          const options = [
            ...list.querySelectorAll<HTMLElement>('[role="option"]'),
          ];
          const at = options.findIndex((o) => o === document.activeElement);
          const to = moveTo(event, at);
          if (to === undefined) return;
          event.preventDefault();
          const next = options[to];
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
