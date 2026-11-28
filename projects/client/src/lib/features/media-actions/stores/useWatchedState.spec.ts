import { useUser } from '$lib/features/auth/stores/useUser.ts';
import { pendingOverrides } from '$lib/features/media-actions/_internal/pendingOverrides.ts';
import { toTargetKey } from '$lib/features/media-actions/toTargetKey.ts';
import type {
  ExtendedMediaStoreProps,
  MediaStoreProps,
} from '$lib/models/MediaStoreProps.ts';
import { assertDefined } from '$lib/utils/assert/assertDefined.ts';
import { DEVS } from '$mocks/data/media-actions/DEVS.ts';
import { DEVS_FIRST_SEASON } from '$mocks/data/media-actions/DEVS_FIRST_SEASON.ts';
import { DEVS_SHOW } from '$mocks/data/media-actions/DEVS_SHOW.ts';
import { DEVS_SPECIALS_SEASON } from '$mocks/data/media-actions/DEVS_SPECIALS_SEASON.ts';
import { HERETIC } from '$mocks/data/media-actions/HERETIC.ts';
import { HERETIC_MOVIE_PROPS } from '$mocks/data/media-actions/HERETIC_MOVIE_PROPS.ts';
import { NO_MOVIES } from '$mocks/data/media-actions/NO_MOVIES.ts';
import { OTHER_UNWATCHED_MOVIE } from '$mocks/data/media-actions/OTHER_UNWATCHED_MOVIE.ts';
import { SILO } from '$mocks/data/media-actions/SILO.ts';
import { SILO_EPISODE } from '$mocks/data/media-actions/SILO_EPISODE.ts';
import { SILO_FIRST_SEASON } from '$mocks/data/media-actions/SILO_FIRST_SEASON.ts';
import { SILO_SECOND_SEASON } from '$mocks/data/media-actions/SILO_SECOND_SEASON.ts';
import { SILO_SHOW_PROPS } from '$mocks/data/media-actions/SILO_SHOW_PROPS.ts';
import { UNPLAYED_SHOW } from '$mocks/data/media-actions/UNPLAYED_SHOW.ts';
import { UNPLAYED_SILO_EPISODE } from '$mocks/data/media-actions/UNPLAYED_SILO_EPISODE.ts';
import { UNWATCHED_MOVIE } from '$mocks/data/media-actions/UNWATCHED_MOVIE.ts';
import { HISTORY_ID } from '$mocks/data/users/HISTORY_ID.ts';
import { WatchedMoviesMappedMock } from '$mocks/data/users/mapped/WatchedMoviesMappedMock.ts';
import { WatchedShowsMappedMock } from '$mocks/data/users/mapped/WatchedShowsMappedMock.ts';
import { WatchedMoviesResponseMock } from '$mocks/data/users/response/WatchedMoviesResponseMock.ts';
import { WATCHED_MOVIES_QUERIES } from '$mocks/data/users/WATCHED_MOVIES_QUERIES.ts';
import { WATCHED_MOVIES_URL } from '$mocks/data/users/WATCHED_MOVIES_URL.ts';
import { WATCHED_SHOWS_QUERIES } from '$mocks/data/users/WATCHED_SHOWS_QUERIES.ts';
import { WATCHED_SHOWS_URL } from '$mocks/data/users/WATCHED_SHOWS_URL.ts';
import { useWaitForLateRequests } from '$test/beds/query/useWaitForLateRequests.ts';
import { useWaitForQueriesIdle } from '$test/beds/query/useWaitForQueriesIdle.ts';
import { useWaitForUnobserved } from '$test/beds/query/useWaitForUnobserved.ts';
import { captureRequests } from '$test/beds/request/captureRequests.ts';
import { holdRequest } from '$test/beds/request/holdRequest.ts';
import { holdResponse } from '$test/beds/request/holdResponse.ts';
import { pagedResponse } from '$test/beds/request/pagedResponse.ts';
import { servePaged } from '$test/beds/request/servePaged.ts';
import { serveTwoPages } from '$test/beds/request/serveTwoPages.ts';
import { collectDistinctStates } from '$test/beds/store/collectDistinctStates.ts';
import { collectStates } from '$test/beds/store/collectStates.ts';
import { renderSettledHistory } from '$test/beds/store/renderSettledHistory.ts';
import { renderStore } from '$test/beds/store/renderStore.ts';
import { HttpResponse } from 'msw';
import { filter, firstValueFrom, type Observable } from 'rxjs';
import { afterEach, describe, expect, it } from 'vitest';
import { useWatched, type WatchedStoreProps } from './useWatched.ts';
import { useWatchedState } from './useWatchedState.ts';

