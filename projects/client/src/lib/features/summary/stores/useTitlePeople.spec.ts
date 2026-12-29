import { LOADING_STATUS } from '$lib/components/feedback/LOADING_STATUS.ts';
import type { CastGroup } from '$lib/features/summary/_internal/CastGroup.ts';
import type { MediaCrew } from '$lib/requests/models/MediaCrew.ts';
import type { TitleAddress } from '$lib/requests/models/TitleAddress.ts';
import { HERETIC_ADDRESS } from '$mocks/data/movies/HERETIC_ADDRESS.ts';
import { HERETIC_PEOPLE_URL } from '$mocks/data/movies/HERETIC_PEOPLE_URL.ts';
import { MATRIX_ADDRESS } from '$mocks/data/movies/MATRIX_ADDRESS.ts';
import { MATRIX_SUMMARY_URL } from '$mocks/data/movies/MATRIX_SUMMARY_URL.ts';
import { SILO_ADDRESS } from '$mocks/data/shows/SILO_ADDRESS.ts';
import { SILO_EPISODE_ADDRESS } from '$mocks/data/shows/SILO_EPISODE_ADDRESS.ts';
import { SILO_EPISODE_PEOPLE_URL } from '$mocks/data/shows/SILO_EPISODE_PEOPLE_URL.ts';
import { SILO_PEOPLE_URL } from '$mocks/data/shows/SILO_PEOPLE_URL.ts';
import { SILO_SEASON_ADDRESS } from '$mocks/data/shows/SILO_SEASON_ADDRESS.ts';
import { SILO_SEASON_PEOPLE_URL } from '$mocks/data/shows/SILO_SEASON_PEOPLE_URL.ts';
import { EpisodeSiloPeopleMappedMock } from '$mocks/data/summary/episodes/silo/mapped/EpisodeSiloPeopleMappedMock.ts';
import { SILO_EPISODE_CAST_GROUPS } from '$mocks/data/summary/episodes/silo/SILO_EPISODE_CAST_GROUPS.ts';
import { HERETIC_CAST_GROUPS } from '$mocks/data/summary/movies/heretic/HERETIC_CAST_GROUPS.ts';
import { MovieHereticPeopleMappedMock } from '$mocks/data/summary/movies/heretic/mapped/MovieHereticPeopleMappedMock.ts';
import { PeopleEmptyResponseMock } from '$mocks/data/summary/response/PeopleEmptyResponseMock.ts';
import { SILO_SEASON_CAST_GROUPS } from '$mocks/data/summary/seasons/silo/SILO_SEASON_CAST_GROUPS.ts';
import { ShowSiloPeopleMappedMock } from '$mocks/data/summary/shows/silo/mapped/ShowSiloPeopleMappedMock.ts';
import { ShowSiloPeopleResponseMock } from '$mocks/data/summary/shows/silo/response/ShowSiloPeopleResponseMock.ts';
import { SILO_CAST_GROUPS } from '$mocks/data/summary/shows/silo/SILO_CAST_GROUPS.ts';
import { server } from '$mocks/server.ts';
import { kindsOf } from '$test/beds/query/kindsOf.ts';
import { nextOf } from '$test/beds/query/nextOf.ts';
import { failOnce } from '$test/beds/request/failOnce.ts';
import { holdRequest } from '$test/beds/request/holdRequest.ts';
import { readsAfterParamsChange } from '$test/beds/store/readsAfterParamsChange.ts';
import { renderStore } from '$test/beds/store/renderStore.ts';
import { valueObservable } from '$test/beds/store/valueObservable.ts';
import { serveMatrix } from '$test/beds/summary/serveMatrix.ts';
import type { PeopleResponse } from '@trakt/api';
import { http, HttpResponse } from 'msw';
import { firstValueFrom, type Observable } from 'rxjs';
import { describe, expect, it } from 'vitest';
import { useTitlePeople } from './useTitlePeople.ts';

const NO_PEOPLE: MediaCrew = {
  directors: [],
  writers: [],
  creators: [],
  cast: [],
  guestStars: [],
};

// Silo's people at a movie's address: a cast and guest stars, none of them Heretic's.
const SILO_CAST_AS_MOVIE: ReadonlyArray<CastGroup> = [
  { key: 'cast', members: ShowSiloPeopleMappedMock.cast },
];

function servePeople(url: string, body: PeopleResponse) {
  server.use(http.get(url, () => HttpResponse.json(body)));
}

const renderPeople = (address: TitleAddress) =>
  renderStore(() => useTitlePeople(valueObservable(address)));

async function readGroups(address: TitleAddress) {
  const { castStatus } = await renderPeople(address);

  return (await nextOf(castStatus, 'ready')).data;
}

const countsOf = (groups: ReadonlyArray<CastGroup>) =>
  groups.map(({ members }) =>
    members
      .filter((member) => 'episodeCount' in member)
      .map(({ episodeCount }) => episodeCount)
  );

