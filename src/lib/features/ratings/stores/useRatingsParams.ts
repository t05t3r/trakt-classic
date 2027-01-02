import { EYE_STATES, type EyeStates } from '#lib/features/filters/EYE_STATES.ts';
import { type EyeUpdate, useWatchedFilter } from '#lib/features/filters/stores/useWatchedFilter.ts';
import type { RatingFilter } from '#lib/features/media-actions/RATING_VALUES.ts';
import { toRatingsFilters } from '#lib/features/ratings/_internal/toRatingsFilters.ts';
import type { RatingsTypeFilter } from '#lib/features/ratings/RATINGS_TYPES.ts';
import { pushKeepingSearch } from '#lib/features/view-params/pushKeepingSearch.ts';
import { type PageParam, usePageParam } from '#lib/features/view-params/stores/usePageParam.ts';
import { type TermsParam, useTermsParam } from '#lib/features/view-params/stores/useTermsParam.ts';
import { UrlBuilder } from '#lib/utils/url/UrlBuilder.ts';
import { distinctUntilChanged, firstValueFrom, map, type Observable } from 'rxjs';

export type RatingsParams = PageParam & {
  type: Observable<RatingsTypeFilter>;
  rating: Observable<RatingFilter>;
  states: Observable<EyeStates>;
  // Every hidden state, since a Hide is made before the ratings are paged.
  hidden: Observable<EyeStates>;
  terms: TermsParam;
  setType(type: RatingsTypeFilter): Promise<void>;
  setRating(rating: RatingFilter): Promise<void>;
  setStates(update: EyeUpdate): Promise<void>;
};

export function useRatingsParams(filters: Observable<string>): RatingsParams {
  const { page, replacePage } = usePageParam();
  const {
    states,
    hidden,
    set: setStates,
  } = useWatchedFilter({
    repaging: EYE_STATES,
  });
  const slots = filters.pipe(map(toRatingsFilters));

  const pushSlot = (slot: { type: RatingsTypeFilter } | { rating: RatingFilter }) =>
    pushKeepingSearch(async () =>
      UrlBuilder.ratings({ ...(await firstValueFrom(slots)), ...slot }),
    );

  return {
    type: slots.pipe(
      map(({ type }) => type),
      distinctUntilChanged(),
    ),
    rating: slots.pipe(
      map(({ rating }) => rating),
      distinctUntilChanged(),
    ),
    states,
    hidden,
    terms: useTermsParam(),
    page,
    setType: (type) => pushSlot({ type }),
    setRating: (rating) => pushSlot({ rating }),
    setStates,
    replacePage,
  };
}
