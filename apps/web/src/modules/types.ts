import type { Component } from 'solid-js';
import type { IconName } from '../icons/Icon';
import type { CategoryId } from './categories';

/**
 * A calculator module. Modules exist only in code (see registry.ts); each user enables the ones they want.
 *
 * A module saves its choices with `useToolSettings`. A result other modules may use is a pure
 * `@aiom/engine` function of (profile, that module's settings). The producer's settings schema and
 * defaults live in `@aiom/engine` next to that function: a consumer imports them from there (never
 * from another module's folder), reads the producer's stored settings with them and calls the same
 * function.
 */
export interface ToolModule {
  /** URL segment (`/tools/:id`) and the key saved in the user's enabled tools. Never rename it. */
  readonly id: string;
  readonly title: string;
  /** One short line for the explorer. */
  readonly description: string;
  /** The game system it belongs to. */
  readonly category: CategoryId;
  /** Rendered only through `<Icon>`, which is where game art would plug in. */
  readonly icon: IconName;
  /**
   * Wrap in `lazy()` so a module's code loads only when it is shown. It renders inside a CSS
   * container (`@container`): a dashboard card or the full-width module page.
   */
  readonly component: Component;
}
