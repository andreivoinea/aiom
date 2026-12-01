import { lazy } from 'solid-js';
import type { ToolModule } from '../types';

export const lootbugAdvisor: ToolModule = {
  id: 'lootbug-advisor',
  title: 'Lootbug advisor',
  description: 'What each gem buff costs and the gems it brings back.',
  category: 'lootbugs',
  icon: 'game:gem',
  component: lazy(() => import('./LootbugAdvisorTool'), {
    export: 'LootbugAdvisorTool',
  }),
};
