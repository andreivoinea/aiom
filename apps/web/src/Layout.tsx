import { createMemo, For, Show, useContext, type ParentProps } from 'solid-js';
import { enabledTools } from './modules/registry';
import { accountOf, SyncContext } from './sync/session';
import { syncWarning } from './sync/status';
import { StorageWarning, Warning } from './user/StorageWarning';
import { UserContext } from './user/store';
import { WikiCredit } from './WikiCredit';

const navLink =
  'relative flex h-11 shrink-0 items-center whitespace-nowrap px-3 text-sm font-medium text-neutral-600 transition-colors duration-150 after:absolute after:inset-x-3 after:bottom-0 after:h-0.5 after:origin-left after:scale-x-0 after:rounded-full after:bg-fuchsia-600 after:drop-shadow-glow after:transition-transform after:duration-200 after:ease-ui hover:text-neutral-900 aria-[current=page]:text-neutral-900 aria-[current=page]:after:scale-x-100 motion-reduce:after:transition-none focus-visible:-outline-offset-2 focus-visible:animate-none sm:h-14 dark:text-neutral-400 dark:after:bg-fuchsia-400 dark:hover:text-white dark:aria-[current=page]:text-white';

const footerLink =
  'inline-flex h-11 items-center text-neutral-600 transition-colors duration-150 hover:text-neutral-900 dark:text-neutral-400 dark:hover:text-white';

export function Layout(props: ParentProps) {
  const user = useContext(UserContext);
  const sync = useContext(SyncContext);
  const enabled = createMemo(() => enabledTools(user.doc.enabledTools));
  const photo = () => accountOf(sync.state())?.photoUrl;
  return (
    <div class="flex min-h-dvh flex-col">
      <header class="sticky top-0 z-10 border-b border-neutral-200 bg-white dark:border-neutral-800 dark:bg-neutral-950">
        {/* Phones: the nav wraps to its own row and scrolls sideways. */}
        <div class="mx-auto flex w-full max-w-5xl flex-wrap items-center gap-x-6 px-4">
          <a
            href="/"
            class="flex h-14 items-center text-lg font-semibold tracking-tight text-fuchsia-700 drop-shadow-glow dark:text-fuchsia-400"
          >
            AIOM
          </a>
          <nav
            aria-label="Tools"
            class="order-last -mx-3 flex w-[calc(100%+1.5rem)] overflow-x-auto sm:order-none sm:mx-0 sm:w-auto sm:min-w-0 sm:flex-1"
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
            class="group -mr-1 ml-auto flex size-11 items-center justify-center rounded-full"
          >
            <span class="flex size-9 items-center justify-center overflow-hidden rounded-full bg-neutral-100 text-neutral-600 ring-1 ring-neutral-200 transition-[background-color,color,scale] duration-150 ease-ui group-hover:bg-neutral-200 group-hover:text-neutral-900 group-active:scale-95 motion-reduce:transition-colors motion-reduce:group-active:scale-100 dark:bg-neutral-900 dark:text-neutral-300 dark:ring-neutral-800 dark:group-hover:bg-neutral-800 dark:group-hover:text-white">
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
            </span>
          </a>
        </div>
      </header>
      <main class="mx-auto w-full max-w-5xl flex-1 px-4 py-8 sm:py-12">
        <StorageWarning />
        <Warning text={syncWarning(sync.state(), user.saving())} />
        {props.children}
      </main>
      <footer class="border-t border-neutral-200 dark:border-neutral-800">
        <div class="mx-auto flex w-full max-w-5xl flex-col gap-x-8 gap-y-2 px-4 py-6 text-sm text-neutral-600 sm:flex-row sm:items-start sm:justify-between dark:text-neutral-400">
          <p class="max-w-prose leading-relaxed">
            <WikiCredit /> Credit for strategies: the Idle Obelisk Miner Discord
            community.
          </p>
          <p class="flex shrink-0 gap-6 sm:-my-3">
            <a href="/privacy" class={footerLink}>
              Privacy
            </a>
            <a href="/credits" class={footerLink}>
              Credits
            </a>
          </p>
        </div>
      </footer>
    </div>
  );
}
