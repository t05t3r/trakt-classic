import { PLACEHOLDERS } from '$lib/features/image/placeholders.ts';
import type { EpisodeEntry } from '$lib/requests/models/EpisodeEntry.ts';
import type { MovieEntry } from '$lib/requests/models/MovieEntry.ts';
import type { TitleAddress } from '$lib/requests/models/TitleAddress.ts';
import type { TitleEntry } from '$lib/requests/models/TitleEntry.ts';
import { episodeSummaryQuery } from '$lib/requests/queries/episode/episodeSummaryQuery.ts';
import { showSeasonSummaryQuery } from '$lib/requests/queries/shows/showSeasonSummaryQuery.ts';
import { SPECIALS } from '$lib/utils/media/SPECIALS.ts';
import { OfficialListSummaryMappedMock } from '$mocks/data/lists/mapped/OfficialListSummaryMappedMock.ts';
import { HERETIC_ADDRESS } from '$mocks/data/movies/HERETIC_ADDRESS.ts';
import { HERETIC_ENTRY } from '$mocks/data/movies/HERETIC_ENTRY.ts';
import { HERETIC_OFFICIAL_LISTS_URL } from '$mocks/data/movies/HERETIC_OFFICIAL_LISTS_URL.ts';
import { HERETIC_SUMMARY_URL } from '$mocks/data/movies/HERETIC_SUMMARY_URL.ts';
import { MATRIX_ADDRESS } from '$mocks/data/movies/MATRIX_ADDRESS.ts';
import { MATRIX_SUMMARY_URL } from '$mocks/data/movies/MATRIX_SUMMARY_URL.ts';
import { DEVS_SUMMARY_URL } from '$mocks/data/shows/DEVS_SUMMARY_URL.ts';
import { SILO_ADDRESS } from '$mocks/data/shows/SILO_ADDRESS.ts';
import { SILO_ENTRY } from '$mocks/data/shows/SILO_ENTRY.ts';
import { SILO_EPISODE_ADDRESS } from '$mocks/data/shows/SILO_EPISODE_ADDRESS.ts';
import { SILO_EPISODE_ENTRY } from '$mocks/data/shows/SILO_EPISODE_ENTRY.ts';
import { SILO_EPISODE_PARAMS } from '$mocks/data/shows/SILO_EPISODE_PARAMS.ts';
import { SILO_EPISODE_SUMMARY_URL } from '$mocks/data/shows/SILO_EPISODE_SUMMARY_URL.ts';
import { SILO_SEASONS_URL } from '$mocks/data/shows/SILO_SEASONS_URL.ts';
import { SILO_SEASON_ADDRESS } from '$mocks/data/shows/SILO_SEASON_ADDRESS.ts';
import { SILO_SEASON_ENTRY } from '$mocks/data/shows/SILO_SEASON_ENTRY.ts';
import { SILO_SEASON_ONE_EPISODES_URL } from '$mocks/data/shows/SILO_SEASON_ONE_EPISODES_URL.ts';
import { SILO_SEASON_PARAMS } from '$mocks/data/shows/SILO_SEASON_PARAMS.ts';
import { SILO_SEASON_SUMMARY_URL } from '$mocks/data/shows/SILO_SEASON_SUMMARY_URL.ts';
import { SILO_SUMMARY_URL } from '$mocks/data/shows/SILO_SUMMARY_URL.ts';
import { EpisodeSiloMappedMock } from '$mocks/data/summary/episodes/silo/mapped/EpisodeSiloMappedMock.ts';
import { EpisodeSiloStatsMappedMock } from '$mocks/data/summary/episodes/silo/mapped/EpisodeSiloStatsMappedMock.ts';
import { MovieHereticMappedMock } from '$mocks/data/summary/movies/heretic/mapped/MovieHereticMappedMock.ts';
import { MovieHereticStatsMappedMock } from '$mocks/data/summary/movies/heretic/mapped/MovieHereticStatsMappedMock.ts';
import { HereticCollectionListsResponseMock } from '$mocks/data/summary/movies/heretic/response/HereticCollectionListsResponseMock.ts';
import { MovieMatrixMappedMock } from '$mocks/data/summary/movies/matrix/MovieMatrixMappedMock.ts';
import { SeasonSiloMappedMock } from '$mocks/data/summary/seasons/silo/mapped/SeasonSiloMappedMock.ts';
import { SeasonSiloStatsMappedMock } from '$mocks/data/summary/seasons/silo/mapped/SeasonSiloStatsMappedMock.ts';
import { ShowSiloMappedMock } from '$mocks/data/summary/shows/silo/mapped/ShowSiloMappedMock.ts';
import { ShowSiloProgressMappedMock } from '$mocks/data/summary/shows/silo/mapped/ShowSiloProgressMappedMock.ts';
import { ShowSiloStatsMappedMock } from '$mocks/data/summary/shows/silo/mapped/ShowSiloStatsMappedMock.ts';
import { ShowSiloSeasonEpisodesResponseMock } from '$mocks/data/summary/shows/silo/response/ShowSiloSeasonEpisodesResponseMock.ts';
import { server } from '$mocks/server.ts';
import { toRequestLabel } from '$mocks/toRequestLabel.ts';
import { nextOf } from '$test/beds/query/nextOf.ts';
import { useWaitForLateRequests } from '$test/beds/query/useWaitForLateRequests.ts';
import { useWaitForQueriesIdle } from '$test/beds/query/useWaitForQueriesIdle.ts';
import { captureRequests } from '$test/beds/request/captureRequests.ts';
import { holdRequest } from '$test/beds/request/holdRequest.ts';
import { notFound } from '$test/beds/request/notFound.ts';
import { servePaged } from '$test/beds/request/servePaged.ts';
import { collectStates } from '$test/beds/store/collectStates.ts';
import { readKnown } from '$test/beds/store/readKnown.ts';
import { renderReads } from '$test/beds/store/renderReads.ts';
import { renderStore } from '$test/beds/store/renderStore.ts';
import { valueObservable } from '$test/beds/store/valueObservable.ts';
import { serveCommentTotal } from '$test/beds/summary/serveCommentTotal.ts';
import { serveMatrix } from '$test/beds/summary/serveMatrix.ts';
import { http, HttpResponse } from 'msw';
import { BehaviorSubject, filter, firstValueFrom, type Observable } from 'rxjs';
import { describe, expect, it } from 'vitest';
import { type Title, useTitle } from './useTitle.ts';

