import type { FailedStatus } from '$lib/components/feedback/SectionStatus.ts';
import { NOOP_FN } from '$lib/utils/NOOP_FN.ts';

export const FAILED_STATUS = {
  kind: 'error',
  retry: NOOP_FN,
} as const satisfies FailedStatus;