describe.each([
  {
    address: HERETIC_ADDRESS,
    url: HERETIC_PEOPLE_URL,
    people: MovieHereticPeopleMappedMock,
    groups: HERETIC_CAST_GROUPS,
  },
  {
    address: SILO_ADDRESS,
    url: SILO_PEOPLE_URL,
    people: ShowSiloPeopleMappedMock,
    groups: SILO_CAST_GROUPS,
  },
  {
    address: SILO_SEASON_ADDRESS,
    url: SILO_SEASON_PEOPLE_URL,
    people: ShowSiloPeopleMappedMock,
    groups: SILO_SEASON_CAST_GROUPS,
  },
  {
    address: SILO_EPISODE_ADDRESS,
    url: SILO_EPISODE_PEOPLE_URL,
    people: EpisodeSiloPeopleMappedMock,
    groups: SILO_EPISODE_CAST_GROUPS,
  },
])('useTitlePeople: $address.type', ({ address, url, people, groups }) => {
  it('should read its cast as ready, in its groups', async () => {
    expect(await readGroups(address)).toEqual(groups);
  });

  it('should hand on its crew as read', async () => {
    const { castStatus, crew } = await renderPeople(address);
    await nextOf(castStatus, 'ready');

    expect(await firstValueFrom(crew)).toStrictEqual(people);
  });

  it('should read nobody as empty', async () => {
    servePeople(url, PeopleEmptyResponseMock);
    const { castStatus } = await renderPeople(address);

    expect(await nextOf(castStatus, 'empty')).toEqual({ kind: 'empty' });
  });

  it('should read a failed read as error, its crew empty, then ready once a retry lands', async () => {
    failOnce(url);
    const { castStatus, crew } = await renderPeople(address);
    const kinds = kindsOf(castStatus);
    const failed = await nextOf(castStatus, 'error');
    const crewWhileFailed = await firstValueFrom(crew);

    failed.retry();
    const ready = await nextOf(castStatus, 'ready');

    expect(crewWhileFailed).toEqual(NO_PEOPLE);
    expect(ready.data).toEqual(groups);
    expect(kinds).toEqual(['loading', 'error', 'loading', 'ready']);
  });
});

describe('useTitlePeople: groups', () => {
  it("should leave a movie's guest stars out", async () => {
    servePeople(HERETIC_PEOPLE_URL, ShowSiloPeopleResponseMock);

    expect(await readGroups(HERETIC_ADDRESS)).toEqual(SILO_CAST_AS_MOVIE);
  });

  it.each([
    {
      none: 'guest stars',
      response: { ...ShowSiloPeopleResponseMock, guest_stars: [] },
      cast: ShowSiloPeopleMappedMock.cast,
      guestStars: [],
    },
    {
      none: 'regulars',
      response: { ...ShowSiloPeopleResponseMock, cast: [] },
      cast: [],
      guestStars: ShowSiloPeopleMappedMock.guestStars,
    },
  ])(
    'should read as ready with both groups when there are no $none',
    async ({ response, cast, guestStars }) => {
      servePeople(SILO_PEOPLE_URL, response);

      expect(await readGroups(SILO_ADDRESS)).toEqual([
        { key: 'regulars', members: cast },
        { key: 'guest', members: guestStars },
      ]);
    },
  );

  it.each([SILO_ADDRESS, SILO_SEASON_ADDRESS])(
    'should keep the episode counts of a $type',
    async (address) => {
      expect(countsOf(await readGroups(address))).toEqual([
        [19, 19, 19, 19, 19, 19, 19, 9, 9, 9, 9, 9, 9],
        [2, 1],
      ]);
    },
  );

  it('should take the episode counts of an episode out', async () => {
    expect(countsOf(await readGroups(SILO_EPISODE_ADDRESS))).toEqual([[], []]);
  });
});

describe('useTitlePeople: crew', () => {
  it('should be empty until read', async () => {
    holdRequest({ method: 'get', url: HERETIC_PEOPLE_URL });
    const { crew } = await renderPeople(HERETIC_ADDRESS);

    expect(await firstValueFrom(crew)).toEqual(NO_PEOPLE);
  });
});

describe.each([
  {
    change: 'a movie to another movie',
    from: HERETIC_ADDRESS,
    to: MATRIX_ADDRESS,
    people: ShowSiloPeopleMappedMock,
    groups: SILO_CAST_AS_MOVIE,
  },
  {
    change: 'a movie to a show',
    from: HERETIC_ADDRESS,
    to: SILO_ADDRESS,
    people: ShowSiloPeopleMappedMock,
    groups: SILO_CAST_GROUPS,
  },
  {
    change: 'a show to its season',
    from: SILO_ADDRESS,
    to: SILO_SEASON_ADDRESS,
    people: ShowSiloPeopleMappedMock,
    groups: SILO_SEASON_CAST_GROUPS,
  },
  {
    change: 'a season to its episode',
    from: SILO_SEASON_ADDRESS,
    to: SILO_EPISODE_ADDRESS,
    people: EpisodeSiloPeopleMappedMock,
    groups: SILO_EPISODE_CAST_GROUPS,
  },
  {
    change: 'an episode to a movie',
    from: SILO_EPISODE_ADDRESS,
    to: HERETIC_ADDRESS,
    people: MovieHereticPeopleMappedMock,
    groups: HERETIC_CAST_GROUPS,
  },
])('useTitlePeople: from $change', ({ from, to, people, groups }) => {
  type People = ReturnType<typeof useTitlePeople>;

  const readsOf = <T>(pick: (store: People) => Observable<T>) => {
    serveMatrix();
    servePeople(`${MATRIX_SUMMARY_URL}/people`, ShowSiloPeopleResponseMock);
    const loaded = ({ castStatus }: People) => nextOf(castStatus, 'ready');

    return readsAfterParamsChange<TitleAddress, People, T>({
      from,
      to,
      store: useTitlePeople,
      pick,
      loadedFrom: loaded,
      loadedTo: loaded,
    });
  };

  it("should read the cast as loading, then as the new title's", async () => {
    expect(await readsOf(({ castStatus }) => castStatus)).toEqual([
      LOADING_STATUS,
      { kind: 'ready', data: groups },
    ]);
  });

  it("should empty the crew, then hand on the new title's", async () => {
    expect(await readsOf(({ crew }) => crew)).toEqual([NO_PEOPLE, people]);
  });
});