const MATRIX_COMMENT_COUNT = 7;

const SEASON_ONE_POSTER = { src: SeasonSiloMappedMock.poster?.url.thumb };

const SHOW_POSTER = { src: ShowSiloMappedMock.poster.url.thumb };

const PLACEHOLDER_POSTER = { src: PLACEHOLDERS.poster };

const MATRIX_ENTRY: TitleEntry = {
  type: 'movie',
  entry: MovieMatrixMappedMock,
};

const byAddress = (address: TitleAddress) =>
  useTitle({ address$: valueObservable(address) });

const byEntry = (entry: TitleEntry) =>
  useTitle({ entry$: valueObservable(entry) });

async function readLast<T>(factory: () => Observable<T>) {
  const { reads, waitForLateRequests } = await renderReads(factory);
  await waitForLateRequests();

  return reads.at(-1);
}

const serveHereticCollection = () =>
  servePaged({
    url: HERETIC_OFFICIAL_LISTS_URL,
    body: HereticCollectionListsResponseMock,
  });

// Matrix with its stats, on no official list.
function serveCommentedMatrix() {
  serveMatrix();
  serveCommentTotal(MATRIX_COMMENT_COUNT, `${MATRIX_SUMMARY_URL}/stats`);
  servePaged({ url: `${MATRIX_SUMMARY_URL}/lists/official/popular`, body: [] });
}

const serveSiloEpisodeTwo = () =>
  server.use(
    http.get(
      `${SILO_SEASON_ONE_EPISODES_URL}/episodes/2`,
      () => HttpResponse.json(ShowSiloSeasonEpisodesResponseMock.at(1)),
    ),
  );

const isMovie = (movie: MovieEntry) => (title: Title | undefined) =>
  title?.type === 'movie' && title.entry.id === movie.id;

const isEpisode =
  ({ id }: Pick<EpisodeEntry, 'id'>) => (title: Title | undefined) =>
    title?.type === 'episode' && title.entry.episode.id === id;

const nextTitle = (
  title: Observable<Title | undefined>,
  isWanted: (title: Title | undefined) => boolean,
) => firstValueFrom(title.pipe(filter(isWanted)));

