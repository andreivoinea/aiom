import type { Component } from 'solid-js';

/**
 * A calculator tool. Tools exist only in code (see registry.ts); each user enables the ones they want.
 *
 * A tool saves its choices with `useToolSettings`. A result other tools may use is a pure
 * `@aiom/engine` function of (profile, that tool's settings). The producer's settings schema and
 * defaults live in `@aiom/engine` next to that function: a consumer imports them from there (never
 * from another tool's folder), reads the producer's stored settings with them and calls the same
 * function.
 */
export interface ToolModule {
  /** URL segment (`/tools/:id`) and the key saved in the user's enabled tools. Never rename it. */
  readonly id: string;
  readonly title: string;
  readonly description: string;
  /** Wrap in `lazy()` so a tool's code loads only when it is opened. */
  readonly component: Component;
}
