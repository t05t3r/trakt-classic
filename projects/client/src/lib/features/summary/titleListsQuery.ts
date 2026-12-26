import type { CreateQueryOptions } from '$lib/features/query/QueryOptions.ts';
import type { MediaListSummary } from '$lib/requests/models/MediaListSummary.ts';
import type { Paginatable } from '$lib/requests/models/Paginatable.ts';
import type { TitleAddress } from '$lib/requests/models/TitleAddress.ts';
import { episodeListsQuery } from '$lib/requests/queries/episode/episodeListsQuery.ts';
import { movieListsQuery } from '$lib/requests/queries/movies/movieListsQuery.ts';
import { showListsQuery } from '$lib/requests/queries/shows/showListsQuery.ts';
import { showSeasonListsQuery } from '$lib/requests/queries/shows/showSeasonListsQuery.ts';

type TitleListsQueryParams =
  & { address: TitleAddress }
  & Omit<NonNullable<Parameters<typeof movieListsQuery>[0]>, 'slug'>;

export function titleListsQuery(
  { address, ...read }: TitleListsQueryParams,
): CreateQueryOptions<Paginatable<MediaListSummary>, Error> {
  switch (address.type) {
    case 'movie':
      return movieListsQuery({ ...address, ...read });
    case 'show':
      return showListsQuery({ ...address, ...read });
    case 'season':
      return showSeasonListsQuery({ ...address, ...read });
    case 'episode':
      return episodeListsQuery({ ...address, ...read });
  }
}
