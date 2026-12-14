import type { SectionStatus } from '$lib/components/feedback/SectionStatus.ts';

export const READY_STATUS = {
  kind: 'ready',
  data: ['Heretic'],
} as const satisfies SectionStatus<ReadonlyArray<string>>;
