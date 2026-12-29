import type { SectionStatus } from '$lib/components/feedback/SectionStatus.ts';
import type { CreateQueryOptions } from '$lib/features/query/QueryOptions.ts';
import { toSectionStatus } from '$lib/features/query/toSectionStatus.ts';
import { useTaggedQuery } from '$lib/features/query/useTaggedQuery.ts';
import type { CastMember, MediaCrew } from '$lib/requests/models/MediaCrew.ts';
import type { TitleAddress } from '$lib/requests/models/TitleAddress.ts';
import { episodePeopleQuery } from '$lib/requests/queries/episode/episodePeopleQuery.ts';
import { moviePeopleQuery } from '$lib/requests/queries/movies/moviePeopleQuery.ts';
import { showPeopleQuery } from '$lib/requests/queries/shows/showPeopleQuery.ts';
import { showSeasonPeopleQuery } from '$lib/requests/queries/shows/showSeasonPeopleQuery.ts';
import { isEmpty } from '$lib/utils/array/isEmpty.ts';
import { map, type Observable } from 'rxjs';
import type { CastGroup, CastGroupKey } from '../_internal/CastGroup.ts';

const EMPTY_CREW: Readonly<MediaCrew> = {
  directors: [],
  writers: [],
  creators: [],
  cast: [],
  guestStars: [],
};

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

type RegularsKey = Extract<CastGroupKey, 'regulars' | 'seasonRegulars'>;

const toRegularsGroups = (
  regularsKey: RegularsKey,
  { cast, guestStars }: Pick<MediaCrew, 'cast' | 'guestStars'>,
): ReadonlyArray<CastGroup> => [
  { key: regularsKey, members: cast },
  { key: 'guest', members: guestStars },
];

// Classic leaves an episode's cast cells without an episode count.
const withoutEpisodeCount = (
  { episodeCount: _, ...member }: CastMember,
): CastMember => member;

function toCastGroups(
  type: TitleAddress['type'],
  { cast, guestStars }: MediaCrew,
): ReadonlyArray<CastGroup> {
  switch (type) {
    case 'movie':
      return [{ key: 'cast', members: cast }];
    case 'show':
      return toRegularsGroups('regulars', { cast, guestStars });
    case 'season':
      return toRegularsGroups('seasonRegulars', { cast, guestStars });
    case 'episode':
      return toRegularsGroups('seasonRegulars', {
        cast: cast.map(withoutEpisodeCount),
        guestStars: guestStars.map(withoutEpisodeCount),
      });
  }
}

const hasNobody = (groups: ReadonlyArray<CastGroup>) =>
  groups.every(({ members }) => isEmpty(members));

export function useTitlePeople(address$: Observable<TitleAddress>): {
  castStatus: Observable<SectionStatus<ReadonlyArray<CastGroup>>>;
  // Empty until read.
  crew: Observable<MediaCrew>;
} {
  // Tagged, so the groups follow the address the people were read for, not the one moved to since.
  const people = useTaggedQuery(address$, titlePeopleQuery);

  return {
    castStatus: people.pipe(
      map(({ read, result }) =>
        toSectionStatus({
          result,
          select: (crew) => toCastGroups(read.type, crew),
          isEmpty: hasNobody,
        })
      ),
    ),
    crew: people.pipe(map(({ result }) => result.data ?? EMPTY_CREW)),
  };
}
