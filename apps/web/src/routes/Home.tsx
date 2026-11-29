import { ENGINE_VERSION } from '@aiom/engine';
import { createMemo, For, Show, useContext } from 'solid-js';
import { enabledTools } from '../modules/registry';
import { UserContext } from '../user/store';

export function Home() {
  const user = useContext(UserContext);
  const enabled = createMemo(() => enabledTools(user.doc.enabledTools));
  return (
    <section class="space-y-6">
      <div class="space-y-2">
        <h1 class="text-2xl font-semibold">Idle Obelisk Miner companion</h1>
        <p class="text-sm text-slate-600 dark:text-slate-400">
          Engine v{ENGINE_VERSION}
        </p>
      </div>
      <Show
        when={enabled().length > 0}
        fallback={
          <p>
            No tools enabled yet.{' '}
            <a href="/tools" class="text-link">
              Browse the tools
            </a>{' '}
            and enable the ones you want.
          </p>
        }
      >
        <h2 class="text-lg font-semibold">Your tools</h2>
        <ul class="grid gap-3 sm:grid-cols-2">
          <For each={enabled()}>
            {(tool) => (
              <li>
                <a
                  href={`/tools/${tool.id}`}
                  class="block rounded-lg border border-slate-200 bg-white p-4 hover:border-slate-400 dark:border-slate-800 dark:bg-slate-900 dark:hover:border-slate-600"
                >
                  <span class="font-medium">{tool.title}</span>
                  <span class="block text-sm text-slate-600 dark:text-slate-400">
                    {tool.description}
                  </span>
                </a>
              </li>
            )}
          </For>
        </ul>
      </Show>
    </section>
  );
}
