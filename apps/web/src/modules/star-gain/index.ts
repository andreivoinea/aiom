import { lazy } from 'solid-js';
import type { ToolModule } from '../types';

export const starGain: ToolModule = {
  id: 'star-gain',
  title: 'Star gain estimator',
  description: 'Stars per hour and the time to a star goal.',
  category: 'stargazing',
  icon: 'game:star',
  component: lazy(() => import('./StarGainTool'), { export: 'StarGainTool' }),
};
