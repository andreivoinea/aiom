import { lazy } from 'solid-js';
import type { ToolModule } from '../types';

/** Placeholder that keeps the enable/open flow real. Delete it when the first real tool lands. */
export const sample: ToolModule = {
  id: 'sample',
  title: 'Sample tool',
  description: 'A placeholder that shows how tools plug in.',
  component: lazy(() => import('./SampleTool'), { export: 'SampleTool' }),
};
