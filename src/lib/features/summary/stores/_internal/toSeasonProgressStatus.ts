import { LOADING_STATUS } from '#lib/components/feedback/LOADING_STATUS.ts';
import type { SectionStatus } from '#lib/components/feedback/SectionStatus.ts';
import { toSectionStatus } from '#lib/features/query/toSectionStatus.ts';
import type { ShowProgressDetail } from '#lib/requests/models/ShowProgressDetail.ts';
import { SPECIALS } from '#lib/utils/media/SPECIALS.ts';
import type { QueryObserverResult } from '@tanstack/query-core';

type SeasonEntry = ShowProgressDetail['seasons'][number];

// Null, not undefined, so a season the progress does not list reads as empty, not loading.
const toSeasonEntry =
  (season: number) =>
  ({ seasons }: ShowProgressDetail): SeasonEntry | null =>
    seasons.find(({ number }) => number === season) ?? null;

// The progress leaves the specials out, so season 0 has no entry to read.
export function toSeasonProgressStatus(
  season: number,
  result: QueryObserverResult<ShowProgressDetail> | undefined,
): SectionStatus<SeasonEntry> | undefined {
  if (season === SPECIALS) return undefined;
  if (!result) return LOADING_STATUS;

  return toSectionStatus({
    result,
    select: toSeasonEntry(season),
    isEmpty: (entry) => entry === null,
  });
}
