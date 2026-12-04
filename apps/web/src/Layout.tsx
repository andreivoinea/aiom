import { ENGINE_VERSION } from '@aiom/engine';
import { Show, useContext, type ParentProps } from 'solid-js';
import { Icon } from './icons/Icon';
import { hitArea } from './routes/iconButton';
import { accountOf, SyncContext } from './sync/session';
import { syncWarning } from './sync/status';
import { StorageWarning, Warning } from './user/StorageWarning';
import { UserContext } from './user/store';
import { GameArtCredit, WikiCredit } from './WikiCredit';

const modulesLink = `${hitArea} flex h-9 items-center gap-2 rounded-md px-3 text-sm font-medium text-neutral-600 transition-[background-color,color,scale] duration-150 ease-ui hover:bg-neutral-100 hover:text-neutral-900 active:scale-[0.97] aria-[current=page]:text-fuchsia-700 motion-reduce:active:scale-100 dark:text-neutral-400 dark:hover:bg-neutral-900 dark:hover:text-white dark:aria-[current=page]:text-fuchsia-400`;

/** Top bar, main column and footer share it. */
const column = 'mx-auto w-full max-w-400 px-4';

const footerLink =
  'inline-flex h-11 items-center text-neutral-600 transition-colors duration-150 hover:text-neutral-900 dark:text-neutral-400 dark:hover:text-white';

export function Layout(props: ParentProps) {
  const user = useContext(UserContext);
  const sync = useContext(SyncContext);
  const photo = () => accountOf(sync.state())?.photoUrl;
  return (
    <div class="flex min-h-dvh flex-col">
      <header class="sticky top-0 z-10 border-b border-neutral-200 bg-white dark:border-neutral-800 dark:bg-neutral-950">
        <nav aria-label="Primary" class={`${column} flex items-center gap-2`}>
          <a
            href="/"
            class="mr-auto flex h-14 items-center gap-2 text-lg font-semibold tracking-tight text-fuchsia-700 dark:text-fuchsia-400"
          >
            <img
              src="/pwa-64x64.png"
              alt=""
              width="32"
              height="32"
              class="size-8"
            />
            <span class="drop-shadow-glow">AIOM</span>
          </a>
          <a href="/tools" class={modulesLink}>
            <Icon name="layout-grid" />
            Modules
          </a>
          <a
            href="/me"
            aria-label="User page"
            class="group -mr-1 flex size-11 items-center justify-center rounded-full"
          >
            <span class="flex size-9 items-center justify-center overflow-hidden rounded-full bg-neutral-100 text-neutral-600 ring-1 ring-neutral-200 transition-[background-color,color,scale] duration-150 ease-ui group-hover:bg-neutral-200 group-hover:text-neutral-900 group-active:scale-95 motion-reduce:transition-colors motion-reduce:group-active:scale-100 dark:bg-neutral-900 dark:text-neutral-300 dark:ring-neutral-800 dark:group-hover:bg-neutral-800 dark:group-hover:text-white">
              <Show
                when={photo()}
                fallback={<Icon name="user" class="size-5" />}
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
        </nav>
      </header>
      <main class={`${column} flex-1 py-6 sm:py-10`}>
        <StorageWarning />
        <Warning text={syncWarning(sync.state(), user.saving())} />
        {props.children}
      </main>
      <footer class="border-t border-neutral-200 dark:border-neutral-800">
        <div
          class={`${column} flex flex-col gap-x-8 gap-y-2 py-6 text-sm text-neutral-600 sm:flex-row sm:items-start sm:justify-between dark:text-neutral-400`}
        >
          <p class="max-w-prose leading-relaxed">
            <WikiCredit /> <GameArtCredit /> Credit for strategies: the Idle
            Obelisk Miner Discord community.
          </p>
          <p class="flex shrink-0 items-center gap-6 sm:-my-3">
            <a href="/privacy" class={footerLink}>
              Privacy
            </a>
            <a href="/credits" class={footerLink}>
              Credits
            </a>
            <span class="text-xs text-neutral-500 tabular-nums dark:text-neutral-400">
              Engine v{ENGINE_VERSION}
            </span>
          </p>
        </div>
      </footer>
    </div>
  );
}
