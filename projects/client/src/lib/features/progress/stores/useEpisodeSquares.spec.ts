import { assertDefined } from '$lib/utils/assert/assertDefined.ts';
import { SILO_SEASON_TWO_EPISODES_URL } from '$mocks/data/shows/SILO_SEASON_TWO_EPISODES_URL.ts';
import { ShowSiloMappedMock } from '$mocks/data/summary/shows/silo/mapped/ShowSiloMappedMock.ts';
import { ShowSiloProgressMappedMock } from '$mocks/data/summary/shows/silo/mapped/ShowSiloProgressMappedMock.ts';
import { ShowSiloSeasonTwoEpisodesMappedMock } from '$mocks/data/summary/shows/silo/mapped/ShowSiloSeasonTwoEpisodesMappedMock.ts';
import { ShowSiloSeasonTwoEpisodesResponseMock } from '$mocks/data/summary/shows/silo/response/ShowSiloSeasonTwoEpisodesResponseMock.ts';
import { server } from '$mocks/server.ts';
import { serveSiloHidingSeasonTwo } from '$test/beds/progress/serveSiloHidingSeasonTwo.ts';
import { runQuery } from '$test/beds/query/runQuery.ts';
import { useWaitForLateRequests } from '$test/beds/query/useWaitForLateRequests.ts';
import { captureRequests } from '$test/beds/request/captureRequests.ts';
import { holdRequest } from '$test/beds/request/holdRequest.ts';
import { notFound } from '$test/beds/request/notFound.ts';
import { readSettled } from '$test/beds/store/readSettled.ts';
import { renderStore } from '$test/beds/store/renderStore.ts';
import { valueObservable } from '$test/beds/store/valueObservable.ts';
import { http, HttpResponse } from 'msw';
import { describe, expect, it } from 'vitest';
import { useEpisodeSquares } from './useEpisodeSquares.ts';

const SEASON_TWO_SEASON = assertDefined(
  ShowSiloProgressMappedMock.seasons.at(1),
);

const SEASON_TWO_PROGRESS = SEASON_TWO_SEASON.episodes;

const siloSeasonTwo = () =>
  useEpisodeSquares(
    valueObservable(ShowSiloMappedMock),
    valueObservable(SEASON_TWO_SEASON),
  );

const readSeasonTwoSettled = () => readSettled(siloSeasonTwo);

describe('store: useEpisodeSquares', () => {
  it('should send no request before a subscription', async () => {
    const requests = await captureRequests(async () => {
      const { waitForLateRequests } = await renderStore(() => {
        siloSeasonTwo();

        return { waitForLateRequests: useWaitForLateRequests() };
      });
      await waitForLateRequests();
    }, { pathIncludes: '/shows/silo' });

    expect(requests).toEqual([]);
  });

  it('should give each aired episode its watched state and its entry, in order', async () => {
    const squares = await readSeasonTwoSettled();

    expect(squares?.slice(0, 7).map(({ number, state }) => [number, state]))
      .toEqual([
        [1, 'watched'],
        [2, 'next'],
        [3, 'unwatched'],
        [4, 'unwatched'],
        [5, 'unwatched'],
        [6, 'unwatched'],
        [7, 'unwatched'],
      ]);
    expect(squares?.slice(0, 7).map(({ episode }) => episode)).toEqual(
      ShowSiloSeasonTwoEpisodesMappedMock.slice(0, 7),
    );
  });

  it('should add the episodes the season lists past its aired ones as announced', async () => {
    const squares = await readSeasonTwoSettled();

    expect(
      squares?.slice(7).map(({ number, state, episode }) => ({
        number,
        state,
        title: episode?.title,
      })),
    ).toEqual(
      ShowSiloSeasonTwoEpisodesMappedMock.slice(7).map((
        { number, title },
      ) => ({
        number,
        state: 'announced',
        title,
      })),
    );
  });

  it('should take the watched states from the season it is given, not from the read of the shown seasons', async () => {
    serveSiloHidingSeasonTwo();

    const squares = await readSeasonTwoSettled();

    expect(squares?.slice(0, 2).map(({ state }) => state)).toEqual([
      'watched',
      'unwatched',
    ]);
  });

  it('should read only the season it is given', async () => {
    const requests = await captureRequests(
      () => readSeasonTwoSettled(),
      { pathIncludes: '/shows/silo/seasons/' },
    );

    expect(requests).toEqual(['GET /shows/silo/seasons/2']);
  });

  it('should list the aired episodes with no entry while the episodes load', async () => {
    holdRequest({ method: 'get', url: SILO_SEASON_TWO_EPISODES_URL });

    const squares = await runQuery({
      factory: siloSeasonTwo,
      waitFor: (squares) => squares.length > 0,
    });

    expect(squares.map(({ number, episode }) => [number, episode])).toEqual(
      SEASON_TWO_PROGRESS.map(({ number }) => [number, undefined]),
    );
  });

  it('should list the aired episodes with no entry when the episodes fail', async () => {
    server.use(http.get(SILO_SEASON_TWO_EPISODES_URL, notFound));

    const squares = await readSeasonTwoSettled();

    expect(squares?.map(({ number, episode }) => [number, episode])).toEqual(
      SEASON_TWO_PROGRESS.map(({ number }) => [number, undefined]),
    );
  });

  it('should give no entry to an aired episode the episodes do not list', async () => {
    server.use(
      http.get(SILO_SEASON_TWO_EPISODES_URL, () =>
        HttpResponse.json(
          ShowSiloSeasonTwoEpisodesResponseMock.filter(({ number }) =>
            number === 1
          ),
        )),
    );

    const squares = await readSeasonTwoSettled();

    expect(squares?.map(({ episode }) => episode?.id)).toEqual([
      5165667,
      ...SEASON_TWO_PROGRESS.slice(1).map(() => undefined),
    ]);
  });
});
