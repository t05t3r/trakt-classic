import type { ResolvedPathname } from '$app/types';

export type ErrorPageProps = {
  frame: 'shell' | 'bare';
  status?: number;
  help?: string;
  retry?: () => void;
  homeHref?: ResolvedPathname;
};
