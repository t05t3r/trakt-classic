import type { SectionStatus } from '$lib/components/feedback/SectionStatus.ts';

export const EMPTY_STATUS = {
  kind: 'empty',
} as const satisfies SectionStatus<never>;
