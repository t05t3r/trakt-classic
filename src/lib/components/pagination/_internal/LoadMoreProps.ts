import type { LoadMoreSteps } from './LoadMoreSteps.ts';

export type LoadMoreProps = LoadMoreSteps & {
  variant?: 'dark';
  // In the flow with its own space; omitted, the buttons hang out of it.
  placement?: 'flow';
};
