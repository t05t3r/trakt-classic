import { showLastEpisodeQuery } from '$lib/requests/queries/shows/showLastEpisodeQuery.ts';
import { showProgressQuery } from '$lib/requests/queries/shows/showProgressQuery.ts';
import { showSeasonEpisodesQuery } from '$lib/requests/queries/shows/showSeasonEpisodesQuery.ts';
import { showSeasonsQuery } from '$lib/requests/queries/shows/showSeasonsQuery.ts';
import { assertDefined } from '$lib/utils/assert/assertDefined.ts';
import { SILO_LAST_EPISODE_URL } from '$mocks/data/shows/SILO_LAST_EPISODE_URL.ts';
import { SILO_PROGRESS_URL } from '$mocks/data/shows/SILO_PROGRESS_URL.ts';
import { SILO_SEASON_ONE_EPISODES_URL } from '$mocks/data/shows/SILO_SEASON_ONE_EPISODES_URL.ts';
import { SILO_SEASON_TWO_EPISODES_URL } from '$mocks/data/shows/SILO_SEASON_TWO_EPISODES_URL.ts';
import { SILO_SEASON_THREE_EPISODES_URL } from '$mocks/data/shows/SILO_SEASON_THREE_EPISODES_URL.ts';
import { SILO_SEASONS_URL } from '$mocks/data/shows/SILO_SEASONS_URL.ts';
import type { EpisodeEntry } from '$lib/requests/models/EpisodeEntry.ts';
import { ShowDevsProgressMappedMock } from '$mocks/data/summary/shows/devs/mapped/ShowDevsProgressMappedMock.ts';
import { ShowDevsSeasonEpisodesMappedMock } from '$mocks/data/summary/shows/devs/mapped/ShowDevsSeasonEpisodesMappedMock.ts';
import { ShowDevsProgressResponseMock } from '$mocks/data/summary/shows/devs/response/ShowDevsProgressResponseMock.ts';
import { ShowDevsSeasonEpisodesResponseMock } from '$mocks/data/summary/shows/devs/response/ShowDevsSeasonEpisodesResponseMock.ts';
import { DEVS_SUMMARY_URL } from '$mocks/data/shows/DEVS_SUMMARY_URL.ts';
import { ShowDevsMappedMock } from '$mocks/data/summary/shows/devs/ShowDevsMappedMock.ts';
import { ShowSiloLastEpisodeMappedMock } from '$mocks/data/summary/shows/silo/mapped/ShowSiloLastEpisodeMappedMock.ts';
import { ShowSiloMappedMock } from '$mocks/data/summary/shows/silo/mapped/ShowSiloMappedMock.ts';
import { ShowSiloProgressMappedMock } from '$mocks/data/summary/shows/silo/mapped/ShowSiloProgressMappedMock.ts';
import { ShowSiloSeasonEpisodesMappedMock } from '$mocks/data/summary/shows/silo/mapped/ShowSiloSeasonEpisodesMappedMock.ts';
import { ShowSiloProgressResponseMock } from '$mocks/data/summary/shows/silo/response/ShowSiloProgressResponseMock.ts';
import { ShowSiloSeasonsResponseMock } from '$mocks/data/summary/shows/silo/response/ShowSiloSeasonsResponseMock.ts';
import { ShowSiloSeasonsWithSpecialsResponseMock } from '$mocks/data/summary/shows/silo/response/ShowSiloSeasonsWithSpecialsResponseMock.ts';
import { ShowSiloSeasonsEmptySeasonTwoResponseMock } from '$mocks/data/summary/shows/silo/response/ShowSiloSeasonsEmptySeasonTwoResponseMock.ts';
import { server } from '$mocks/server.ts';
import { serveSiloProgress } from '$test/beds/progress/serveSiloProgress.ts';
import { waitNegativeClaim } from '$test/beds/promise/waitNegativeClaim.ts';
import { kindsOf } from '$test/beds/query/kindsOf.ts';
import { nextOf } from '$test/beds/query/nextOf.ts';
import { useWaitForLateRequests } from '$test/beds/query/useWaitForLateRequests.ts';
import { useWaitForQueriesIdle } from '$test/beds/query/useWaitForQueriesIdle.ts';
import { captureRequests } from '$test/beds/request/captureRequests.ts';
import { holdRequest } from '$test/beds/request/holdRequest.ts';
import { notFound } from '$test/beds/request/notFound.ts';
import { collectDistinctStates } from '$test/beds/store/collectDistinctStates.ts';
import { renderStore } from '$test/beds/store/renderStore.ts';
import { serveDevs } from '$test/beds/summary/serveDevs.ts';
import { valueObservable } from '$test/beds/store/valueObservable.ts';
import type { QueryKey } from '@tanstack/query-core';
import type { ShowProgressResponse } from '@trakt/api';
import { http, HttpResponse } from 'msw';
import { BehaviorSubject, map } from 'rxjs';
import { describe, expect, it } from 'vitest';
import { useRecentEpisodes } from './useRecentEpisodes.ts';

