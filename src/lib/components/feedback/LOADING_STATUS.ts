import type { SectionStatus } from './SectionStatus.ts';

export const LOADING_STATUS = {
  kind: 'loading',
} as const satisfies SectionStatus<never>;
