import type { RouteProps } from '@solidjs/router';
import { dynamic } from '@solidjs/web';
import { createMemo, Loading, Show, useContext } from 'solid-js';
import { findTool } from '../modules/registry';
import { UserContext } from '../user/store';

export function ToolPage(props: RouteProps<'/tools/:id'>) {
  const user = useContext(UserContext);
  const tool = createMemo(() => {
    const found = findTool(props.params.id);
    return found && user.doc.enabledTools.includes(found.id)
      ? found
      : undefined;
  });
  const Tool = dynamic(() => tool()?.component);
  return (
    <Show
      when={tool()}
      fallback={
        <section class="space-y-2">
          <h1 class="text-2xl font-semibold">Tool not available</h1>
          <p>
            This tool does not exist or is not enabled.{' '}
            <a href="/tools" class="text-link">
              Browse the tools
            </a>
            .
          </p>
        </section>
      }
    >
      {(found) => (
        <section class="space-y-4">
          <h1 class="text-2xl font-semibold">{found().title}</h1>
          <Loading fallback={<p>Loading…</p>}>
            <Tool />
          </Loading>
        </section>
      )}
    </Show>
  );
}
