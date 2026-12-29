import { LOADING_STATUS } from '$lib/components/feedback/LOADING_STATUS.ts';
import type { PeopleGroup } from '$lib/features/summary/PeopleGroup.ts';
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
import { SILO_EPISODE_PEOPLE_GROUPS } from '$mocks/data/summary/episodes/silo/SILO_EPISODE_PEOPLE_GROUPS.ts';
import { HERETIC_PEOPLE_GROUPS } from '$mocks/data/summary/movies/heretic/HERETIC_PEOPLE_GROUPS.ts';
import { MovieHereticPeopleMappedMock } from '$mocks/data/summary/movies/heretic/mapped/MovieHereticPeopleMappedMock.ts';
import { castGroup } from '$mocks/data/people/castGroup.ts';
import { PeopleEmptyResponseMock } from '$mocks/data/summary/response/PeopleEmptyResponseMock.ts';
import { SILO_SEASON_PEOPLE_GROUPS } from '$mocks/data/summary/seasons/silo/SILO_SEASON_PEOPLE_GROUPS.ts';
import { ShowSiloPeopleMappedMock } from '$mocks/data/summary/shows/silo/mapped/ShowSiloPeopleMappedMock.ts';
import { ShowSiloPeopleResponseMock } from '$mocks/data/summary/shows/silo/response/ShowSiloPeopleResponseMock.ts';
import { SILO_CREW_GROUPS } from '$mocks/data/summary/shows/silo/SILO_CREW_GROUPS.ts';
import { SILO_PEOPLE_GROUPS } from '$mocks/data/summary/shows/silo/SILO_PEOPLE_GROUPS.ts';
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

// Silo's people at a movie's address: none of them Heretic's, and the guest stars left out.
const SILO_PEOPLE_AS_MOVIE: ReadonlyArray<PeopleGroup> = [
  castGroup({
    value: 'cast',
    label: 'Cast',
    members: ShowSiloPeopleMappedMock.cast,
  }),
  ...SILO_CREW_GROUPS,
];

function servePeople(url: string, body: PeopleResponse) {
  server.use(http.get(url, () => HttpResponse.json(body)));
}

const renderPeople = (address: TitleAddress) =>
  renderStore(() => useTitlePeople(valueObservable(address)));

async function readGroups(address: TitleAddress) {
  const { peopleStatus } = await renderPeople(address);

  return (await nextOf(peopleStatus, 'ready')).data;
}

const countsOf = (
  groups: ReadonlyArray<PeopleGroup>,
  kind: PeopleGroup['kind'],
) =>
  groups
    .filter((group) => group.kind === kind)
    .map(({ members }) =>
      members
        .filter((member) => 'episodeCount' in member)
        .map(({ episodeCount }) => episodeCount)
    );

describe.each([
  {
    address: HERETIC_ADDRESS,
    url: HERETIC_PEOPLE_URL,
    people: MovieHereticPeopleMappedMock,
    groups: HERETIC_PEOPLE_GROUPS,
  },
  {
    address: SILO_ADDRESS,
    url: SILO_PEOPLE_URL,
    people: ShowSiloPeopleMappedMock,
    groups: SILO_PEOPLE_GROUPS,
  },
  {
    address: SILO_SEASON_ADDRESS,
    url: SILO_SEASON_PEOPLE_URL,
    people: ShowSiloPeopleMappedMock,
    groups: SILO_SEASON_PEOPLE_GROUPS,
  },
  {
    address: SILO_EPISODE_ADDRESS,
    url: SILO_EPISODE_PEOPLE_URL,
    people: EpisodeSiloPeopleMappedMock,
    groups: SILO_EPISODE_PEOPLE_GROUPS,
  },
])('useTitlePeople: $address.type', ({ address, url, people, groups }) => {
  it('should read its people as ready, the cast groups before the crew Departments', async () => {
    expect(await readGroups(address)).toEqual(groups);
  });

  it('should hand on its crew as read', async () => {
    const { peopleStatus, crew } = await renderPeople(address);
    await nextOf(peopleStatus, 'ready');

    expect(await firstValueFrom(crew)).toStrictEqual(people.crew);
  });

  it('should read nobody as empty', async () => {
    servePeople(url, PeopleEmptyResponseMock);
    const { peopleStatus } = await renderPeople(address);

    expect(await nextOf(peopleStatus, 'empty')).toEqual({ kind: 'empty' });
  });

  it('should read a crew with no cast as ready', async () => {
    servePeople(url, {
      ...ShowSiloPeopleResponseMock,
      cast: [],
      guest_stars: [],
    });
    const castGroups = groups
      .filter(({ kind }) => kind === 'cast')
      .map((group) => ({ ...group, members: [] }));

    expect(await readGroups(address)).toEqual([
      ...castGroups,
      ...SILO_CREW_GROUPS,
    ]);
  });

  it('should read a failed read as error, its crew empty, then ready once a retry lands', async () => {
    failOnce(url);
    const { peopleStatus, crew } = await renderPeople(address);
    const kinds = kindsOf(peopleStatus);
    const failed = await nextOf(peopleStatus, 'error');
    const crewWhileFailed = await firstValueFrom(crew);

    failed.retry();
    const ready = await nextOf(peopleStatus, 'ready');

    expect(crewWhileFailed).toEqual([]);
    expect(ready.data).toEqual(groups);
    expect(kinds).toEqual(['loading', 'error', 'loading', 'ready']);
  });
});

