import { useUser } from '$lib/features/auth/stores/useUser.ts';
import { DEFAULT_LIST_VALUES } from '$lib/features/lists/_internal/DEFAULT_LIST_VALUES.ts';
import { toFavoritesReadParams } from '$lib/features/lists/stores/useListItems.ts';
import { toFavoritedInput } from '$lib/features/media-card/toFavoritedInput.ts';
import { toListItemCover } from '$lib/features/media-card/toListItemCover.ts';
import { toListItemPoster } from '$lib/features/media-card/toListItemPoster.ts';
import { toFirstCover } from '$lib/features/paging/toFirstCover.ts';
import { useInfiniteQuery, useQuery } from '$lib/features/query/useQuery.ts';
import type { ImageUrl } from '$lib/requests/models/ImageUrlSchema.ts';
import type { MediaListSummary } from '$lib/requests/models/MediaListSummary.ts';
import { mediaFavoritesQuery } from '$lib/requests/queries/media/mediaFavoritesQuery.ts';
import { watchlistPreviewQuery } from '$lib/requests/queries/sync/watchlistPreviewQuery.ts';
import { sum } from '$lib/utils/number/sum.ts';
import { combineLatest, map, type Observable } from 'rxjs';

type Posters = MediaListSummary['posters'];

// Either field is undefined until its read lands.
export type BuiltInListRow = { count?: number; posters?: Posters };

export type BuiltInListRows = {
  watchlist: Observable<BuiltInListRow>;
  favorites: Observable<BuiltInListRow>;
  cover: Observable<ImageUrl | undefined>;
};

type Lists = Readonly<Record<string, ReadonlyMap<number, unknown>>>;

function countOf(lists: Lists | undefined): number | undefined {
  if (!lists) return undefined;

  return sum(Object.values(lists).map(({ size }) => size));
}

function toRow(
  counted: Observable<Lists | undefined>,
  fanned: Observable<Posters | undefined>,
): Observable<BuiltInListRow> {
  return combineLatest([counted, fanned]).pipe(
    map(([lists, posters]) => ({ count: countOf(lists), posters })),
  );
}

export function useBuiltInListRows(): BuiltInListRows {
  const { watchlist, favorites } = useUser();
  const preview = useQuery(watchlistPreviewQuery()).pipe(
    map((result) => result.data?.entries),
  );
  // The Favorites page's own page 1, so the fan shares its cache entry.
  const favoritesFirstPage = useInfiniteQuery(
    mediaFavoritesQuery({
      ...toFavoritesReadParams(DEFAULT_LIST_VALUES),
      page: DEFAULT_LIST_VALUES.page,
    }),
  ).pipe(map((result) => result.data?.pages.at(0)?.entries));

  return {
    watchlist: toRow(
      watchlist,
      preview.pipe(map((entries) => entries?.map(toListItemPoster))),
    ),
    favorites: toRow(
      favorites,
      favoritesFirstPage.pipe(
        map((entries) =>
          entries?.map((entry) => toListItemPoster(toFavoritedInput(entry)))
        ),
      ),
    ),
    cover: preview.pipe(
      map((entries) => toFirstCover(entries, toListItemCover)),
    ),
  };
}
