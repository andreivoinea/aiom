import { createMemo, flush, For, Show, useContext } from 'solid-js';
import { Icon } from '../icons/Icon';
import { enabledTools, findTool } from '../modules/registry';
import type { ToolModule } from '../modules/types';
import { UserContext } from '../user/store';
import { withToolMoved } from '../user/userDoc';
import { accentButton, iconButton } from './iconButton';
import { ModuleView } from './ModuleView';

const enter = 'motion-safe:animate-enter motion-reduce:animate-fade';
/** Gaps shrink down the list; the tail of a long list arrives together. */
const delays = [40, 80, 110, 135, 155, 170];
const delay = (i: number) => ({
  'animation-delay': `${String(delays[Math.min(i, delays.length - 1)])}ms`,
});

const shipped = (id: string) => findTool(id) !== undefined;

/**
 * Moves its card one place. Cards stack in one column below 52rem and sit in rows from there (see
 * `ModuleCard`), so the arrow points up/down or left/right by the same breakpoint, in CSS. At an end
 * it is `aria-disabled`, not `disabled`, so the focus a move just kept stays on it; only its icon
 * fades, so the focus ring keeps its full contrast. `scroll-my-2` keeps the ring in view when a move
 * scrolls to the button, also while the moved card's entrance replays and it is still 6px low.
 */
const moves = {
  [-1]: { label: 'earlier', column: 'arrow-up', row: 'arrow-left' },
  [1]: { label: 'later', column: 'arrow-down', row: 'arrow-right' },
} as const;

function MoveButton(props: {
  tool: ToolModule;
  delta: -1 | 1;
  disabled: boolean;
}) {
  const user = useContext(UserContext);
  const move = () => moves[props.delta];
  return (
    <button
      type="button"
      aria-label={`Move ${props.tool.title} ${move().label}`}
      aria-disabled={props.disabled ? 'true' : 'false'}
      class={`${iconButton} aria-disabled:pointer-events-none aria-disabled:*:opacity-30 scroll-my-2`}
      onClick={(event) => {
        if (props.disabled) return;
        const button = event.currentTarget;
        const { id } = props.tool;
        const { delta } = props;
        user.update((doc) => withToolMoved(doc, id, delta, shipped));
        // Reordering the list moves the card's element, which drops its focus (without
        // `moveBefore`): put it back. Either way the button may now sit off screen: bring it back.
        flush();
        button.focus({ preventScroll: true });
        button.scrollIntoView({ block: 'nearest' });
      }}
    >
      <Icon name={move().column} class="size-4 min-[52rem]:hidden" />
      <Icon name={move().row} class="hidden size-4 min-[52rem]:block" />
    </button>
  );
}

/**
 * Every card is 520px tall, and 380px wide once two fit side by side (full width below). 380px puts
 * four cards across the 1600px column (4 × 380 + 3 × 16 gap = 1568 = 1600 − 2 × 16 padding) and
 * keeps a form readable; 520px fits a 768px laptop screen under the top bar. Two fit from 52rem
 * (832px): 2 × 380 + 16 gap + 2 × 16 padding = 808, plus room for a scrollbar.
 */
function ModuleCard(props: {
  tool: ToolModule;
  first: boolean;
  last: boolean;
}) {
  return (
    <article
      aria-label={props.tool.title}
      class="flex h-130 w-full flex-col overflow-hidden rounded-xl border border-neutral-200 bg-white min-[52rem]:w-95 dark:border-neutral-800 dark:bg-neutral-900"
    >
      <header class="flex h-12 shrink-0 items-center gap-2.5 border-b border-neutral-200 pr-1.5 pl-4 dark:border-neutral-800">
        <Icon
          name={props.tool.icon}
          class="size-4 text-fuchsia-600 dark:text-fuchsia-400"
        />
        <h2 class="line-clamp-2 min-w-0 flex-1 text-sm font-semibold tracking-tight">
          {props.tool.title}
        </h2>
        <MoveButton tool={props.tool} delta={-1} disabled={props.first} />
        <MoveButton tool={props.tool} delta={1} disabled={props.last} />
        <a
          href={`/tools/${props.tool.id}`}
          aria-label={`Open ${props.tool.title}`}
          class={iconButton}
        >
          <Icon name="maximize-2" />
        </a>
      </header>
      <div class="@container min-h-0 flex-1 overflow-y-auto p-4">
        <ModuleView component={props.tool.component} />
      </div>
    </article>
  );
}

export function Home() {
  const user = useContext(UserContext);
  const enabled = createMemo(() => enabledTools(user.doc.enabledTools));
  return (
    <>
      <h1 class="sr-only">Dashboard</h1>
      <Show
        when={enabled().length > 0}
        fallback={
          <div
            class={`flex flex-col items-start gap-4 rounded-xl border border-dashed border-neutral-300 p-6 text-neutral-600 sm:flex-row sm:items-center dark:border-neutral-700 dark:text-neutral-400 ${enter}`}
          >
            <p class="flex flex-1 items-center gap-3">
              <Icon name="package-open" class="size-5" />
              Your dashboard is empty.
            </p>
            <a href="/tools" class={accentButton}>
              <Icon name="layout-grid" />
              Browse modules
            </a>
          </div>
        }
      >
        <ul class="flex flex-wrap gap-4">
          <For each={enabled()}>
            {(tool, i) => (
              <li
                class={`w-full min-[52rem]:w-auto ${enter}`}
                style={delay(i())}
                onAnimationEnd={(event) => {
                  // The entrance plays once: a move reinserts the card (without `moveBefore`),
                  // which would play it again. Other animations bubble up from inside the card.
                  if (event.target === event.currentTarget) {
                    event.currentTarget.classList.remove(...enter.split(' '));
                  }
                }}
              >
                <ModuleCard
                  tool={tool}
                  first={i() === 0}
                  last={i() === enabled().length - 1}
                />
              </li>
            )}
          </For>
        </ul>
      </Show>
    </>
  );
}