const SEVERAL: MediaStoreProps = {
  type: 'movie',
  media: [{ id: HERETIC.id }, { id: UNWATCHED_MOVIE.media.id }],
};
const HERETIC_OVERRIDE = {
  action: 'watched',
  targetKey: toTargetKey('movie', HERETIC.id),
  requestId: 'request',
} as const;

function holdHistory() {
  holdRequest({
    method: 'get',
    url: WATCHED_MOVIES_URL,
    answer: () => pagedResponse({ body: WatchedMoviesResponseMock }),
  });
}

const UNWATCHED_OVERRIDE = {
  ...HERETIC_OVERRIDE,
  targetKey: toTargetKey('movie', UNWATCHED_MOVIE.media.id),
} as const;

const SILO_HISTORY = assertDefined(
  WatchedShowsMappedMock.find(({ id }) => id === SILO_SHOW_PROPS.media.id),
);

async function readIsWatched(props: ExtendedMediaStoreProps) {
  const { isWatched } = await renderSettledHistory(() =>
    useWatchedState(props)
  );

  return firstValueFrom(isWatched);
}

describe('store: useWatchedState', () => {
  afterEach(() => {
    pendingOverrides.clear(HERETIC_OVERRIDE);
    pendingOverrides.clear(UNWATCHED_OVERRIDE);
  });

  describe('watched snapshot', () => {
    it.each([
      { id: HERETIC.id, expected: true },
      { id: UNWATCHED_MOVIE.media.id, expected: false },
    ])(
      'should read movie $id as watched: $expected',
      async ({ id, expected }) => {
        expect(await readIsWatched({ type: 'movie', media: { id } }))
          .toBe(expected);
      },
    );

    it.each([
      { id: 1, expected: true },
      { id: 2, expected: false },
    ])(
      'should read episode $id of Silo as watched: $expected',
      async ({ id, expected }) => {
        expect(
          await readIsWatched({
            type: 'episode',
            media: { id, season: 1, number: id },
            show: { id: SILO.id, title: 'Silo' },
          }),
        ).toBe(expected);
      },
    );

    it.each([
      { count: 1, expected: true },
      { count: 10, expected: false },
    ])(
      'should read Silo with $count episodes as watched: $expected',
      async ({ count, expected }) => {
        expect(
          await readIsWatched({
            type: 'show',
            media: { id: SILO.id, episode: { count } },
          }),
        ).toBe(expected);
      },
    );

    it.each(
      [
        {
          name: 'a movie',
          props: HERETIC_MOVIE_PROPS,
          expected: 1,
        },
        {
          name: 'a show, summed over its episodes',
          props: {
            type: 'show',
            media: {
              id: 147971,
              slug: 'show',
              title: 'Show',
              episode: { count: 20 },
            },
          },
          expected: 11,
        },
        {
          name: 'an episode',
          props: {
            type: 'episode',
            media: { id: 2, title: 'Episode', season: 1, number: 2 },
            show: { id: 147971, title: 'Show' },
          },
          expected: 3,
        },
      ] satisfies Array<
        { name: string; props: WatchedStoreProps; expected: number }
      >,
    )(
      'should count the plays of $name',
      async ({ props, expected }) => {
        const { plays } = await renderStore(() => useWatchedState(props));

        expect(await firstValueFrom(plays)).toBe(expected);
      },
    );

    it.each(
      [
        {
          name: 'a movie',
          props: HERETIC_MOVIE_PROPS,
          expected: assertDefined(
            WatchedMoviesMappedMock.find(({ id }) =>
              id === HERETIC_MOVIE_PROPS.media.id
            ),
          ).watchedAt,
        },
        {
          name: 'a show',
          props: SILO_SHOW_PROPS,
          expected: SILO_HISTORY.watchedAt,
        },
        {
          name: 'an episode',
          props: SILO_EPISODE,
          expected: assertDefined(
            SILO_HISTORY.episodes.find(({ episodeId }) =>
              episodeId === SILO_EPISODE.media.id
            ),
          ).watchedAt,
        },
      ] satisfies Array<
        { name: string; props: WatchedStoreProps; expected: Date }
      >,
    )(
      'should read the last play of $name',
      async ({ props, expected }) => {
        const { lastWatchedAt } = await renderStore(() =>
          useWatchedState(props)
        );

        expect(await firstValueFrom(lastWatchedAt)).toEqual(expected);
      },
    );

    it('should read the latest play of several targets', async () => {
      servePaged({
        url: WATCHED_MOVIES_URL,
        body: {
          '1': ['2024-01-10T20:00:00.000Z'],
          '2': ['2024-03-10T20:00:00.000Z', '2024-02-10T20:00:00.000Z'],
          '3': ['2024-02-20T20:00:00.000Z'],
        },
      });
      const { lastWatchedAt } = await renderStore(() =>
        useWatchedState({
          type: 'movie',
          media: [{ id: 1 }, { id: 2 }, { id: 3 }],
        })
      );

      expect(await firstValueFrom(lastWatchedAt)).toEqual(
        new Date('2024-03-10T20:00:00.000Z'),
      );
    });

    it('should read no last play for a target never watched', async () => {
      const { lastWatchedAt } = await renderStore(() =>
        useWatchedState(UNWATCHED_MOVIE)
      );

      expect(await firstValueFrom(lastWatchedAt)).toBeUndefined();
    });
  });

  describe('watched snapshot of a season', () => {
    it.each([
      { show: DEVS.id, aired: 8, expected: true },
      { show: DEVS.id, aired: 9, expected: false },
      { show: SILO.id, aired: 10, expected: false },
      { show: SILO.id, aired: 1, expected: true },
      { show: SILO.id, aired: 0, expected: false },
    ])(
      'should read season 1 of show $show with $aired aired episodes as watched: $expected',
      async ({ show, aired, expected }) => {
        expect(
          await readIsWatched({
            type: 'season',
            media: { id: 1, number: 1, episodes: { count: 10, aired } },
            show: { id: show },
          }),
        ).toBe(expected);
      },
    );

    it('should read a season of a show with no plays as unwatched', async () => {
      expect(
        await readIsWatched({
          type: 'season',
          media: { id: 1, number: 1, episodes: { count: 10, aired: 10 } },
          show: { id: 999_999 },
        }),
      ).toBe(false);
    });
  });

  describe('cached history', () => {
    it(
      'should read the cached watched state, with no refetch, for a fresh subscriber once the history has no observer left',
      async () => {
        const {
          heretic,
          unwatched,
          history,
          waitForUnobserved,
          waitForLateRequests,
        } = await renderStore(() => ({
          heretic: useWatchedState({
            type: 'movie',
            media: { id: HERETIC.id },
          }),
          unwatched: useWatchedState(UNWATCHED_MOVIE),
          history: useUser().history,
          waitForUnobserved: useWaitForUnobserved(),
          waitForLateRequests: useWaitForLateRequests(),
        }));
        await firstValueFrom(
          history.pipe(filter(($history) => $history !== null)),
        );
        await Promise.all([
          waitForUnobserved(WATCHED_MOVIES_QUERIES),
          waitForUnobserved(WATCHED_SHOWS_QUERIES),
        ]);

        const requests = await captureRequests(async () => {
          const states = {
            heretic: collectDistinctStates(heretic.isWatched),
            unwatched: collectDistinctStates(unwatched.isWatched),
          };
          await waitForLateRequests();

          expect(states).toEqual({ heretic: [true], unwatched: [false] });
        });

        expect(requests).toEqual([]);
      },
      10_000,
    );
  });

  describe('no targets', () => {
    it('should read an empty list as not watched and not updating', async () => {
      const { isWatched, isUpdating } = await renderStore(() =>
        useWatchedState(NO_MOVIES)
      );

      expect(await firstValueFrom(isWatched)).toBe(false);
      expect(await firstValueFrom(isUpdating)).toBe(false);
    });

    it('should count no plays', async () => {
      const { plays } = await renderStore(() => useWatchedState(NO_MOVIES));

      expect(await firstValueFrom(plays)).toBe(0);
    });

    it('should read no pending value', async () => {
      const { pendingWatched } = await renderStore(() =>
        useWatchedState(NO_MOVIES)
      );

      expect(await firstValueFrom(pendingWatched)).toBeUndefined();
    });
  });

  describe('loading signal', () => {
    it('should read a Target as not known while the history loads', async () => {
      holdHistory();
      const { isWatched } = await renderStore(() =>
        useWatchedState({ type: 'movie', media: { id: HERETIC.id } })
      );

      expect(await firstValueFrom(isWatched)).toBeUndefined();
    });

    it('should read the history as not known while an add grows it past one page', async () => {
      servePaged({ url: WATCHED_MOVIES_URL, body: WatchedMoviesResponseMock });
      const { heretic, unwatched } = await renderSettledHistory(() => ({
        heretic: useWatchedState({ type: 'movie', media: { id: HERETIC.id } }),
        unwatched: useWatched(UNWATCHED_MOVIE),
      }));
      const states = collectDistinctStates(heretic.isWatchedKnown);
      const secondPage = holdResponse(() =>
        pagedResponse({ body: {}, page: 2, pageCount: 2 })
      );
      serveTwoPages({
        url: WATCHED_MOVIES_URL,
        first: WatchedMoviesResponseMock,
        second: secondPage.answer,
      });

      const adding = unwatched.add();
      await secondPage.requested;
      const whileFetching = await firstValueFrom(heretic.isWatchedKnown);
      secondPage.release();
      await adding;

      expect(whileFetching).toBe(false);
      expect(states).toEqual([true, false, true]);
    });

    it('should turn not known when an add grows it past one page and that page fails', async () => {
      servePaged({ url: WATCHED_MOVIES_URL, body: WatchedMoviesResponseMock });
      const { heretic, unwatched, waitForQueriesIdle } =
        await renderSettledHistory(() => ({
          heretic: useWatchedState({
            type: 'movie',
            media: { id: HERETIC.id },
          }),
          unwatched: useWatched(UNWATCHED_MOVIE),
          waitForQueriesIdle: useWaitForQueriesIdle(),
        }));
      expect(await firstValueFrom(heretic.isWatched)).toBe(true);
      const secondPage = holdResponse(() =>
        new HttpResponse(null, { status: 500 })
      );
      secondPage.release();
      serveTwoPages({
        url: WATCHED_MOVIES_URL,
        first: WatchedMoviesResponseMock,
        second: secondPage.answer,
      });

      await unwatched.add();
      await secondPage.requested;
      await waitForQueriesIdle(WATCHED_MOVIES_QUERIES);

      expect(await firstValueFrom(heretic.isWatchedKnown)).toBe(false);
    });
  });

  describe('several targets', () => {
    it('should read as not watched when any target reads not watched', async () => {
      expect(await readIsWatched(SEVERAL)).toBe(false);
    });

    it('should read as watched when every target reads watched', async () => {
      pendingOverrides.set({ ...HERETIC_OVERRIDE, value: true });
      pendingOverrides.set({ ...UNWATCHED_OVERRIDE, value: true });

      expect(await readIsWatched(SEVERAL)).toBe(true);
    });

    it('should read as not watched while another target is not known', async () => {
      holdHistory();
      pendingOverrides.set({ ...HERETIC_OVERRIDE, value: false });
      const { isWatched } = await renderStore(() => useWatchedState(SEVERAL));

      expect(await firstValueFrom(isWatched)).toBe(false);
    });

    it('should read as not known when no target reads not watched and one is not known', async () => {
      holdHistory();
      pendingOverrides.set({ ...HERETIC_OVERRIDE, value: true });
      const { isWatched } = await renderStore(() => useWatchedState(SEVERAL));

      expect(await firstValueFrom(isWatched)).toBeUndefined();
    });
  });

  describe('pending override', () => {
    it('should read the override before the snapshot', async () => {
      pendingOverrides.set({ ...HERETIC_OVERRIDE, value: false });

      expect(await readIsWatched({ type: 'movie', media: { id: HERETIC.id } }))
        .toBe(false);
    });

    it('should read only a write in flight as updating', async () => {
      pendingOverrides.set({ ...HERETIC_OVERRIDE, value: true });
      pendingOverrides.set({ ...UNWATCHED_OVERRIDE, value: true });
      pendingOverrides.keep(UNWATCHED_OVERRIDE);
      const { isUpdating } = await renderSettledHistory(() =>
        useWatchedState(SEVERAL)
      );
      const whileOneInFlight = await firstValueFrom(isUpdating);
      pendingOverrides.clear(HERETIC_OVERRIDE);

      expect(whileOneInFlight).toBe(true);
      expect(await firstValueFrom(isUpdating)).toBe(false);
    });
  });

  describe('has a Play', () => {
    it.each(
      [
        {
          name: 'a movie with a play',
          props: HERETIC_MOVIE_PROPS,
          expected: true,
        },
        { name: 'a movie with none', props: UNWATCHED_MOVIE, expected: false },
        {
          name: 'a show with one episode played',
          props: SILO_SHOW_PROPS,
          expected: true,
        },
        { name: 'an episode with a play', props: SILO_EPISODE, expected: true },
        {
          name: 'a season with one episode played',
          props: SILO_FIRST_SEASON,
          expected: true,
        },
        {
          name: 'a season with none, though its show has one',
          props: SILO_SECOND_SEASON,
          expected: false,
        },
      ] satisfies Array<
        { name: string; props: WatchedStoreProps; expected: boolean }
      >,
    )('should read $expected for $name', async ({ props, expected }) => {
      const { hasPlay } = await renderSettledHistory(() =>
        useWatchedState(props)
      );

      expect(await firstValueFrom(hasPlay)).toBe(expected);
    });

    it.each(
      [
        {
          name: 'an unplayed episode of a show with a play',
          props: { ...SILO_EPISODE, media: UNPLAYED_SILO_EPISODE },
          expected: [false, true],
        },
        {
          name: 'an unplayed season of a show with a play',
          props: SILO_SECOND_SEASON,
          expected: [false, true],
        },
        {
          name: 'an episode of a show with none',
          props: { ...SILO_EPISODE, show: UNPLAYED_SHOW },
          expected: [false, false],
        },
        { name: 'a movie', props: HERETIC_MOVIE_PROPS, expected: [true, true] },
      ] satisfies Array<
        { name: string; props: WatchedStoreProps; expected: boolean[] }
      >,
    )(
      "should read its own and its show's Play for $name",
      async ({ props, expected }) => {
        const { hasPlay, hasShowPlay } = await renderSettledHistory(() =>
          useWatchedState(props)
        );

        expect([
          await firstValueFrom(hasPlay),
          await firstValueFrom(hasShowPlay),
        ]).toEqual(expected);
      },
    );

    it('should read not known while the history is not known', async () => {
      holdRequest({ method: 'get', url: WATCHED_MOVIES_URL });
      const { hasPlay } = await renderStore(() =>
        useWatchedState(HERETIC_MOVIE_PROPS)
      );

      expect(await firstValueFrom(hasPlay)).toBeUndefined();
    });

    it('should read not known for a Play and for no Play while the history refetches', async () => {
      const { played, unplayed, writer } = await renderSettledHistory(() => ({
        played: useWatchedState(HERETIC_MOVIE_PROPS),
        unplayed: useWatchedState(UNWATCHED_MOVIE),
        writer: useWatched(OTHER_UNWATCHED_MOVIE),
      }));
      const playedStates = collectDistinctStates(played.hasPlay);
      const unplayedStates = collectDistinctStates(unplayed.hasPlay);
      const refetch = holdRequest({ method: 'get', url: WATCHED_MOVIES_URL });

      const added = writer.add();
      await refetch.requested;
      refetch.release();
      await added;

      expect(playedStates).toEqual([true, undefined, true]);
      expect(unplayedStates).toEqual([false, undefined, false]);
    });
  });

  describe('held Play', () => {
    it('should read not known until the history first settles', async () => {
      holdRequest({ method: 'get', url: WATCHED_MOVIES_URL });
      const { hasPlayHeld } = await renderStore(() =>
        useWatchedState(HERETIC_MOVIE_PROPS)
      );

      expect(await firstValueFrom(hasPlayHeld)).toBeUndefined();
    });

    it('should keep the last known Play and no Play while the history refetches', async () => {
      const { played, unplayed, writer } = await renderSettledHistory(() => ({
        played: useWatchedState(HERETIC_MOVIE_PROPS),
        unplayed: useWatchedState(UNWATCHED_MOVIE),
        writer: useWatched(OTHER_UNWATCHED_MOVIE),
      }));
      const playedStates = collectDistinctStates(played.hasPlayHeld);
      const unplayedStates = collectDistinctStates(unplayed.hasPlayHeld);
      const refetch = holdRequest({ method: 'get', url: WATCHED_MOVIES_URL });

      const added = writer.add();
      await refetch.requested;
      refetch.release();
      await added;

      expect(playedStates).toEqual([true]);
      expect(unplayedStates).toEqual([false]);
    });

    it('should read a partly watched show as played, though it is not watched', async () => {
      const { hasPlayHeld, isWatched } = await renderSettledHistory(() =>
        useWatchedState(SILO_SHOW_PROPS)
      );

      expect(await firstValueFrom(hasPlayHeld)).toBe(true);
      expect(await firstValueFrom(isWatched)).toBe(false);
    });
  });

  describe('watched episodes', () => {
    it.each(
      [
        { name: 'a show', props: DEVS_SHOW, episodes: 8, plays: 11 },
        { name: 'a season', props: DEVS_FIRST_SEASON, episodes: 8, plays: 10 },
        {
          name: 'a show of one play',
          props: SILO_SHOW_PROPS,
          episodes: 1,
          plays: 1,
        },
        {
          name: 'a season of one play',
          props: SILO_FIRST_SEASON,
          episodes: 1,
          plays: 1,
        },
        {
          name: 'a season with none',
          props: SILO_SECOND_SEASON,
          episodes: 0,
          plays: 0,
        },
        {
          name: 'a show with none',
          props: {
            type: 'show',
            media: {
              ...UNPLAYED_SHOW,
              slug: 'unplayed',
              episode: { count: 8 },
            },
          },
          episodes: 0,
          plays: 0,
        },
      ] satisfies Array<
        {
          name: string;
          props: WatchedStoreProps;
          episodes: number;
          plays: number;
        }
      >,
    )(
      'should count $episodes episodes and $plays plays of $name, specials among the plays only',
      async ({ props, episodes, plays }) => {
        const store = await renderSettledHistory(() => useWatchedState(props));

        expect(await firstValueFrom(store.watchedEpisodes)).toBe(episodes);
        expect(await firstValueFrom(store.plays)).toBe(plays);
      },
    );

    it('should read no episode count for the specials season, keeping its plays', async () => {
      const store = await renderSettledHistory(() =>
        useWatchedState(DEVS_SPECIALS_SEASON)
      );

      expect(await firstValueFrom(store.watchedEpisodes)).toBeUndefined();
      expect(await firstValueFrom(store.plays)).toBe(1);
    });

    it.each(
      [
        { name: 'a movie', props: HERETIC_MOVIE_PROPS },
        { name: 'an episode', props: SILO_EPISODE },
      ] satisfies Array<{ name: string; props: WatchedStoreProps }>,
    )('should read no episode count for $name', async ({ props }) => {
      const { watchedEpisodes } = await renderSettledHistory(() =>
        useWatchedState(props)
      );

      expect(await firstValueFrom(watchedEpisodes)).toBeUndefined();
    });

    it('should keep its last count while the history refetches', async () => {
      const { show, writer } = await renderSettledHistory(() => ({
        show: useWatchedState(DEVS_SHOW),
        writer: useWatched(SILO_EPISODE),
      }));
      const states = collectDistinctStates(show.watchedEpisodes);
      const refetch = holdRequest({ method: 'get', url: WATCHED_SHOWS_URL });

      const added = writer.add();
      await refetch.requested;
      refetch.release();
      await added;

      expect(states).toEqual([8]);
    });
  });

  describe("another Target's write", () => {
    it("should emit nothing on any read when another Target's write is set, kept or cleared", async () => {
      const store = await renderSettledHistory(() =>
        useWatchedState(SILO_EPISODE)
      );
      const sources: ReadonlyArray<Observable<unknown>> = [
        store.isWatched,
        store.isWatchedKnown,
        store.pendingWatched,
        store.plays,
        store.lastWatchedAt,
        store.watchedEpisodes,
        store.hasPlay,
        store.hasPlayHeld,
        store.hasShowPlay,
        store.isUpdating,
      ];
      const reads = sources.map((source) => collectStates(source));
      const play = {
        action: 'watched',
        targetKey: `play:${HISTORY_ID}`,
        requestId: 'play',
      } as const;

      pendingOverrides.set({ ...UNWATCHED_OVERRIDE, value: true });
      pendingOverrides.keep(UNWATCHED_OVERRIDE);
      pendingOverrides.set({ ...play, value: false });
      pendingOverrides.clear(play);

      expect(reads.map((states) => states.length)).toEqual(
        reads.map(() => 1),
      );
    });
  });
});
