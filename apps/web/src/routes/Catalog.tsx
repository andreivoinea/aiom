import { createMemo, createSignal, For, Show, useContext } from 'solid-js';
import { Icon } from '../icons/Icon';
import { categories, type CategoryId } from '../modules/categories';
import { tools } from '../modules/registry';
import type { ToolModule } from '../modules/types';
import { UserContext } from '../user/store';
import { withToolEnabled } from '../user/userDoc';
import { accentButton, iconButton, outlineButton } from './iconButton';

const byTitle = (a: ToolModule, b: ToolModule) =>
  a.title.localeCompare(b.title);

/** Categories by label, each with its modules whose title contains `query`, by title. */
const sections = (query: string) => {
  const needle = query.trim().toLowerCase();
  const matches = tools.filter((tool) =>
    tool.title.toLowerCase().includes(needle),
  );
  return (Object.keys(categories) as CategoryId[])
    .map((id) => ({
      ...categories[id],
      tools: matches.filter((tool) => tool.category === id).sort(byTitle),
    }))
    .filter((section) => section.tools.length > 0)
    .sort((a, b) => a.label.localeCompare(b.label));
};

/** What the search status announces for `count` matching modules. */
const matchText = (count: number) =>
  count === 0
    ? 'No modules match.'
    : `${String(count)} ${count === 1 ? 'module matches' : 'modules match'}.`;

export function Catalog() {
  const user = useContext(UserContext);
  const [query, setQuery] = createSignal('');
  const shown = createMemo(() => sections(query()));
  const count = () =>
    shown().reduce((total, section) => total + section.tools.length, 0);
  const isEnabled = (id: string) => user.doc.enabledTools.includes(id);
  const toggle = (id: string) => {
    user.update((doc) =>
      withToolEnabled(doc, id, !doc.enabledTools.includes(id)),
    );
  };
  return (
    <section class="mx-auto max-w-2xl space-y-6">
      <div class="space-y-4">
        <h1 class="text-2xl font-semibold tracking-tight">Modules</h1>
        <label class="flex h-10 items-center gap-2 rounded-lg border border-neutral-300 bg-white px-3 text-neutral-500 focus-within:border-fuchsia-500 focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-fuchsia-500 motion-safe:focus-within:animate-focus-in dark:border-neutral-700 dark:bg-neutral-900 dark:text-neutral-400">
          <Icon name="search" />
          <input
            type="search"
            aria-label="Search modules"
            placeholder="Search modules"
            value={query()}
            onInput={(event) => setQuery(event.currentTarget.value)}
            class="h-full min-w-0 flex-1 bg-transparent text-sm text-neutral-900 outline-none placeholder:text-neutral-500 dark:text-neutral-100 dark:placeholder:text-neutral-400"
          />
        </label>
      </div>
      <p
        role="status"
        class={
          count() > 0
            ? 'sr-only'
            : 'text-sm text-neutral-600 dark:text-neutral-400'
        }
      >
        {matchText(count())}
      </p>
      <For each={shown()}>
        {(section) => (
          <section aria-label={section.label} class="space-y-2">
            <h2 class="flex items-center gap-2 text-sm font-medium text-neutral-500 dark:text-neutral-400">
              <Icon name={section.icon} />
              {section.label}
            </h2>
            <ul class="divide-y divide-neutral-200 rounded-xl border border-neutral-200 bg-white dark:divide-neutral-800 dark:border-neutral-800 dark:bg-neutral-900">
              <For each={section.tools}>
                {(tool) => (
                  <li class="flex items-start gap-3 py-2 pr-2 pl-4">
                    <Icon
                      name={tool.icon}
                      class="size-5 shrink-0 text-fuchsia-600 drop-shadow-glow dark:text-fuchsia-400"
                    />
                    {/* The actions wrap under the description once the text would get under 10rem. */}
                    <div class="flex min-w-0 flex-1 flex-wrap items-center gap-x-3 gap-y-2">
                      <div class="min-w-0 flex-1 basis-40">
                        <h3 class="text-sm font-medium">{tool.title}</h3>
                        <p class="text-sm text-neutral-600 dark:text-neutral-400">
                          {tool.description}
                        </p>
                      </div>
                      <div class="flex min-w-38 justify-end gap-3">
                        <Show when={isEnabled(tool.id)}>
                          <a
                            href={`/tools/${tool.id}`}
                            aria-label={`Open ${tool.title}`}
                            class={iconButton}
                          >
                            <Icon name="maximize-2" />
                          </a>
                        </Show>
                        <button
                          type="button"
                          aria-label={`${isEnabled(tool.id) ? 'Remove' : 'Add'} ${tool.title}`}
                          class={
                            isEnabled(tool.id) ? outlineButton : accentButton
                          }
                          onClick={() => {
                            toggle(tool.id);
                          }}
                        >
                          <Icon name={isEnabled(tool.id) ? 'minus' : 'plus'} />
                          {isEnabled(tool.id) ? 'Remove' : 'Add'}
                        </button>
                      </div>
                    </div>
                  </li>
                )}
              </For>
            </ul>
          </section>
        )}
      </For>
    </section>
  );
}
