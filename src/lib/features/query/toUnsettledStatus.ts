import { LOADING_STATUS } from '#lib/components/feedback/LOADING_STATUS.ts';
import type {
  FailedStatus,
  SectionStatus,
} from '#lib/components/feedback/SectionStatus.ts';
import { toFailedStatus } from './toFailedStatus.ts';

// Undefined once every read is known, for the caller to build its own status from them.
export function toUnsettledStatus(
  statuses: ReadonlyArray<SectionStatus<unknown>>,
): typeof LOADING_STATUS | FailedStatus | undefined {
  if (statuses.some(({ kind }) => kind === 'loading')) return LOADING_STATUS;

  return toFailedStatus(statuses);
}
