import type { EpisodeStats } from '$lib/requests/models/EpisodeStats.ts';
import type { TitleAddress } from '$lib/requests/models/TitleAddress.ts';
import { episodeStatsQuery } from '$lib/requests/queries/episode/episodeStatsQuery.ts';
import { movieStatsQuery } from '$lib/requests/queries/movies/movieStatsQuery.ts';
import { showSeasonStatsQuery } from '$lib/requests/queries/shows/showSeasonStatsQuery.ts';
import { showStatsQuery } from '$lib/requests/queries/shows/showStatsQuery.ts';
import type { QueryObserverResult } from '@tanstack/query-core';
import { type Observable, switchMap } from 'rxjs';
import { ofAddressType } from './ofAddressType.ts';
import { useReadFor } from './useReadFor.ts';

// The read of the stats of the title at the address, undefined while it still holds another title's.
export function useTitleStats(
  address$: Observable<TitleAddress>,
): Observable<QueryObserverResult<EpisodeStats> | undefined> {
  const movieFor = useReadFor(
    ofAddressType(address$, 'movie'),
    movieStatsQuery,
  );
  const showFor = useReadFor(ofAddressType(address$, 'show'), showStatsQuery);
  const seasonFor = useReadFor(
    ofAddressType(address$, 'season'),
    showSeasonStatsQuery,
  );
  const episodeFor = useReadFor(
    ofAddressType(address$, 'episode'),
    episodeStatsQuery,
  );

  return address$.pipe(
    switchMap(
      (address): Observable<QueryObserverResult<EpisodeStats> | undefined> => {
        switch (address.type) {
          case 'movie':
            return movieFor(address);
          case 'show':
            return showFor(address);
          case 'season':
            return seasonFor(address);
          case 'episode':
            return episodeFor(address);
        }
      },
    ),
  );
}
