import { toSectionStatus } from '$lib/features/query/toSectionStatus.ts';
import { useQuery } from '$lib/features/query/useQuery.ts';
import type { MovieEntry } from '$lib/requests/models/MovieEntry.ts';
import type { TitleAddress } from '$lib/requests/models/TitleAddress.ts';
import { movieRatingQuery } from '$lib/requests/queries/movies/movieRatingQuery.ts';
import { movieListsQuery } from '$lib/requests/queries/movies/movieListsQuery.ts';
import { movieRelatedQuery } from '$lib/requests/queries/movies/movieRelatedQuery.ts';
import { movieReleasesQuery } from '$lib/requests/queries/movies/movieReleasesQuery.ts';
import { movieStatsQuery } from '$lib/requests/queries/movies/movieStatsQuery.ts';
import { movieStudiosQuery } from '$lib/requests/queries/movies/movieStudiosQuery.ts';
import { movieSummaryQuery } from '$lib/requests/queries/movies/movieSummaryQuery.ts';
import { isEmpty } from '$lib/utils/array/isEmpty.ts';
import { toEarliestReleaseDate } from '$lib/utils/media/toEarliestReleaseDate.ts';
import { combineLatest, type Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { toCollection } from './_internal/toCollection.ts';
import { toCommentsStatus } from './_internal/toCommentsStatus.ts';
import { useTitleLists } from './_internal/useTitleLists.ts';
import { useTitlePeople } from './useTitlePeople.ts';

const toRelatedCards = (
  movies: ReadonlyArray<MovieEntry>,
): ReadonlyArray<{ type: 'movie'; movie: MovieEntry }> =>
  movies.map((movie) => ({ type: 'movie', movie }));

export function useMovie(slug$: Observable<string>) {
  const address$ = slug$.pipe(
    map((slug): TitleAddress => ({ type: 'movie', slug })),
  );
  const movie = useQuery(
    slug$.pipe(map((slug) => movieSummaryQuery({ slug }))),
  );

  const studios = useQuery(
    slug$.pipe(map((slug) => movieStudiosQuery({ slug }))),
  );
  const stats = useQuery(slug$.pipe(map((slug) => movieStatsQuery({ slug }))));
  const officialLists = useQuery(
    slug$.pipe(map((slug) => movieListsQuery({ slug, type: 'official' }))),
  );
  const ratings = useQuery(
    slug$.pipe(map((slug) => movieRatingQuery({ slug }))),
  );
  const releases = useQuery(
    slug$.pipe(map((slug) => movieReleasesQuery({ slug }))),
  );
  const related = useQuery(
    slug$.pipe(map((slug) => movieRelatedQuery({ slug }))),
  );

  return {
    movie: movie.pipe(map(($movie) => $movie.data)),
    studios: studios.pipe(map(($studios) => $studios.data ?? [])),
    stats: stats.pipe(map(($stats) => $stats.data)),
    commentsStatus: stats.pipe(map(toCommentsStatus)),
    collection: officialLists.pipe(
      map(($lists) => toCollection($lists.data?.entries)),
    ),
    ratings: ratings.pipe(map(($ratings) => $ratings.data)),
    earliestReleaseDate: combineLatest([movie, releases]).pipe(
      map(([$movie, $releases]) => {
        if ($movie.data == null || $releases.isPending) return undefined;

        // A failed releases read leaves no data, so the summary's date stands.
        return toEarliestReleaseDate({
          earliestRelease: $releases.data,
          released: $movie.data.effectiveReleaseDate,
        });
      }),
    ),
    relatedStatus: related.pipe(
      map((result) =>
        toSectionStatus({ result, select: toRelatedCards, isEmpty })
      ),
    ),
    ...useTitlePeople(address$),
    ...useTitleLists(address$),
  };
}
