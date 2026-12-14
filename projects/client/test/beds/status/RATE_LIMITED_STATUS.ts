import type { FailedStatus } from '$lib/components/feedback/SectionStatus.ts';
import { NOOP_FN } from '$lib/utils/NOOP_FN.ts';

export const RATE_LIMITED_STATUS = {
  kind: 'error',
  retry: NOOP_FN,
  isRateLimited: true,
} as const satisfies FailedStatus;
