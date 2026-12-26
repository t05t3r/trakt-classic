import { PLACEHOLDERS } from '$lib/features/image/placeholders.ts';
import type { ImageUrl } from '$lib/requests/models/ImageUrlSchema.ts';
import type { Season } from '$lib/requests/models/Season.ts';
import type { ShowEntry } from '$lib/requests/models/ShowEntry.ts';
import type { QueryObserverResult } from '@tanstack/query-core';
import { isUnsettled } from './isUnsettled.ts';

type SeasonPosterInput = {
  season: number;
  show: ShowEntry | undefined;
  // Read for the season's own show; undefined until then.
  seasons: QueryObserverResult<ReadonlyArray<Season>> | undefined;
};

export type SeasonPoster = { src: ImageUrl };

export function toSeasonPoster(
  { season, show, seasons }: SeasonPosterInput,
): SeasonPoster {
  if (!show || isUnsettled(seasons)) return { src: PLACEHOLDERS.poster };

  const entry = seasons?.data?.find(({ number }) => number === season);

  return { src: entry?.poster?.url.thumb ?? show.poster.url.thumb };
}
