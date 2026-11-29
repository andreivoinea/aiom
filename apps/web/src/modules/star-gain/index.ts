import { lazy } from 'solid-js';
import type { ToolModule } from '../types';

export const starGain: ToolModule = {
  id: 'star-gain',
  title: 'Star gain estimator',
  description:
    'Stars and Super Stars per hour, online and offline, and the time to a star goal.',
  component: lazy(() => import('./StarGainTool'), { export: 'StarGainTool' }),
};
