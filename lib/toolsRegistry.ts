import { ToolDefinition } from './types';

export const toolsRegistry: ToolDefinition[] = [
  {
    id: 'interval-timer',
    name: 'Interval Timer',
    description: 'Custom HIIT and workout interval timer with saved workouts',
    icon: '⏱️',
    route: '/tools/interval-timer',
  },
  // Add new tools here. Example:
  // {
  //   id: 'my-new-tool',
  //   name: 'My Tool',
  //   description: 'What it does',
  //   icon: '🔧',
  //   route: '/tools/my-new-tool',
  // },
];

export function getTool(id: string) {
  return toolsRegistry.find(t => t.id === id);
}