const episode = (number: number) =>
  assertDefined(
    ShowSiloSeasonEpisodesMappedMock.find((entry) => entry.number === number),
  );

const SLUG = ShowSiloMappedMock.slug;

const NOTHING_WATCHED = { ...ShowSiloProgressResponseMock, completed: 0 };

const SEASON_TWO_EPISODE = assertDefined(
  ShowSiloProgressResponseMock.next_episode,
);

const SEASON_TWO_ENTRY = assertDefined(ShowSiloProgressMappedMock.nextEpisode);

const SEASON_TWO_PREMIERE = assertDefined(
  ShowSiloProgressResponseMock.last_episode,
);

// Serves Up Next's episode as the last, alone in its season's list, under the episode number given.
function serveLastInSeasonTwo(number = SEASON_TWO_EPISODE.number) {
  const last = { ...SEASON_TWO_EPISODE, number };
  server.use(
    http.get(SILO_LAST_EPISODE_URL, () => HttpResponse.json(last)),
    http.get(SILO_SEASON_TWO_EPISODES_URL, () => HttpResponse.json([last])),
  );
}

// Of the block's reads, only a season's episode list has a path under `/seasons/`.
const SEASON_LISTS = { pathIncludes: '/seasons/' };

const DEVS_SLUG = ShowDevsMappedMock.slug;

const DEVS_LAST_EPISODE = assertDefined(
  ShowDevsSeasonEpisodesResponseMock.at(-1),
);

const devsEpisode = (number: number) =>
  assertDefined(
    ShowDevsSeasonEpisodesMappedMock.find((entry) => entry.number === number),
  );

// Devs, watched unless given another progress, with Silo's season list.
function serveWatchedDevs(
  progress: ShowProgressResponse = ShowDevsProgressResponseMock,
) {
  serveDevs(ShowSiloSeasonsResponseMock);
  server.use(
    http.get(
      `${DEVS_SUMMARY_URL}/last_episode`,
      () => HttpResponse.json(DEVS_LAST_EPISODE),
    ),
    http.get(
      `${DEVS_SUMMARY_URL}/progress/watched`,
      () => HttpResponse.json(progress),
    ),
  );
}

// Moves Devs's last episode to a second season, so its first season's list is one the block never needs.
function serveDevsLastInSeasonTwo() {
  const last = { ...DEVS_LAST_EPISODE, season: 2 };
  server.use(
    http.get(`${DEVS_SUMMARY_URL}/last_episode`, () => HttpResponse.json(last)),
    http.get(`${DEVS_SUMMARY_URL}/seasons/2`, () => HttpResponse.json([last])),
  );
}

const episodeIdsOf = (episodes: ReadonlyArray<EpisodeEntry>) =>
  episodes.map(({ id }) => id);

const EPISODE_IDS = new Map([
  [SLUG, episodeIdsOf([...ShowSiloSeasonEpisodesMappedMock, SEASON_TWO_ENTRY])],
  [DEVS_SLUG, episodeIdsOf(ShowDevsSeasonEpisodesMappedMock)],
]);

