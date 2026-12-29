import type { SectionStatus } from '$lib/components/feedback/SectionStatus.ts';
import type { CreateQueryOptions } from '$lib/features/query/QueryOptions.ts';
import { toSectionStatus } from '$lib/features/query/toSectionStatus.ts';
import { useTaggedQuery } from '$lib/features/query/useTaggedQuery.ts';
import type { MediaCrew } from '$lib/requests/models/MediaCrew.ts';
import type { TitleAddress } from '$lib/requests/models/TitleAddress.ts';
import { episodePeopleQuery } from '$lib/requests/queries/episode/episodePeopleQuery.ts';
import { moviePeopleQuery } from '$lib/requests/queries/movies/moviePeopleQuery.ts';
import { showPeopleQuery } from '$lib/requests/queries/shows/showPeopleQuery.ts';
import { showSeasonPeopleQuery } from '$lib/requests/queries/shows/showSeasonPeopleQuery.ts';
import { isEmpty } from '$lib/utils/array/isEmpty.ts';
import { map, type Observable } from 'rxjs';
import type { PeopleGroup } from '../PeopleGroup.ts';
import { toPeopleGroups } from './_internal/toPeopleGroups.ts';

const NOBODY: MediaCrew = { cast: [], guestStars: [], crew: [] };

function titlePeopleQuery(
  address: TitleAddress,
): CreateQueryOptions<MediaCrew, Error> {
  switch (address.type) {
    case 'movie':
      return moviePeopleQuery(address);
    case 'show':
      return showPeopleQuery(address);
    case 'season':
      return showSeasonPeopleQuery(address);
    case 'episode':
      return episodePeopleQuery(address);
  }
}

const hasNobody = (groups: ReadonlyArray<PeopleGroup>) =>
  groups.every(({ members }) => isEmpty(members));

export function useTitlePeople(address$: Observable<TitleAddress>): {
  peopleStatus: Observable<SectionStatus<ReadonlyArray<PeopleGroup>>>;
  // Empty until read.
  crew: Observable<MediaCrew['crew']>;
} {
  // Tagged, so the groups follow the address the people were read for, not the one moved to since.
  const people = useTaggedQuery(address$, titlePeopleQuery);

  return {
    peopleStatus: people.pipe(
      map(({ read, result }) =>
        toSectionStatus({
          result,
          // Only a movie's answer with no body reads as null; the other reads throw on one.
          select: (answer: MediaCrew | null) =>
            toPeopleGroups(read.type, answer ?? NOBODY),
          isEmpty: hasNobody,
        })
      ),
    ),
    crew: people.pipe(map(({ result }) => result.data?.crew ?? NOBODY.crew)),
  };
}
