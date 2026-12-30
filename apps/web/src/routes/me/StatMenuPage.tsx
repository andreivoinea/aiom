import type { RouteProps } from '@solidjs/router';
import { createMemo, Match, Show, Switch } from 'solid-js';
import { Icon } from '../../icons/Icon';
import { iconButton } from '../iconButton';
import { ArrayViews } from './ArrayViews';
import { findStatMenu, skillTreeMenu } from './statMenus';
import { StatList } from './StatList';

/** One tile of the stats grid: its stats, and the pets' or the skill tree's levels. */
export function StatMenuPage(props: RouteProps<'/me/stats/:menu'>) {
  const menu = createMemo(() => findStatMenu(props.params.menu));
  return (
    <div class="mx-auto max-w-5xl space-y-4">
      <header class="flex items-center gap-3">
        <a
          href="/me"
          aria-label="Back to your page"
          class={`-ml-2 ${iconButton}`}
        >
          <Icon name="arrow-left" class="size-5" />
        </a>
        <h1 class="text-2xl font-semibold">
          {menu()?.title ?? 'Menu not found'}
        </h1>
      </header>
      <Show
        when={menu()}
        fallback={
          <p>
            No stat menu is called that.{' '}
            <a href="/me" class="text-link">
              See every menu
            </a>
            .
          </p>
        }
      >
        {(found) => (
          <Switch>
            <Match when={found() === skillTreeMenu}>
              <ArrayViews
                only="skill_tree_nodes_array"
                fallback={noExport("skill tree's")}
              />
            </Match>
            <Match when={found().title === 'Pets'}>
              <ArrayViews only="pet_array" fallback={noExport("pets'")} />
              <StatList menu={found()} />
            </Match>
            <Match when={true}>
              <StatList menu={found()} />
            </Match>
          </Switch>
        )}
      </Show>
    </div>
  );
}

const noExport = (what: string) => (
  <p class="text-sm text-neutral-600 dark:text-neutral-400">
    The {what} levels come from your export: import one on{' '}
    <a href="/me" class="text-link">
      your page
    </a>{' '}
    to see and edit them.
  </p>
);
