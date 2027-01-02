import type { ResolvedPathname } from '$app/types';
import type { ProgressListFilter } from '#lib/features/lists/ProgressListFilter.ts';

export type ListRowActionsProps = {
  href: ResolvedPathname;
  name: string;
  progress?: ProgressListFilter;
  // Undefined until known; null once its read failed.
  count: number | null | undefined;
};
