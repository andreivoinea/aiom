import { lazy } from 'solid-js';
import type { ToolModule } from '../types';

export const bestFloor: ToolModule = {
  id: 'best-floor',
  title: 'Best floor to farm',
  description: 'The best floors for an ore, its bar or a vein.',
  category: 'floors',
  icon: 'layers',
  component: lazy(() => import('./BestFloorTool'), { export: 'BestFloorTool' }),
};