describe('store: useTitle', () => {
  describe('the title at an address', () => {
    it.each([
      {
        type: 'movie',
        address: HERETIC_ADDRESS,
        entry: MovieHereticMappedMock,
        collection: undefined,
      },
      { type: 'show', address: SILO_ADDRESS, entry: ShowSiloMappedMock },
      {
        type: 'season',
        address: SILO_SEASON_ADDRESS,
        entry: { season: SeasonSiloMappedMock, show: ShowSiloMappedMock },
      },
      {
        type: 'episode',
        address: SILO_EPISODE_ADDRESS,
        entry: { episode: EpisodeSiloMappedMock, show: ShowSiloMappedMock },
        seasonPoster: SEASON_ONE_POSTER,
      },
    ])('should read the $type', async (title) => {
      expect(await readLast(() => byAddress(title.address).title))
        .toEqual(title);
    });

    it.each([
      {
        address: SILO_SEASON_ADDRESS,
        own: showSeasonSummaryQuery(SILO_SEASON_PARAMS),
      },
      {
        address: SILO_EPISODE_ADDRESS,
        own: episodeSummaryQuery(SILO_EPISODE_PARAMS),
      },
    ])(
      'should know no $address.type until its show lands too',
      async ({ address, own }) => {
        const show = holdRequest({ method: 'get', url: SILO_SUMMARY_URL });
        const { title, waitForQueriesIdle } = await renderStore(() => ({
          title: byAddress(address).title,
          waitForQueriesIdle: useWaitForQueriesIdle(),
        }));
        const reads = collectStates(title);

        await waitForQueriesIdle({ queryKey: own.queryKey });
        const whileShowLoads = [...reads];
        show.release();
        await readKnown(title);

        expect(new Set(whileShowLoads)).toEqual(new Set([undefined]));
      },
    );

    it.each([
      {
        address: HERETIC_ADDRESS,
        requests: [HERETIC_SUMMARY_URL, HERETIC_OFFICIAL_LISTS_URL],
      },
      { address: SILO_ADDRESS, requests: [SILO_SUMMARY_URL] },
      {
        address: SILO_SEASON_ADDRESS,
        requests: [SILO_SEASON_SUMMARY_URL, SILO_SUMMARY_URL],
      },
      {
        address: SILO_EPISODE_ADDRESS,
        requests: [
          SILO_EPISODE_SUMMARY_URL,
          SILO_SUMMARY_URL,
          SILO_SEASONS_URL,
        ],
      },
    ])(
      "should ask for no stats and no progress with the $address.type's title",
      async ({ address, requests }) => {
        const sent = await captureRequests(
          () => readLast(() => byAddress(address).title),
          { pathIncludes: `/${address.slug}` },
        );

        expect(sent).toEqual(requests.map((url) => toRequestLabel('GET', url)));
      },
    );
  });

  describe('what lands after the entry', () => {
    it.each([
      { form: 'address', store: () => byAddress(HERETIC_ADDRESS) },
      { form: 'entry', store: () => byEntry(HERETIC_ENTRY) },
    ])(
      "should add a movie's collection once its lists land, by $form",
      async ({ store }) => {
        serveHereticCollection();
        const lists = holdRequest({
          method: 'get',
          url: HERETIC_OFFICIAL_LISTS_URL,
        });
        const { title } = await renderStore(store);
        const reads = collectStates(title);

        expect(await readKnown(title)).toMatchObject({
          entry: MovieHereticMappedMock,
          collection: undefined,
        });
        await lists.requested;
        lists.release();
        await nextTitle(
          title,
          (read) => read?.type === 'movie' && !!read.collection,
        );

        expect(reads.at(-1)).toEqual({
          ...HERETIC_ENTRY,
          address: HERETIC_ADDRESS,
          collection: OfficialListSummaryMappedMock,
        });
      },
    );

    describe.each([
      { form: 'address', store: () => byAddress(SILO_EPISODE_ADDRESS) },
      { form: 'entry', store: () => byEntry(SILO_EPISODE_ENTRY) },
    ])("an episode's season poster, by $form", ({ store }) => {
      it('should be the Placeholder while the seasons load', async () => {
        const seasons = holdRequest({ method: 'get', url: SILO_SEASONS_URL });
        const { title } = await renderStore(store);
        const reads = collectStates(title);
        await seasons.requested;

        expect(reads.at(-1)).toMatchObject({
          entry: SILO_EPISODE_ENTRY.entry,
          seasonPoster: PLACEHOLDER_POSTER,
        });
      });

      it("should be the season's once the seasons land", async () => {
        expect(await readLast(() => store().title))
          .toMatchObject({ seasonPoster: SEASON_ONE_POSTER });
      });

      it("should be the show's when the seasons fail", async () => {
        server.use(http.get(SILO_SEASONS_URL, notFound));

        expect(await readLast(() => store().title))
          .toMatchObject({ seasonPoster: SHOW_POSTER });
      });
    });
  });

  describe('a title already read', () => {
    it.each([
      {
        title: HERETIC_ENTRY,
        address: HERETIC_ADDRESS,
        slug: HERETIC_ADDRESS.slug,
        requests: [HERETIC_OFFICIAL_LISTS_URL],
      },
      {
        title: SILO_ENTRY,
        address: SILO_ADDRESS,
        slug: SILO_ADDRESS.slug,
        requests: [],
      },
      {
        title: SILO_SEASON_ENTRY,
        address: SILO_SEASON_ADDRESS,
        slug: SILO_ADDRESS.slug,
        requests: [],
      },
      {
        title: SILO_EPISODE_ENTRY,
        address: SILO_EPISODE_ADDRESS,
        slug: SILO_ADDRESS.slug,
        requests: [SILO_SEASONS_URL],
      },
    ])(
      'should give the $title.type at once, with its address and no read of it',
      async ({ title: entry, address, slug, requests }) => {
        const sent = await captureRequests(async () => {
          const { reads, waitForLateRequests } = await renderReads(() =>
            byEntry(entry).title
          );
          expect(reads.at(0)).toMatchObject({ ...entry, address });
          await waitForLateRequests();
        }, { pathIncludes: `/${slug}` });

        expect(sent).toEqual(requests.map((url) => toRequestLabel('GET', url)));
      },
    );
  });

  describe('once the title changes', () => {
    async function renderChanging(address: TitleAddress) {
      const address$ = new BehaviorSubject(address);
      const store = await renderStore(() => ({
        ...useTitle({ address$ }),
        waitForLateRequests: useWaitForLateRequests(),
      }));

      return { ...store, address$ };
    }

    async function renderChangingEntry(entry: TitleEntry) {
      const entry$ = new BehaviorSubject(entry);
      const store = await renderStore(() => ({
        ...useTitle({ entry$ }),
        waitForLateRequests: useWaitForLateRequests(),
      }));

      return { ...store, entry$ };
    }

    const known = (titles: ReadonlyArray<Title | undefined>) =>
      titles.filter((title) => title !== undefined);

    // Heretic's summary is cached on the way back, so its title is there at once.
    it('should never pair an address with the movie or the collection it left', async () => {
      serveHereticCollection();
      serveCommentedMatrix();
      const { title, address$, waitForLateRequests } = await renderChanging(
        HERETIC_ADDRESS,
      );
      const titles = collectStates(title);
      await waitForLateRequests();

      address$.next(MATRIX_ADDRESS);
      await nextTitle(title, isMovie(MovieMatrixMappedMock));
      await waitForLateRequests();
      address$.next(HERETIC_ADDRESS);
      await nextTitle(title, isMovie(MovieHereticMappedMock));
      await waitForLateRequests();

      const pairs = known(titles).map((read) =>
        read.type === 'movie' &&
        [read.address.slug, read.entry.slug, read.collection?.slug]
      );
      const heretic = MovieHereticMappedMock.slug;
      const matrix = MovieMatrixMappedMock.slug;
      const collection = OfficialListSummaryMappedMock.slug;
      expect([
        [heretic, heretic, undefined],
        [heretic, heretic, collection],
        [matrix, matrix, undefined],
      ]).toEqual(expect.arrayContaining(pairs));
      expect(pairs.at(-1)).toEqual([heretic, heretic, collection]);
    });

    it("should follow the address to another episode of the show, never with the left one's entry", async () => {
      serveSiloEpisodeTwo();
      const { title, address$ } = await renderChanging(SILO_EPISODE_ADDRESS);
      const titles = collectStates(title);
      await nextTitle(title, isEpisode(EpisodeSiloMappedMock));

      address$.next({ ...SILO_EPISODE_ADDRESS, episode: 2 });
      await nextTitle(
        title,
        (read) => read?.type === 'episode' && read.address.episode === 2,
      );

      known(titles).forEach((read) => {
        expect(read.type === 'episode' && read.entry.episode.number)
          .toBe(read.type === 'episode' && read.address.episode);
      });
      expect(titles.at(-1)).toMatchObject({ address: { episode: 2 } });
    });

    it("should build no title from the left show once a season's address names another", async () => {
      server.use(http.get(`${DEVS_SUMMARY_URL}*`, notFound));
      const { title, address$, waitForLateRequests } = await renderChanging(
        SILO_SEASON_ADDRESS,
      );
      const titles = collectStates(title);
      await readKnown(title);

      address$.next({ ...SILO_SEASON_ADDRESS, slug: 'devs' });
      await waitForLateRequests();

      expect(new Set(known(titles).map(({ address }) => address.slug)))
        .toEqual(new Set(['silo']));
      expect(titles.at(-1)).toBeUndefined();
    });

    it("should read a movie's title, then an episode's, by address", async () => {
      const { title, address$, waitForLateRequests } = await renderChanging(
        HERETIC_ADDRESS,
      );
      const titles = collectStates(title);
      await waitForLateRequests();

      address$.next(SILO_EPISODE_ADDRESS);
      await nextTitle(title, isEpisode(EpisodeSiloMappedMock));
      await waitForLateRequests();

      known(titles).forEach((read) =>
        expect(read.address.type).toBe(read.type)
      );
      expect(titles.at(-1)).toEqual({
        ...SILO_EPISODE_ENTRY,
        address: SILO_EPISODE_ADDRESS,
        seasonPoster: SEASON_ONE_POSTER,
      });
    });

    it("should give a movie's entry, then an episode's, each with its own address", async () => {
      serveHereticCollection();
      const { title, entry$, waitForLateRequests } = await renderChangingEntry(
        HERETIC_ENTRY,
      );
      const titles = collectStates(title);
      await waitForLateRequests();

      const sent = await captureRequests(async () => {
        entry$.next(SILO_EPISODE_ENTRY);
        await waitForLateRequests();
      }, { pathIncludes: '/lists' });

      expect(sent).toEqual([]);
      expect(known(titles).map(({ type, address }) => [type, address.type]))
        .toEqual(known(titles).map(({ type }) => [type, type]));
      expect(titles.at(0)).toMatchObject(HERETIC_ENTRY);
      expect(titles.at(-1)).toEqual({
        ...SILO_EPISODE_ENTRY,
        address: SILO_EPISODE_ADDRESS,
        seasonPoster: SEASON_ONE_POSTER,
      });
    });

    it("should give the next movie's entry without the left one's collection", async () => {
      serveHereticCollection();
      serveCommentedMatrix();
      const { title, entry$, waitForLateRequests } = await renderChangingEntry(
        HERETIC_ENTRY,
      );
      const titles = collectStates(title);
      await waitForLateRequests();
      const atHeretic = titles.length;

      entry$.next(MATRIX_ENTRY);
      await waitForLateRequests();

      expect(titles.at(atHeretic - 1)).toMatchObject({
        collection: OfficialListSummaryMappedMock,
      });
      expect(titles.slice(atHeretic)).not.toHaveLength(0);
      titles.slice(atHeretic).forEach((read) =>
        expect(read).toEqual({
          ...MATRIX_ENTRY,
          address: MATRIX_ADDRESS,
          collection: undefined,
        })
      );
    });

    it("should read no show at a movie's slug once the type changes", async () => {
      const { title, address$, waitForLateRequests } = await renderChanging(
        SILO_EPISODE_ADDRESS,
      );
      collectStates(title);
      await waitForLateRequests();

      const sent = await captureRequests(async () => {
        address$.next(HERETIC_ADDRESS);
        await waitForLateRequests();
      }, { pathIncludes: '/shows/' });

      expect(sent).toEqual([]);
    });

    it.each([
      {
        next: MATRIX_ENTRY,
        statsUrl: `${MATRIX_SUMMARY_URL}/stats`,
        count: MATRIX_COMMENT_COUNT,
      },
      {
        next: SILO_EPISODE_ENTRY,
        statsUrl: `${SILO_EPISODE_SUMMARY_URL}/stats`,
        count: EpisodeSiloStatsMappedMock.comments,
      },
    ])(
      'should count no comments of the movie left for a $next.type, nor of that one on the way back',
      async ({ next, statsUrl, count }) => {
        const atHeretic = {
          kind: 'ready',
          data: MovieHereticStatsMappedMock.comments,
        };
        serveCommentedMatrix();
        const { commentsStatus, entry$, waitForLateRequests } =
          await renderChangingEntry(HERETIC_ENTRY);
        const comments = collectStates(commentsStatus);
        await waitForLateRequests();
        expect(comments.at(-1)).toEqual(atHeretic);
        const seen = comments.length;
        const stats = holdRequest({ method: 'get', url: statsUrl });

        entry$.next(next);
        await stats.requested;
        const whileLoading = comments.slice(seen);
        stats.release();
        await waitForLateRequests();
        const atNext = comments.length;
        expect(comments.at(-1)).toEqual({ kind: 'ready', data: count });
        entry$.next(HERETIC_ENTRY);
        await waitForLateRequests();

        expect(new Set(whileLoading.map(({ kind }) => kind)))
          .toEqual(new Set(['loading']));
        expect(comments.slice(atNext))
          .not.toContainEqual({ kind: 'ready', data: count });
        expect(comments.at(-1)).toEqual(atHeretic);
      },
    );

    it('should show no progress of the left show, nor any for a movie', async () => {
      const { progressStatus, address$, waitForLateRequests } =
        await renderChanging(SILO_ADDRESS);
      const progress = collectStates(progressStatus);
      await waitForLateRequests();
      const atSilo = progress.length;
      const held = holdRequest({
        method: 'get',
        url: `${DEVS_SUMMARY_URL}/progress/watched`,
      });

      address$.next({ type: 'show', slug: 'devs' });
      await held.requested;
      const whileLoading = progress.slice(atSilo);
      held.release();
      await waitForLateRequests();
      const atMovie = progress.length;
      address$.next(HERETIC_ADDRESS);
      await waitForLateRequests();

      expect(progress.slice(0, atSilo).at(-1))
        .toEqual({ kind: 'ready', data: ShowSiloProgressMappedMock });
      expect(new Set(whileLoading.map((status) => status?.kind)))
        .toEqual(new Set(['loading']));
      expect(progress.slice(atMovie)).toEqual([undefined]);
    });
  });

  describe('the comments', () => {
    it.each([
      { address: HERETIC_ADDRESS, stats: MovieHereticStatsMappedMock },
      { address: SILO_ADDRESS, stats: ShowSiloStatsMappedMock },
      { address: SILO_SEASON_ADDRESS, stats: SeasonSiloStatsMappedMock },
      { address: SILO_EPISODE_ADDRESS, stats: EpisodeSiloStatsMappedMock },
    ])(
      "should count the $address.type's from its stats",
      async ({ address, stats }) => {
        const { commentsStatus } = await renderStore(() => byAddress(address));

        expect(await nextOf(commentsStatus, 'ready'))
          .toEqual({ kind: 'ready', data: stats.comments });
      },
    );

    it('should read as empty for a title with none', async () => {
      serveCommentTotal(0);
      const { commentsStatus } = await renderStore(() =>
        byAddress(HERETIC_ADDRESS)
      );

      expect(await nextOf(commentsStatus, 'empty')).toEqual({ kind: 'empty' });
    });
  });

  describe('the progress', () => {
    it.each([
      {
        type: 'show',
        store: () => byAddress(SILO_ADDRESS),
        data: ShowSiloProgressMappedMock,
      },
      {
        type: 'season',
        store: () => byEntry(SILO_SEASON_ENTRY),
        data: ShowSiloProgressMappedMock.seasons.at(0),
      },
    ])("should be the $type's own", async ({ store, data }) => {
      expect(await readLast(() => store().progressStatus))
        .toEqual({ kind: 'ready', data });
    });

    it.each([
      { title: 'a movie', address: HERETIC_ADDRESS },
      { title: 'an episode', address: SILO_EPISODE_ADDRESS },
      {
        title: 'the specials',
        address: { ...SILO_SEASON_ADDRESS, season: SPECIALS },
      },
    ])('should be none for $title', async ({ address }) => {
      const { reads, waitForLateRequests } = await renderReads(() =>
        byAddress(address).progressStatus
      );
      await waitForLateRequests();

      expect(reads).toEqual([undefined]);
    });
  });
});
