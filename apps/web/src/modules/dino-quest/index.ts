import { lazy } from 'solid-js';
import type { ToolModule } from '../types';

export const dinoQuest: ToolModule = {
  id: 'dino-quest',
  title: 'Dino quest',
  description:
    'Your quest XP per day for each arch build, and when you reach ranks 9 and 10.',
  category: 'archaeology',
  icon: 'game:pet-dino',
  component: lazy(() => import('./DinoQuestTool'), {
    export: 'DinoQuestTool',
  }),
};
