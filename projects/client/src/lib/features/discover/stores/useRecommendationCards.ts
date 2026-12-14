import type { SectionStatus } from '$lib/components/feedback/SectionStatus.ts';
import {
  type DiscoverCardData,
  toDiscoverCard,
} from '$lib/features/discover/toDiscoverCard.ts';
import { toIgnoreWatchedFilter } from '$lib/features/discover/toIgnoreWatchedFilter.ts';
import {
  type HideTarget,
  useHideRecommendation,
} from '$lib/features/media-actions/stores/useHideRecommendation.ts';
import { toSectionStatus } from '$lib/features/query/toSectionStatus.ts';
import { useQuery } from '$lib/features/query/useQuery.ts';
import type { MediaEntry } from '$lib/requests/models/MediaEntry.ts';
import type { MediaType } from '$lib/requests/models/MediaType.ts';
import type { MovieEntry } from '$lib/requests/models/MovieEntry.ts';
import type { ShowEntry } from '$lib/requests/models/ShowEntry.ts';
import { recommendedMoviesQuery } from '$lib/requests/queries/recommendations/recommendedMoviesQuery.ts';
import { recommendedShowsQuery } from '$lib/requests/queries/recommendations/recommendedShowsQuery.ts';
import { isEmpty } from '$lib/utils/array/isEmpty.ts';
import { combineLatest, map, type Observable } from 'rxjs';

export type RecommendationCard = Readonly<{
  entry: MediaEntry;
  card: DiscoverCardData;
  hide: HideTarget;
}>;

type UseRecommendationCardsParams = {
  type: MediaType;
  limit: number;
  // The eye's Hide reads the API's unwatched recommendations: a read of its own.
  hidesWatched: boolean;
};

function toRecommendationCard(
  entry: MovieEntry | ShowEntry,
): RecommendationCard {
  return {
    entry,
    card: toDiscoverCard({ kind: 'recommendations', entry }),
    hide: { type: entry.type, id: entry.id, slug: entry.slug },
  };
}

function useRecommended(
  { type, limit, hidesWatched }: UseRecommendationCardsParams,
) {
  const params = {
    limit,
    filter: toIgnoreWatchedFilter(hidesWatched),
  };

  return type === 'show'
    ? useQuery(recommendedShowsQuery(params))
    : useQuery(recommendedMoviesQuery(params));
}

export function useRecommendationCards(
  params: UseRecommendationCardsParams,
): Observable<SectionStatus<ReadonlyArray<RecommendationCard>>> {
  const { isHidden } = useHideRecommendation();

  return combineLatest([useRecommended(params), isHidden]).pipe(
    map(([result, isHidden]) =>
      toSectionStatus({
        result,
        select: (entries: ReadonlyArray<MovieEntry | ShowEntry>) =>
          entries
            .map(toRecommendationCard)
            .filter((recommendation) => !isHidden(recommendation.hide)),
        isEmpty,
      })
    ),
  );
}