// Renders the block on a slug that starts at `first`; `visit` moves it and waits until it is ready and no read is left.
async function renderOnSlug(first = SLUG) {
  const slug$ = new BehaviorSubject(first);
  const { status, waitForLateRequests } = await renderStore(() => ({
    status: useRecentEpisodes(slug$),
    waitForLateRequests: useWaitForLateRequests(),
  }));
  const settle = async () => {
    await nextOf(status, 'ready');
    await waitForLateRequests();
  };
  const visit = (slug: string) => {
    slug$.next(slug);
    return settle();
  };
  return { slug$, status, waitForLateRequests, settle, visit };
}

// Every season episode list the block reads until it is ready and no read is left.
async function readSeasonLists() {
  const { settle } = await renderOnSlug();
  return captureRequests(settle, SEASON_LISTS);
}

function renderRecentEpisodes() {
  return renderStore(() => useRecentEpisodes(valueObservable(SLUG)));
}

type HeldRead = { url: string; query: { queryKey: QueryKey } };

const SEASONS_READ: HeldRead = {
  url: SILO_SEASONS_URL,
  query: showSeasonsQuery({ slug: SLUG }),
};

const SEASON_ONE_READ: HeldRead = {
  url: SILO_SEASON_ONE_EPISODES_URL,
  query: showSeasonEpisodesQuery({ slug: SLUG, season: 1 }),
};

const LOADING_UNTIL_LANDED = {
  whileHeld: ['loading'],
  landed: ['loading', 'ready'],
};

// The kinds read while one request is held, once every other query is idle, and once it lands.
async function kindsAroundHold({ url, query }: HeldRead) {
  const held = holdRequest({ method: 'get', url });
  const heldId = query.queryKey.at(0);
  const { status, waitForQueriesIdle } = await renderStore(() => ({
    status: useRecentEpisodes(valueObservable(SLUG)),
    waitForQueriesIdle: useWaitForQueriesIdle(),
  }));
  const kinds = kindsOf(status);

  await held.requested;
  await waitNegativeClaim();
  await waitForQueriesIdle({
    predicate: ({ queryKey }) => queryKey.at(0) !== heldId,
  });
  const whileHeld = [...kinds];
  held.release();
  await nextOf(status, 'ready');

  return { whileHeld, landed: kinds };
}

