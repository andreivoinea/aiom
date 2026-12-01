import { createMemo, For, Show, useContext } from 'solid-js';
import { Icon } from '../icons/Icon';
import { enabledTools } from '../modules/registry';
import type { ToolModule } from '../modules/types';
import { UserContext } from '../user/store';
import { iconButton } from './iconButton';
import { ModuleView } from './ModuleView';

const enter = 'motion-safe:animate-enter motion-reduce:animate-fade';
/** Gaps shrink down the list; the tail of a long list arrives together. */
const delays = [40, 80, 110, 135, 155, 170];
const delay = (i: number) => ({
  'animation-delay': `${String(delays[Math.min(i, delays.length - 1)])}ms`,
});

/**
 * Every card is 520px tall, and 380px wide once two fit side by side (full width below). 380px puts
 * four cards across the 1600px column (4 × 380 + 3 × 16 gap = 1568 = 1600 − 2 × 16 padding) and
 * keeps a form readable; 520px fits a 768px laptop screen under the top bar. Two fit from 52rem
 * (832px): 2 × 380 + 16 gap + 2 × 16 padding = 808, plus room for a scrollbar.
 */
function ModuleCard(props: { tool: ToolModule }) {
  return (
    <article
      aria-label={props.tool.title}
      class="flex h-130 w-full flex-col overflow-hidden rounded-xl border border-neutral-200 bg-white min-[52rem]:w-95 dark:border-neutral-800 dark:bg-neutral-900"
    >
      <header class="flex h-12 shrink-0 items-center gap-2.5 border-b border-neutral-200 pr-1.5 pl-4 dark:border-neutral-800">
        <Icon
          name={props.tool.icon}
          class="size-4 text-fuchsia-600 drop-shadow-glow dark:text-fuchsia-400"
        />
        <h2 class="min-w-0 flex-1 truncate text-sm font-semibold tracking-tight">
          {props.tool.title}
        </h2>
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
            <a
              href="/tools"
              class="flex h-9 items-center gap-2 rounded-md bg-fuchsia-700 px-3 text-sm font-medium text-white transition-[background-color,scale] duration-150 ease-ui hover:bg-fuchsia-800 active:scale-[0.97] motion-reduce:active:scale-100 dark:ring-1 dark:ring-fuchsia-600 dark:ring-inset"
            >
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
              >
                <ModuleCard tool={tool} />
              </li>
            )}
          </For>
        </ul>
      </Show>
    </>
  );
}
