import { bestFloor } from './best-floor';
import { dinoQuest } from './dino-quest';
import { lootbugAdvisor } from './lootbug-advisor';
import { starGain } from './star-gain';
import type { ToolModule } from './types';

/** Every tool the app ships. Add a tool by listing it here. */
export const tools: readonly ToolModule[] = [
  starGain,
  lootbugAdvisor,
  bestFloor,
  dinoQuest,
];

export const findTool = (id: string): ToolModule | undefined =>
  tools.find((tool) => tool.id === id);

/** The shipped tools among `ids`, each once, in the order the user enabled them. */
export const enabledTools = (ids: readonly string[]): ToolModule[] =>
  [...new Set(ids)].flatMap((id) => findTool(id) ?? []);