describe('store: useRecentEpisodes', () => {
  it('should read the next episode, the last episode and the one before it', async () => {
    const status = await renderRecentEpisodes();

    const ready = await nextOf(status, 'ready');

    expect(ready.data).toEqual({
      upNext: ShowSiloProgressMappedMock.nextEpisode,
      recentlyAired: [ShowSiloLastEpisodeMappedMock, episode(9)],
    });
  });

  it('should read empty, and no season list, when nothing has aired', async () => {
    server.use(
      http.get(
        SILO_LAST_EPISODE_URL,
        () => new HttpResponse(null, { status: 204 }),
      ),
    );
    const { status, waitForLateRequests } = await renderOnSlug();

    const requests = await captureRequests(async () => {
      expect(await nextOf(status, 'empty')).toEqual({ kind: 'empty' });
      await waitForLateRequests();
    }, SEASON_LISTS);

    expect(requests).toEqual([]);
  });

  it('should read the error when the last episode fails', async () => {
    server.use(http.get(SILO_LAST_EPISODE_URL, notFound));
    const status = await renderRecentEpisodes();

    const failed = await nextOf(status, 'error');

    expect(failed.retry).toBeInstanceOf(Function);
  });

  it('should leave out Up Next when the progress read fails', async () => {
    server.use(http.get(SILO_PROGRESS_URL, notFound));
    const status = await renderRecentEpisodes();

    const ready = await nextOf(status, 'ready');

    expect(ready.data).toEqual({
      upNext: null,
      recentlyAired: [ShowSiloLastEpisodeMappedMock, episode(9), episode(8)],
    });
  });

  it("should leave out the episode before the last when its season's list fails", async () => {
    server.use(http.get(SILO_SEASON_ONE_EPISODES_URL, notFound));
    const status = await renderRecentEpisodes();

    const ready = await nextOf(status, 'ready');

    expect(ready.data).toEqual({
      upNext: ShowSiloProgressMappedMock.nextEpisode,
      recentlyAired: [ShowSiloLastEpisodeMappedMock],
    });
  });

  it.each([
    {
      read: 'the last episode',
      url: SILO_LAST_EPISODE_URL,
      query: showLastEpisodeQuery({ slug: SLUG }),
    },
    {
      read: 'the progress',
      url: SILO_PROGRESS_URL,
      query: showProgressQuery({ slug: SLUG }),
    },
    { read: "the last episode's season", ...SEASON_ONE_READ },
  ])('should read loading until $read settles', async (held) => {
    expect(await kindsAroundHold(held)).toEqual(LOADING_UNTIL_LANDED);
  });

  describe('while nothing is watched', () => {
    const READS = [
      { read: 'the seasons', ...SEASONS_READ },
      { read: "the first season's list", ...SEASON_ONE_READ },
    ];

    // Hides every regular season, beside a season list that holds the specials.
    function serveSiloHidingEverySeason() {
      serveSiloProgress({
        ...NOTHING_WATCHED,
        aired: 0,
        seasons: [],
        hidden_seasons: ShowSiloSeasonsResponseMock,
      });
      server.use(
        http.get(
          SILO_SEASONS_URL,
          () => HttpResponse.json(ShowSiloSeasonsWithSpecialsResponseMock),
        ),
      );
    }

    it("should take the first season's episode 1 for Up Next", async () => {
      serveSiloProgress(NOTHING_WATCHED);
      const status = await renderRecentEpisodes();

      const ready = await nextOf(status, 'ready');

      expect(ready.data).toEqual({
        upNext: episode(1),
        recentlyAired: [ShowSiloLastEpisodeMappedMock, episode(9)],
      });
    });

    it("should read the first season's list once when the last episode aired in it", async () => {
      serveSiloProgress(NOTHING_WATCHED);

      expect(await readSeasonLists()).toEqual([
        'GET /shows/silo/seasons/1',
      ]);
    });

    it("should read the first season's list once, as the previous season's too, when the last episode aired in another", async () => {
      serveSiloProgress(NOTHING_WATCHED);
      serveLastInSeasonTwo();

      expect((await readSeasonLists()).toSorted()).toEqual([
        'GET /shows/silo/seasons/1',
        'GET /shows/silo/seasons/2',
      ]);
    });

    it('should take Up Next from the first season the progress does not hide', async () => {
      const [seasonOne, seasonTwo] = ShowSiloSeasonsResponseMock;
      serveSiloProgress({
        ...NOTHING_WATCHED,
        seasons: ShowSiloProgressResponseMock.seasons.filter(({ number }) =>
          number === 2
        ),
        hidden_seasons: [assertDefined(seasonOne)],
      });
      const status = await renderRecentEpisodes();

      const ready = await nextOf(status, 'ready');

      expect(ready.data.upNext).toMatchObject({
        season: assertDefined(seasonTwo).number,
        number: 1,
      });
    });

    it("should read no specials' list when the progress hides every regular season", async () => {
      serveSiloHidingEverySeason();

      expect(await readSeasonLists()).toEqual([
        'GET /shows/silo/seasons/1',
      ]);
    });

    it('should hold no Up next card while the progress hides every regular season', async () => {
      serveSiloHidingEverySeason();
      const status = await renderRecentEpisodes();

      const ready = await nextOf(status, 'ready');

      expect(ready.data.upNext).toBeNull();
    });

    it("should take Up Next from the first season's list when the last episode aired in another", async () => {
      serveSiloProgress(NOTHING_WATCHED);
      serveLastInSeasonTwo();
      const status = await renderRecentEpisodes();

      const ready = await nextOf(status, 'ready');

      expect(ready.data).toEqual({
        upNext: episode(1),
        recentlyAired: [SEASON_TWO_ENTRY, episode(10)],
      });
    });

    it.each(READS)('should read loading until $read settles', async (held) => {
      serveSiloProgress(NOTHING_WATCHED);
      serveLastInSeasonTwo();

      expect(await kindsAroundHold(held)).toEqual(LOADING_UNTIL_LANDED);
    });

    it.each(READS)(
      "should leave out Up Next and the previous season's episodes when $read fails",
      async ({ url }) => {
        serveSiloProgress(NOTHING_WATCHED);
        serveLastInSeasonTwo();
        server.use(http.get(url, notFound));
        const status = await renderRecentEpisodes();

        const ready = await nextOf(status, 'ready');

        expect(ready.data).toEqual({
          upNext: null,
          recentlyAired: [ShowSiloProgressMappedMock.nextEpisode],
        });
      },
    );
  });

  it("should read only the last episode's season once an episode is watched and the last is its season's third", async () => {
    serveLastInSeasonTwo(3);

    expect(await readSeasonLists()).toEqual(['GET /shows/silo/seasons/2']);
  });

  describe("when the last episode is its season's second", () => {
    const READS = [
      { read: 'the seasons', ...SEASONS_READ },
      { read: "the previous season's list", ...SEASON_ONE_READ },
    ];

    it("should fill the row from the previous season's list", async () => {
      serveLastInSeasonTwo();
      const status = await renderRecentEpisodes();

      const ready = await nextOf(status, 'ready');

      expect(ready.data).toEqual({
        upNext: SEASON_TWO_ENTRY,
        recentlyAired: [episode(10), episode(9)],
      });
    });

    it("should place the season's earlier episode before the previous season's", async () => {
      serveLastInSeasonTwo();
      server.use(
        http.get(
          SILO_SEASON_TWO_EPISODES_URL,
          () => HttpResponse.json([SEASON_TWO_PREMIERE, SEASON_TWO_EPISODE]),
        ),
      );
      const status = await renderRecentEpisodes();

      const ready = await nextOf(status, 'ready');

      expect(ready.data).toEqual({
        upNext: SEASON_TWO_ENTRY,
        recentlyAired: [
          expect.objectContaining({
            id: SEASON_TWO_PREMIERE.ids.trakt,
            season: 2,
            number: 1,
          }),
          episode(10),
        ],
      });
    });

    it("should read the previous season's list too", async () => {
      serveLastInSeasonTwo();

      expect((await readSeasonLists()).toSorted()).toEqual([
        'GET /shows/silo/seasons/1',
        'GET /shows/silo/seasons/2',
      ]);
    });

    it('should fill the row past a previous season with no episodes', async () => {
      const last = { ...SEASON_TWO_EPISODE, season: 3 };
      server.use(
        http.get(
          SILO_SEASONS_URL,
          () => HttpResponse.json(ShowSiloSeasonsEmptySeasonTwoResponseMock),
        ),
        http.get(SILO_LAST_EPISODE_URL, () => HttpResponse.json(last)),
        http.get(
          SILO_SEASON_THREE_EPISODES_URL,
          () => HttpResponse.json([last]),
        ),
      );

      expect((await readSeasonLists()).toSorted()).toEqual([
        'GET /shows/silo/seasons/1',
        'GET /shows/silo/seasons/3',
      ]);
    });

    it("should read the previous season's list while the last episode's season loads", async () => {
      serveLastInSeasonTwo();
      holdRequest({ method: 'get', url: SILO_SEASON_TWO_EPISODES_URL });
      const previous = holdRequest({
        method: 'get',
        url: SILO_SEASON_ONE_EPISODES_URL,
      });
      previous.release();
      const status = await renderRecentEpisodes();
      const kinds = kindsOf(status);

      await previous.requested;

      expect(kinds).toEqual(['loading']);
    });

    it.each(READS)('should read loading until $read settles', async (held) => {
      serveLastInSeasonTwo();

      expect(await kindsAroundHold(held)).toEqual(LOADING_UNTIL_LANDED);
    });

    it.each(READS)(
      "should leave out the previous season's episodes when $read fails",
      async ({ url }) => {
        serveLastInSeasonTwo();
        server.use(http.get(url, notFound));
        const status = await renderRecentEpisodes();

        const ready = await nextOf(status, 'ready');

        expect(ready.data).toEqual({
          upNext: SEASON_TWO_ENTRY,
          recentlyAired: [],
        });
      },
    );
  });

  it("should read no ready status with the left show's episodes while the new show's last episode loads", async () => {
    serveWatchedDevs();
    const held = holdRequest({
      method: 'get',
      url: `${DEVS_SUMMARY_URL}/last_episode`,
    });
    const heldId = showLastEpisodeQuery({ slug: DEVS_SLUG }).queryKey.at(0);
    const slug$ = new BehaviorSubject(SLUG);
    const { status, waitForQueriesIdle } = await renderStore(() => ({
      status: useRecentEpisodes(slug$),
      waitForQueriesIdle: useWaitForQueriesIdle(),
    }));
    await nextOf(status, 'ready');

    slug$.next(DEVS_SLUG);
    const statuses = collectDistinctStates(status);
    await held.requested;
    await waitForQueriesIdle({
      predicate: ({ queryKey }) => queryKey.at(0) !== heldId,
    });
    held.release();
    await nextOf(status, 'ready');

    const readies = statuses.flatMap((read) =>
      read.kind === 'ready' ? [read.data] : []
    );
    expect(readies).not.toHaveLength(0);
    readies.forEach((data) =>
      expect(data).toEqual({
        upNext: ShowDevsProgressMappedMock.nextEpisode,
        recentlyAired: [devsEpisode(8), devsEpisode(7)],
      })
    );
  });

  it('should read each ready status from the show whose slug it was read for', async () => {
    serveWatchedDevs();
    const { slug$, status, waitForLateRequests, settle, visit } =
      await renderOnSlug();
    const reads = collectDistinctStates(
      status.pipe(map((read) => ({ slug: slug$.value, read }))),
    );
    await settle();
    await visit(DEVS_SLUG);

    slug$.next(SLUG);
    await waitForLateRequests();

    const readies = reads.flatMap(({ slug, read }) =>
      read.kind === 'ready' ? [{ slug, data: read.data }] : []
    );
    expect(new Set(readies.map(({ slug }) => slug))).toEqual(
      new Set([SLUG, DEVS_SLUG]),
    );
    readies.forEach(({ slug, data: { upNext, recentlyAired } }) =>
      expect(EPISODE_IDS.get(slug)).toEqual(
        expect.arrayContaining(
          episodeIdsOf([...(upNext ? [upNext] : []), ...recentlyAired]),
        ),
      )
    );
  });

  it('should read no season list when the slug returns to a watched show it has read', async () => {
    serveWatchedDevs();
    serveDevsLastInSeasonTwo();
    serveSiloProgress(NOTHING_WATCHED);
    const { slug$, waitForLateRequests, settle, visit } = await renderOnSlug(
      DEVS_SLUG,
    );
    await settle();
    await visit(SLUG);

    const requests = await captureRequests(async () => {
      slug$.next(DEVS_SLUG);
      await waitForLateRequests();
    }, SEASON_LISTS);

    expect(requests).toEqual([]);
  });

  it.each([
    { progress: 'watched', serve: () => serveWatchedDevs() },
    {
      progress: 'with nothing watched',
      serve: () => {
        serveSiloProgress(NOTHING_WATCHED);
        serveWatchedDevs({ ...ShowDevsProgressResponseMock, completed: 0 });
      },
    },
  ])(
    'should read ready in the same call when the slug returns to a show it has read, $progress',
    async ({ serve }) => {
      serve();
      const { slug$, status, settle, visit } = await renderOnSlug();
      const kinds = kindsOf(status);
      await settle();
      await visit(DEVS_SLUG);

      slug$.next(SLUG);

      expect(kinds.at(-1)).toBe('ready');
    },
  );

  it('should read no list of the show it left once the slug changes', async () => {
    serveWatchedDevs();
    const { slug$, status, waitForLateRequests, settle, visit } =
      await renderOnSlug();
    const kinds = kindsOf(status);
    await settle();

    const requests = await captureRequests(async () => {
      await visit(DEVS_SLUG);
      slug$.next(SLUG);
      await waitForLateRequests();
    }, SEASON_LISTS);
    const back = await nextOf(status, 'ready');

    expect(requests).toEqual(['GET /shows/devs/seasons/1']);
    expect(back.data.recentlyAired).toEqual([
      ShowSiloLastEpisodeMappedMock,
      episode(9),
    ]);
    expect(kinds).toEqual([
      'loading',
      'ready',
      'loading',
      'ready',
      'loading',
      'ready',
    ]);
  });
});
