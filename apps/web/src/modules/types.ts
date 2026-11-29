import type { Component } from 'solid-js';

/** A calculator tool. Tools exist only in code (see registry.ts); each user enables the ones they want. */
export interface ToolModule {
  /** URL segment (`/tools/:id`) and the key saved in the user's enabled tools. Never rename it. */
  readonly id: string;
  readonly title: string;
  readonly description: string;
  /** Wrap in `lazy()` so a tool's code loads only when it is opened. */
  readonly component: Component;
}
