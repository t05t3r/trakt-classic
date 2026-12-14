import type { SectionStatus } from '$lib/components/feedback/SectionStatus.ts';
import {
  type DiscoverCardData,
  toDiscoverCard,
} from '$lib/features/discover/toDiscoverCard.ts';
import { toSectionStatus } from '$lib/features/query/toSectionStatus.ts';
import { useQuery } from '$lib/features/query/useQuery.ts';
import {
  type BoxOfficeMovie,
  movieBoxOfficeQuery,
} from '$lib/requests/queries/movies/movieBoxOfficeQuery.ts';
import { isEmpty } from '$lib/utils/array/isEmpty.ts';
import { map, type Observable } from 'rxjs';

export function useBoxOfficeCards(): Observable<
  SectionStatus<ReadonlyArray<{ card: DiscoverCardData }>>
> {
  return useQuery(movieBoxOfficeQuery()).pipe(
    map((result) =>
      toSectionStatus({
        result,
        select: (entries: ReadonlyArray<BoxOfficeMovie>) =>
          entries.map((entry) => ({
            card: toDiscoverCard({ kind: 'boxoffice', entry }),
          })),
        isEmpty,
      })
    ),
  );
}
