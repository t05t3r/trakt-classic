import type { EyeStates } from '$lib/features/filters/EYE_STATES.ts';
import type { RatingFilter } from '$lib/features/media-actions/RATING_VALUES.ts';
import {
  type ListItemCard,
  toListItemCard,
} from '$lib/features/media-card/toListItemCard.ts';
import { toListItemCover } from '$lib/features/media-card/toListItemCover.ts';
import {
  type PagedReading,
  type PagedRow,
  usePagedItems,
} from '$lib/features/paging/stores/usePagedItems.ts';
import { useWholeItems } from '$lib/features/paging/stores/useWholeItems.ts';
import type { RatingsTypeFilter } from '$lib/features/ratings/RATINGS_TYPES.ts';
import {
  type UserRatingEntry,
  userRatingsQuery,
} from '$lib/requests/queries/users/userRatingsQuery.ts';
import { isEmpty } from '$lib/utils/array/isEmpty.ts';
import { HISTORY_PAGE_SIZE } from '$lib/utils/HISTORY_PAGE_SIZE.ts';
import type { Observable } from 'rxjs';

export type RatingsItemsValues = Readonly<{
  type: RatingsTypeFilter;
  rating: RatingFilter;
  hidden: EyeStates;
  page: number;
}>;

export type RatingRow = PagedRow<UserRatingEntry, ListItemCard>;

export type RatingsReading = PagedReading<UserRatingEntry, ListItemCard>;

type UseRatingsItemsParams = {
  values: RatingsItemsValues;
  states: Observable<EyeStates>;
  replacePage: (page: number) => void;
};

export function useRatingsItems(
  { values: { type, rating, hidden, page }, states, replacePage }:
    UseRatingsItemsParams,
): Observable<RatingsReading> {
  const params = { slug: 'me', type, rating };
  const read = {
    query: userRatingsQuery,
    page,
    pageSize: HISTORY_PAGE_SIZE,
    toCard: toListItemCard,
    toCover: toListItemCover,
    states,
    replacePage,
  };

  if (isEmpty(Object.keys(hidden))) {
    return usePagedItems({
      ...read,
      params: { ...params, limit: HISTORY_PAGE_SIZE },
    });
  }

  return useWholeItems({ ...read, params, hidden });
}
