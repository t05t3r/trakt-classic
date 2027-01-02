import type { EyeStates } from '#lib/features/filters/EYE_STATES.ts';
import type { RatingFilter } from '#lib/features/media-actions/RATING_VALUES.ts';
import { matchesItemTerm } from '#lib/features/media-card/matchesItemTerm.ts';
import {
  type ListItemCard,
  toListItemCard,
} from '#lib/features/media-card/toListItemCard.ts';
import { toListItemCover } from '#lib/features/media-card/toListItemCover.ts';
import { useFilteredItems } from '#lib/features/paging/stores/useFilteredItems.ts';
import type {
  PagedReading,
  PagedRow,
} from '#lib/features/paging/stores/usePagedItems.ts';
import type { RatingsTypeFilter } from '#lib/features/ratings/RATINGS_TYPES.ts';
import {
  type UserRatingEntry,
  userRatingsQuery,
} from '#lib/requests/queries/users/userRatingsQuery.ts';
import { HISTORY_PAGE_SIZE } from '#lib/utils/HISTORY_PAGE_SIZE.ts';
import type { Observable } from 'rxjs';

export type RatingsItemsValues = Readonly<{
  type: RatingsTypeFilter;
  rating: RatingFilter;
  hidden: EyeStates;
  term: string;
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
  { values: { type, rating, hidden, term, page }, states, replacePage }:
    UseRatingsItemsParams,
): Observable<RatingsReading> {
  return useFilteredItems({
    query: userRatingsQuery,
    params: { slug: 'me', type, rating, limit: HISTORY_PAGE_SIZE },
    page,
    pageSize: HISTORY_PAGE_SIZE,
    toCard: toListItemCard,
    toCover: toListItemCover,
    matches: matchesItemTerm,
    term,
    states,
    hidden,
    replacePage,
  }).reading;
}
