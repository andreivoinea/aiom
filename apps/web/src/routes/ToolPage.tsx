import type { RouteProps } from '@solidjs/router';
import { createMemo, Show, useContext } from 'solid-js';
import { Icon } from '../icons/Icon';
import { findTool } from '../modules/registry';
import { UserContext } from '../user/store';
import { iconButton } from './iconButton';
import { ModuleView } from './ModuleView';

export function ToolPage(props: RouteProps<'/tools/:id'>) {
  const user = useContext(UserContext);
  const tool = createMemo(() => {
    const found = findTool(props.params.id);
    return found && user.doc.enabledTools.includes(found.id)
      ? found
      : undefined;
  });
  return (
    <Show
      when={tool()}
      fallback={
        <section class="space-y-2">
          <h1 class="text-2xl font-semibold">Module not available</h1>
          <p>
            This module does not exist or is not on your dashboard.{' '}
            <a href="/tools" class="text-link">
              Browse modules
            </a>
            .
          </p>
        </section>
      }
    >
      {(found) => (
        <section class="space-y-6">
          <header class="flex items-center gap-3">
            <a
              href="/"
              aria-label="Back to dashboard"
              class={`-ml-2 ${iconButton}`}
            >
              <Icon name="arrow-left" class="size-5" />
            </a>
            <Icon
              name={found().icon}
              class="size-6 text-fuchsia-600 drop-shadow-glow dark:text-fuchsia-400"
            />
            <h1 class="text-2xl font-semibold tracking-tight">
              {found().title}
            </h1>
          </header>
          <div class="@container">
            <ModuleView component={found().component} />
          </div>
        </section>
      )}
    </Show>
  );
}
