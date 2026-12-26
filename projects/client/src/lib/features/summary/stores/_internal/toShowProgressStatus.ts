import { LOADING_STATUS } from '$lib/components/feedback/LOADING_STATUS.ts';
import type { SectionStatus } from '$lib/components/feedback/SectionStatus.ts';
import { toSectionStatus } from '$lib/features/query/toSectionStatus.ts';
import type { ShowProgressDetail } from '$lib/requests/models/ShowProgressDetail.ts';
import type { QueryObserverResult } from '@tanstack/query-core';

// Trakt answers a show with no plays with its aired count and none completed.
const hasNoPlays = ({ completed }: ShowProgressDetail) => completed === 0;

export function toShowProgressStatus(
  result: QueryObserverResult<ShowProgressDetail> | undefined,
): SectionStatus<ShowProgressDetail> {
  if (!result) return LOADING_STATUS;

  return toSectionStatus({ result, isEmpty: hasNoPlays });
}
