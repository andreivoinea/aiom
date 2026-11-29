import { createMemo, For, Show, useContext, type ParentProps } from 'solid-js';
import { enabledTools } from './modules/registry';
import { accountOf, SyncContext } from './sync/session';
import { syncWarning } from './sync/status';
import { StorageWarning, Warning } from './user/StorageWarning';
import { UserContext } from './user/store';

const navLink =
  'shrink-0 whitespace-nowrap rounded-md px-3 py-1.5 text-sm text-slate-600 hover:bg-slate-100 hover:text-slate-900 aria-[current=page]:bg-slate-200 aria-[current=page]:font-medium aria-[current=page]:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white dark:aria-[current=page]:bg-slate-800 dark:aria-[current=page]:text-white';

export function Layout(props: ParentProps) {
  const user = useContext(UserContext);
  const sync = useContext(SyncContext);
  const enabled = createMemo(() => enabledTools(user.doc.enabledTools));
  const photo = () => accountOf(sync.state())?.photoUrl;
  return (
    <div class="flex min-h-dvh flex-col">
      <header class="sticky top-0 z-10 border-b border-slate-200 bg-white/90 backdrop-blur dark:border-slate-800 dark:bg-slate-900/90">
        {/* Phones: the nav wraps to its own row and scrolls sideways. */}
        <div class="mx-auto flex w-full max-w-5xl flex-wrap items-center gap-x-4 px-4">
          <a
            href="/"
            class="flex h-14 items-center text-lg font-bold tracking-tight"
          >
            AIOM
          </a>
          <nav
            aria-label="Tools"
            class="order-last flex w-full gap-1 overflow-x-auto pb-2 sm:order-none sm:w-auto sm:min-w-0 sm:flex-1 sm:pb-0"
          >
            <a href="/tools" class={navLink}>
              All tools
            </a>
            <For each={enabled()}>
              {(tool) => (
                <a href={`/tools/${tool.id}`} class={navLink}>
                  {tool.title}
                </a>
              )}
            </For>
          </nav>
          <a
            href="/me"
            aria-label="User page"
            class="ml-auto flex size-9 items-center justify-center overflow-hidden rounded-full bg-slate-200 text-slate-700 hover:bg-slate-300 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
          >
            <Show
              when={photo()}
              fallback={
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  stroke-width="2"
                  stroke-linecap="round"
                  aria-hidden="true"
                  class="size-5"
                >
                  <circle cx="12" cy="8" r="4" />
                  <path d="M4 21a8 8 0 0 1 16 0" />
                </svg>
              }
            >
              {(url) => (
                <img
                  src={url()}
                  alt=""
                  referrerpolicy="no-referrer"
                  class="size-full object-cover"
                />
              )}
            </Show>
          </a>
        </div>
      </header>
      <main class="mx-auto w-full max-w-5xl flex-1 px-4 py-6">
        <StorageWarning />
        <Warning text={syncWarning(sync.state(), user.saving())} />
        {props.children}
      </main>
      <footer class="border-t border-slate-200 dark:border-slate-800">
        <div class="mx-auto w-full max-w-5xl space-y-1 px-4 py-4 text-xs text-slate-600 dark:text-slate-400">
          <p>
            Game data by the{' '}
            <a href="https://shminer.miraheze.org" class="text-link">
              Idle Obelisk Miner Wiki
            </a>{' '}
            contributors, licensed under{' '}
            <a
              href="https://creativecommons.org/licenses/by-nc-sa/4.0/"
              class="text-link"
            >
              CC BY-NC-SA 4.0
            </a>
            ; values were extracted and restructured. Credit for strategies: the
            Idle Obelisk Miner Discord community.
          </p>
          <p class="flex gap-4">
            <a href="/privacy" class="text-link">
              Privacy
            </a>
            <a href="/credits" class="text-link">
              Credits
            </a>
          </p>
        </div>
      </footer>
    </div>
  );
}
