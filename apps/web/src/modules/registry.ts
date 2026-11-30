import { lootbugAdvisor } from './lootbug-advisor';
import { starGain } from './star-gain';
import type { ToolModule } from './types';

/** Every tool the app ships, in display order. Add a tool by listing it here. */
export const tools: readonly ToolModule[] = [starGain, lootbugAdvisor];

export const findTool = (id: string): ToolModule | undefined =>
  tools.find((tool) => tool.id === id);

/** The shipped tools among `ids`, in registry order. */
export const enabledTools = (ids: readonly string[]): ToolModule[] =>
  tools.filter((tool) => ids.includes(tool.id));
