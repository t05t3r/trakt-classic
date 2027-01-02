import { LOADING_STATUS } from '$lib/components/feedback/LOADING_STATUS.ts';
import type { SectionStatus } from '$lib/components/feedback/SectionStatus.ts';
import { toSectionStatus } from '$lib/features/query/toSectionStatus.ts';
import type { EpisodeStats } from '$lib/requests/models/EpisodeStats.ts';
import type { QueryObserverResult } from '@tanstack/query-core';

export function toCommentsStatus(
  result: QueryObserverResult<EpisodeStats> | undefined,
): SectionStatus<number> {
  if (!result) return LOADING_STATUS;

  return toSectionStatus({
    result,
    select: (stats) => stats.comments,
    isEmpty: (count) => count === 0,
  });
}
