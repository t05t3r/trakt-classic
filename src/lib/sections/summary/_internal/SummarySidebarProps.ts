import type { SummaryInfoProps } from '#lib/sections/summary/SummaryInfoProps.ts';

export type SummarySidebarProps =
  & Pick<SummaryInfoProps, 'art' | 'aside' | 'sections'>
  & { activeId: string | undefined };
