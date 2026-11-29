import { For, Show, useContext } from 'solid-js';
import { tools } from '../modules/registry';
import { UserContext } from '../user/store';
import { withToolEnabled } from '../user/userDoc';

const button =
  'rounded-md px-3 py-1.5 text-sm font-medium border border-transparent';
const enableButton = 'bg-sky-700 text-white hover:bg-sky-800';
const disableButton =
  'border-slate-300 hover:bg-slate-100 dark:border-slate-700 dark:hover:bg-slate-800';

export function Catalog() {
  const user = useContext(UserContext);
  const isEnabled = (id: string) => user.doc.enabledTools.includes(id);
  const toggle = (id: string) => {
    user.update((doc) =>
      withToolEnabled(doc, id, !doc.enabledTools.includes(id)),
    );
  };
  return (
    <section class="space-y-4">
      <div class="space-y-1">
        <h1 class="text-2xl font-semibold">Tools</h1>
        <p class="text-sm text-slate-600 dark:text-slate-400">
          Enable the tools you want on your home page and in the top bar.
        </p>
      </div>
      <ul class="grid gap-3 sm:grid-cols-2">
        <For each={tools}>
          {(tool) => (
            <li class="flex flex-col gap-3 rounded-lg border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
              <div>
                <h2 class="font-medium">{tool.title}</h2>
                <p class="text-sm text-slate-600 dark:text-slate-400">
                  {tool.description}
                </p>
              </div>
              <div class="flex items-center gap-3">
                <button
                  type="button"
                  aria-label={`${isEnabled(tool.id) ? 'Disable' : 'Enable'} ${tool.title}`}
                  class={[
                    button,
                    isEnabled(tool.id) ? disableButton : enableButton,
                  ]}
                  onClick={() => {
                    toggle(tool.id);
                  }}
                >
                  {isEnabled(tool.id) ? 'Disable' : 'Enable'}
                </button>
                <Show when={isEnabled(tool.id)}>
                  <a
                    href={`/tools/${tool.id}`}
                    aria-label={`Open ${tool.title}`}
                    class="text-link text-sm"
                  >
                    Open
                  </a>
                </Show>
              </div>
            </li>
          )}
        </For>
      </ul>
    </section>
  );
}
