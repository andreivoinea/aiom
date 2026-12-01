import { dynamic } from '@solidjs/web';
import { Errored, Loading, type Component } from 'solid-js';

/**
 * A module's lazy component with its loading and error states. Without the error boundary, a chunk
 * that fails to load (offline) leaves the async pending and holds every later update, navigation
 * included.
 */
export function ModuleView(props: { component: Component }) {
  const Module = dynamic(() => props.component);
  return (
    <Errored
      fallback={
        <p class="text-sm text-neutral-600 dark:text-neutral-400">
          This module didn't load. Check your connection and reload the page.
        </p>
      }
    >
      <Loading
        fallback={
          <p class="text-sm text-neutral-500 dark:text-neutral-400">Loading…</p>
        }
      >
        <Module />
      </Loading>
    </Errored>
  );
}
