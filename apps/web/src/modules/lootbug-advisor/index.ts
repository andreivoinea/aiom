import { lazy } from 'solid-js';
import type { ToolModule } from '../types';

export const lootbugAdvisor: ToolModule = {
  id: 'lootbug-advisor',
  title: 'Lootbug advisor',
  description:
    'What each lootbug gem buff costs you and, where the wiki gives enough, the gems it brings back.',
  component: lazy(() => import('./LootbugAdvisorTool'), {
    export: 'LootbugAdvisorTool',
  }),
};