describe('useTitlePeople: groups', () => {
  it("should leave a movie's guest stars out", async () => {
    servePeople(HERETIC_PEOPLE_URL, ShowSiloPeopleResponseMock);

    expect(await readGroups(HERETIC_ADDRESS)).toEqual(SILO_PEOPLE_AS_MOVIE);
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
        castGroup({
          value: 'series-regulars',
          label: 'Series Regulars',
          members: cast,
        }),
        castGroup({
          value: 'guest-stars',
          label: 'Guest Stars',
          members: guestStars,
        }),
        ...SILO_CREW_GROUPS,
      ]);
    },
  );

  it.each([SILO_ADDRESS, SILO_SEASON_ADDRESS])(
    'should keep the episode counts of a $type',
    async (address) => {
      expect(countsOf(await readGroups(address), 'cast')).toEqual([
        [19, 19, 19, 19, 19, 19, 19, 9, 9, 9, 9, 9, 9],
        [2, 1],
      ]);
    },
  );

  it('should take the episode counts of an episode out', async () => {
    expect(countsOf(await readGroups(SILO_EPISODE_ADDRESS), 'cast')).toEqual([
      [],
      [],
    ]);
  });

  it("should take a crew member's episode count out", async () => {
    const counts = countsOf(await readGroups(SILO_ADDRESS), 'crew');

    expect(counts).toHaveLength(11);
    expect(counts.flat()).toEqual([]);
  });

  it("should read an empty answer to a movie's people as empty", async () => {
    server.use(
      http.get(
        HERETIC_PEOPLE_URL,
        () => new HttpResponse(null, { status: 204 }),
      ),
    );
    const { peopleStatus, crew } = await renderPeople(HERETIC_ADDRESS);

    expect(await nextOf(peopleStatus, 'empty')).toEqual({ kind: 'empty' });
    expect(await firstValueFrom(crew)).toEqual([]);
  });
});

describe('useTitlePeople: crew', () => {
  it('should be empty until read', async () => {
    holdRequest({ method: 'get', url: HERETIC_PEOPLE_URL });
    const { crew } = await renderPeople(HERETIC_ADDRESS);

    expect(await firstValueFrom(crew)).toEqual([]);
  });
});

describe.each([
  {
    change: 'a movie to another movie',
    from: HERETIC_ADDRESS,
    to: MATRIX_ADDRESS,
    people: ShowSiloPeopleMappedMock,
    groups: SILO_PEOPLE_AS_MOVIE,
  },
  {
    change: 'a movie to a show',
    from: HERETIC_ADDRESS,
    to: SILO_ADDRESS,
    people: ShowSiloPeopleMappedMock,
    groups: SILO_PEOPLE_GROUPS,
  },
  {
    change: 'a show to its season',
    from: SILO_ADDRESS,
    to: SILO_SEASON_ADDRESS,
    people: ShowSiloPeopleMappedMock,
    groups: SILO_SEASON_PEOPLE_GROUPS,
  },
  {
    change: 'a season to its episode',
    from: SILO_SEASON_ADDRESS,
    to: SILO_EPISODE_ADDRESS,
    people: EpisodeSiloPeopleMappedMock,
    groups: SILO_EPISODE_PEOPLE_GROUPS,
  },
  {
    change: 'an episode to a movie',
    from: SILO_EPISODE_ADDRESS,
    to: HERETIC_ADDRESS,
    people: MovieHereticPeopleMappedMock,
    groups: HERETIC_PEOPLE_GROUPS,
  },
])('useTitlePeople: from $change', ({ from, to, people, groups }) => {
  type People = ReturnType<typeof useTitlePeople>;

  const readsOf = <T>(pick: (store: People) => Observable<T>) => {
    serveMatrix();
    servePeople(`${MATRIX_SUMMARY_URL}/people`, ShowSiloPeopleResponseMock);
    const loaded = ({ peopleStatus }: People) => nextOf(peopleStatus, 'ready');

    return readsAfterParamsChange<TitleAddress, People, T>({
      from,
      to,
      store: useTitlePeople,
      pick,
      loadedFrom: loaded,
      loadedTo: loaded,
    });
  };

  it("should read the people as loading, then as the new title's", async () => {
    expect(await readsOf(({ peopleStatus }) => peopleStatus)).toEqual([
      LOADING_STATUS,
      { kind: 'ready', data: groups },
    ]);
  });

  it("should empty the crew, then hand on the new title's", async () => {
    expect(await readsOf(({ crew }) => crew)).toEqual([[], people.crew]);
  });
});
