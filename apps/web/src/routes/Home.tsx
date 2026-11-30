import { ENGINE_VERSION } from '@aiom/engine';
import { createMemo, For, Show, useContext } from 'solid-js';
import { enabledTools } from '../modules/registry';
import { UserContext } from '../user/store';

const enter = 'motion-safe:animate-enter motion-reduce:animate-fade';
/** Gaps shrink down the list; the tail of a long list arrives together. */
const delays = [40, 80, 110, 135, 155, 170];
const delay = (i: number) => ({
  'animation-delay': `${String(delays[Math.min(i, delays.length - 1)])}ms`,
});

export function Home() {
  const user = useContext(UserContext);
  const enabled = createMemo(() => enabledTools(user.doc.enabledTools));
  return (
    <section class="space-y-10">
      <div class={`space-y-3 ${enter}`}>
        <h1 class="text-3xl font-semibold tracking-tight text-balance sm:text-4xl">
          Idle Obelisk Miner companion
        </h1>
        <p class="text-[13px] font-medium text-slate-500 tabular-nums dark:text-slate-400">
          Engine v{ENGINE_VERSION}
        </p>
      </div>
      <Show
        when={enabled().length > 0}
        fallback={
          <p
            class={`rounded-xl border border-dashed border-slate-300 p-6 text-slate-600 dark:border-slate-700 dark:text-slate-400 ${enter}`}
            style={delay(0)}
          >
            No tools enabled yet.{' '}
            <a href="/tools" class="text-link">
              Browse the tools
            </a>{' '}
            and enable the ones you want.
          </p>
        }
      >
        <div class="space-y-4">
          <h2 class="text-sm font-medium text-slate-500 dark:text-slate-400">
            Your tools
          </h2>
          <ul class="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            <For each={enabled()}>
              {(tool, i) => (
                <li class={enter} style={delay(i())}>
                  <a
                    href={`/tools/${tool.id}`}
                    class="group flex h-full flex-col gap-1 rounded-xl border border-slate-200 bg-white p-5 transition-[translate,scale,border-color,box-shadow] duration-[120ms] ease-ui hover:-translate-y-0.5 hover:duration-150 hover:border-slate-300 hover:shadow-[0_8px_24px_-12px_rgb(15_23_42/0.18)] active:translate-y-0 active:scale-[0.985] motion-reduce:transition-[border-color,box-shadow] motion-reduce:active:scale-100 motion-reduce:hover:translate-y-0 dark:border-slate-800 dark:bg-slate-900 dark:hover:border-slate-700 dark:hover:shadow-none"
                  >
                    <span class="flex items-center justify-between gap-3 font-medium tracking-tight">
                      {tool.title}
                      <svg
                        viewBox="0 0 16 16"
                        fill="none"
                        stroke="currentColor"
                        stroke-width="1.5"
                        stroke-linecap="round"
                        stroke-linejoin="round"
                        aria-hidden="true"
                        class="size-4 shrink-0 text-slate-400 transition-[translate,color] duration-[120ms] ease-ui group-hover:translate-x-[3px] group-hover:duration-150 group-hover:text-sky-600 motion-reduce:transition-colors motion-reduce:group-hover:translate-x-0 dark:text-slate-500 dark:group-hover:text-sky-400"
                      >
                        <path d="M3 8h10M9 4l4 4-4 4" />
                      </svg>
                    </span>
                    <span class="text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                      {tool.description}
                    </span>
                  </a>
                </li>
              )}
            </For>
          </ul>
        </div>
      </Show>
    </section>
  );
}
