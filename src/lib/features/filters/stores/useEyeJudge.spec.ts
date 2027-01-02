import { useUser } from '$lib/features/auth/stores/useUser.ts';
import { toCalendarLine } from '$lib/features/calendar/toCalendarLine.ts';
import {
  EYE_STATES,
  type EyeState,
  type EyeStates,
} from '$lib/features/filters/EYE_STATES.ts';
import { useDrop } from '$lib/features/media-actions/stores/useDrop.ts';
import { MAX_DATE } from '$lib/utils/MAX_DATE.ts';
import type { ProgressCount } from '$lib/utils/media/isProgressComplete.ts';
import { DEVS } from '$mocks/data/media-actions/DEVS.ts';
import { DEVS_ACTIONS_TARGET } from '$mocks/data/media-actions/DEVS_ACTIONS_TARGET.ts';
import { DEVS_DROP_SHOW } from '$mocks/data/media-actions/DEVS_DROP_SHOW.ts';
import { DEVS_SEASON_ACTIONS_TARGET } from '$mocks/data/media-actions/DEVS_SEASON_ACTIONS_TARGET.ts';
import { HERETIC } from '$mocks/data/media-actions/HERETIC.ts';
import { HERETIC_ACTIONS_TARGET } from '$mocks/data/media-actions/HERETIC_ACTIONS_TARGET.ts';
import { MATRIX_ACTIONS_TARGET } from '$mocks/data/media-actions/MATRIX_ACTIONS_TARGET.ts';
import { SILO_ACTIONS_TARGET } from '$mocks/data/media-actions/SILO_ACTIONS_TARGET.ts';
import { SILO_DROP_SHOW } from '$mocks/data/media-actions/SILO_DROP_SHOW.ts';
import { SILO_EPISODE_ACTIONS_TARGET } from '$mocks/data/media-actions/SILO_EPISODE_ACTIONS_TARGET.ts';
import { SILO_SEASON_ACTIONS_TARGET } from '$mocks/data/media-actions/SILO_SEASON_ACTIONS_TARGET.ts';
import { UNAIRED } from '$mocks/data/media-actions/UNAIRED.ts';
import { UNPLAYED_SILO_SEASON } from '$mocks/data/media-actions/UNPLAYED_SILO_SEASON.ts';
import { DEVS_ID_MOVIE_CARD } from '$mocks/data/media-card/DEVS_ID_MOVIE_CARD.ts';
import { WATCHLIST_URL } from '$mocks/data/sync/WATCHLIST_URL.ts';
import { DROP_URL } from '$mocks/data/users/DROP_URL.ts';
import { DROPPED_URL } from '$mocks/data/users/DROPPED_URL.ts';
import { RATED_SEASONS_URL } from '$mocks/data/users/RATED_SEASONS_URL.ts';
import { RESTORE_URL } from '$mocks/data/users/RESTORE_URL.ts';
import { WATCHED_MOVIES_URL } from '$mocks/data/users/WATCHED_MOVIES_URL.ts';
import { server } from '$mocks/server.ts';
import { episodeAt } from '$test/beds/calendar/episodeAt.ts';
import { movieOn } from '$test/beds/calendar/movieOn.ts';
import { answerDialog } from '$test/beds/dialogs/answerDialog.ts';
import { kindsOf } from '$test/beds/query/kindsOf.ts';
import { nextOf } from '$test/beds/query/nextOf.ts';
import { useWaitForLateRequests } from '$test/beds/query/useWaitForLateRequests.ts';
import { captureRequests } from '$test/beds/request/captureRequests.ts';
import { failOnce } from '$test/beds/request/failOnce.ts';
import { holdPost } from '$test/beds/request/holdPost.ts';
import { holdRequest } from '$test/beds/request/holdRequest.ts';
import { notFound } from '$test/beds/request/notFound.ts';
import { collectStates } from '$test/beds/store/collectStates.ts';
import { renderStore } from '$test/beds/store/renderStore.ts';
import { http } from 'msw';
import { BehaviorSubject, map } from 'rxjs';
import { describe, expect, it } from 'vitest';
import { type TargetCard, useEyeJudge } from './useEyeJudge.ts';

type Target = TargetCard['card']['target'];

const NO_PLAY_ID = 999_999;

const HISTORY_STATES: EyeStates = {
  watched: 'fade',
  watching: 'hide',
  unwatched: 'fade',
};
const DROPPED_STATES: EyeStates = { dropped: 'hide' };
const WATCHLIST_STATES: EyeStates = {
  watchlisted: 'fade',
  unwatchlisted: 'hide',
};
const RATINGS_STATES: EyeStates = { rated: 'fade', unrated: 'hide' };
const RELEASE_STATES: EyeStates = {
  released: 'fade',
  unreleased: 'hide',
  noreleasedate: 'hide',
};

const STORES = [
  {
    store: 'history',
    read: 'historyStatus',
    url: WATCHED_MOVIES_URL,
    needing: HISTORY_STATES,
    others: { ...DROPPED_STATES, ...WATCHLIST_STATES, ...RATINGS_STATES },
  },
  {
    store: 'dropped list',
    read: 'droppedStatus',
    url: DROPPED_URL,
    needing: DROPPED_STATES,
    others: { ...HISTORY_STATES, ...WATCHLIST_STATES, ...RATINGS_STATES },
  },
  {
    store: 'watchlist',
    read: 'watchlistStatus',
    url: WATCHLIST_URL,
    needing: WATCHLIST_STATES,
    others: { ...HISTORY_STATES, ...DROPPED_STATES, ...RATINGS_STATES },
  },
  {
    store: 'ratings',
    read: 'ratingsStatus',
    url: RATED_SEASONS_URL,
    needing: RATINGS_STATES,
    others: { ...HISTORY_STATES, ...DROPPED_STATES, ...WATCHLIST_STATES },
  },
] as const;

const progressOf = (progress: ProgressCount) => ({
  progressOf: () => progress,
});
const COMPLETE = progressOf({ completed: 8, total: 8 });
const RESET = progressOf({ completed: 0, total: 8 });

type NeededCase = {
  store: string;
  url: string;
  state: EyeState;
  sources?: Parameters<typeof useEyeJudge>[1];
};

const NEEDED: ReadonlyArray<NeededCase> = [
  ...STORES.flatMap((
    { store, url, needing }: { store: string; url: string; needing: EyeStates },
  ) =>
    EYE_STATES.filter((state) => needing[state]).map((state) => ({
      store,
      url,
      state,
    }))
  ),
  ...(['watching', 'unwatched'] as const).map((state) => ({
    store: "history, beside a row's own counts,",
    url: WATCHED_MOVIES_URL,
    state,
    sources: RESET,
  })),
];

async function renderJudge(
  initial: EyeStates = {},
  sources?: Parameters<typeof useEyeJudge>[1],
) {
  const states = new BehaviorSubject(initial);
  const { reading, ...rendered } = await renderStore(() => ({
    reading: useEyeJudge(states, sources),
    user: useUser(),
    drop: useDrop(SILO_DROP_SHOW).drop,
    restore: useDrop(DEVS_DROP_SHOW).restore,
    waitForLateRequests: useWaitForLateRequests(),
  }));

  return {
    ...rendered,
    states,
    reading,
    status: reading.pipe(map(({ judge }) => judge)),
  };
}

async function matchedStates(
  { states, status }: Awaited<ReturnType<typeof renderJudge>>,
  target: Target,
  among: ReadonlyArray<EyeState> = EYE_STATES,
) {
  const seen: EyeState[] = [];
  for (const state of among) {
    states.next({ [state]: 'fade' });
    const { data: judge } = await nextOf(status, 'ready');
    if (judge({ card: { target } }) === 'fade') seen.push(state);
  }
  return seen;
}

describe('store: useEyeJudge', () => {
  describe('what each state matches', () => {
    it.each<{ name: string; target: Target; matched: ReadonlyArray<string> }>([
      {
        name: 'a watched and rated movie',
        target: HERETIC_ACTIONS_TARGET,
        matched: ['watched', 'unwatchlisted', 'rated', 'released'],
      },
      {
        name: 'a movie on the watchlist',
        target: MATRIX_ACTIONS_TARGET,
        matched: ['unwatched', 'watchlisted', 'unrated', 'released'],
      },
      {
        name: "a movie under a dropped show's id",
        target: DEVS_ID_MOVIE_CARD.card.target,
        matched: ['unwatched', 'unwatchlisted', 'unrated', 'released'],
      },
      {
        name: 'a movie with a date to come',
        target: { ...MATRIX_ACTIONS_TARGET, airDate: UNAIRED },
        matched: ['unwatched', 'watchlisted', 'unrated', 'unreleased'],
      },
      {
        name: 'a movie with no known date',
        target: { ...MATRIX_ACTIONS_TARGET, airDate: MAX_DATE },
        matched: [
          'unwatched',
          'watchlisted',
          'unrated',
          'unreleased',
          'noreleasedate',
        ],
      },
      {
        name: 'a partly watched, rated show on the watchlist',
        target: SILO_ACTIONS_TARGET,
        matched: ['watching', 'watchlisted', 'rated', 'released'],
      },
      {
        name: 'a watched and dropped show',
        target: DEVS_ACTIONS_TARGET,
        matched: [
          'watched',
          'dropped',
          'unwatchlisted',
          'unrated',
          'released',
        ],
      },
      {
        name: 'a show with no aired episode',
        target: {
          ...DEVS_ACTIONS_TARGET,
          id: NO_PLAY_ID,
          episode: { count: 0 },
        },
        matched: ['unwatched', 'unwatchlisted', 'unrated', 'unreleased'],
      },
      {
        name: 'a show with no date at all',
        target: { ...DEVS_ACTIONS_TARGET, id: NO_PLAY_ID, airDate: null },
        matched: [
          'unwatched',
          'unwatchlisted',
          'unrated',
          'unreleased',
          'noreleasedate',
        ],
      },
      {
        name: 'a partly watched, rated season on the watchlist',
        target: SILO_SEASON_ACTIONS_TARGET,
        matched: ['watching', 'watchlisted', 'rated', 'released'],
      },
      {
        name: 'a watched season of a dropped show',
        target: DEVS_SEASON_ACTIONS_TARGET,
        matched: ['watched', 'unwatchlisted', 'unrated', 'released'],
      },
      {
        name: 'an unplayed season of a rated show on the watchlist',
        target: { ...UNPLAYED_SILO_SEASON, airDate: MAX_DATE },
        matched: [
          'unwatched',
          'unwatchlisted',
          'unrated',
          'unreleased',
          'noreleasedate',
        ],
      },
      {
        name: 'a watched episode of a rated show on the watchlist',
        target: SILO_EPISODE_ACTIONS_TARGET,
        matched: ['watched', 'unwatchlisted', 'unrated', 'released'],
      },
      {
        name: 'a rated episode on the watchlist',
        target: { ...SILO_EPISODE_ACTIONS_TARGET, id: 5165667 },
        matched: ['unwatched', 'watchlisted', 'rated', 'released'],
      },
      {
        name: 'an undated episode of a dropped show',
        target: {
          ...SILO_EPISODE_ACTIONS_TARGET,
          id: NO_PLAY_ID,
          show: { id: DEVS.id, title: 'Devs' },
          airDate: MAX_DATE,
        },
        matched: [
          'unwatched',
          'unwatchlisted',
          'unrated',
          'unreleased',
          'noreleasedate',
        ],
      },
    ])(
      'should match $name with $matched alone',
      async ({ target, matched }) => {
        expect(await matchedStates(await renderJudge(), target))
          .toEqual(matched);
      },
    );
  });

  it('should match with Self only the rows its source names, with no request', async () => {
    const { status, waitForLateRequests } = await renderJudge(
      { self: 'hide' },
      { isSelf: ({ card }) => card.target.id === HERETIC.id },
    );

    const requests = await captureRequests(async () => {
      const { data: judge } = await nextOf(status, 'ready');
      expect(judge({ card: { target: HERETIC_ACTIONS_TARGET } })).toBe('hide');
      expect(judge({ card: { target: MATRIX_ACTIONS_TARGET } })).toBeNull();
      await waitForLateRequests();
    });

    expect(requests).toEqual([]);
  });

  it.each<{ states: EyeStates; expected: string | null }>([
    { states: { watched: 'hide', rated: 'fade' }, expected: 'hide' },
    { states: { watched: 'fade', rated: 'hide' }, expected: 'hide' },
    { states: { watched: 'fade', rated: 'fade' }, expected: 'fade' },
    { states: { watchlisted: 'hide', rated: 'fade' }, expected: 'fade' },
    { states: { watchlisted: 'fade', rated: 'hide' }, expected: 'hide' },
    { states: { watchlisted: 'hide', dropped: 'fade' }, expected: null },
    { states: {}, expected: null },
  ])(
    'should judge a watched and rated movie $expected under $states',
    async ({ states, expected }) => {
      const { status } = await renderJudge(states);
      const { data: judge } = await nextOf(status, 'ready');

      expect(judge({ card: { target: HERETIC_ACTIONS_TARGET } }))
        .toBe(expected);
    },
  );

  it.each([
    [
      "a movie under a watched episode's id",
      movieOn(SILO_EPISODE_ACTIONS_TARGET.id, '2026-07-07'),
    ],
    [
      "an episode under a watched movie's id",
      episodeAt({ id: HERETIC.id, airsAt: '2026-07-07T12:00:00.000Z' }),
    ],
    [
      "a watched episode's id in a show under a watched movie's id",
      episodeAt({
        id: SILO_EPISODE_ACTIONS_TARGET.id,
        airsAt: '2026-07-07T12:00:00.000Z',
        showId: HERETIC.id,
      }),
    ],
  ])('should not match %s with watched', async (_, entry) => {
    const { status } = await renderJudge({ watched: 'fade' });
    const { data: judge } = await nextOf(status, 'ready');

    expect(judge(toCalendarLine(entry))).toBeNull();
  });

  describe('a pending Drop or Restore', () => {
    it('should match a show as soon as its Drop is pending', async () => {
      holdPost(DROP_URL);
      const { status, drop } = await renderJudge(DROPPED_STATES);
      const { data: before } = await nextOf(status, 'ready');

      void drop();
      const { data: during } = await nextOf(status, 'ready');

      const silo = { card: { target: SILO_ACTIONS_TARGET } };
      expect([before(silo), during(silo)]).toEqual([null, 'hide']);
    });

    it('should leave a dropped show as soon as its Restore is pending', async () => {
      const restoring = holdPost(RESTORE_URL);
      const { status, restore } = await renderJudge(DROPPED_STATES);
      const { data: before } = await nextOf(status, 'ready');

      void restore();
      await answerDialog('Restore this show?', 'Yes, restore it!');
      await restoring.requested;
      const { data: during } = await nextOf(status, 'ready');

      const devs = { card: { target: DEVS_ACTIONS_TARGET } };
      expect([before(devs), during(devs)]).toEqual(['hide', null]);
    });
  });

  describe('the stores the set states need', () => {
    it.each(
      [
        { name: 'no state', states: {} },
        { name: 'the release states', states: RELEASE_STATES },
        { name: 'Self', states: { self: 'hide' } },
      ] as const,
    )(
      'should be ready at once under $name, with no request',
      async ({ states }) => {
        const { status, waitForLateRequests } = await renderJudge(states);

        const requests = await captureRequests(async () => {
          const kinds = kindsOf(status);
          expect(kinds).toEqual(['ready']);
          await waitForLateRequests();
          expect(kinds).toEqual(['ready']);
        });

        expect(requests).toEqual([]);
      },
    );

    it.each(NEEDED)(
      'should read loading under $state until the $store is known',
      async ({ url, state, sources }) => {
        const held = holdRequest({ method: 'get', url });
        const { status } = await renderJudge({ [state]: 'hide' }, sources);
        const kinds = kindsOf(status);

        await held.requested;
        expect(kinds).toEqual(['loading']);
        held.release();
        await nextOf(status, 'ready');

        expect(kinds).toEqual(['loading', 'ready']);
      },
    );

    it.each(NEEDED)(
      'should read the error of the $store under $state, and load it again on retry',
      async ({ url, state, sources }) => {
        failOnce(url);
        const { status } = await renderJudge({ [state]: 'hide' }, sources);
        const kinds = kindsOf(status);

        const failed = await nextOf(status, 'error');
        failed.retry();
        await nextOf(status, 'ready');

        expect(kinds).toEqual(['loading', 'error', 'loading', 'ready']);
      },
    );

    it.each(STORES)(
      'should not wait for the $store when no set state needs it',
      async ({ url, others }) => {
        holdRequest({ method: 'get', url });
        const { status } = await renderJudge({ ...others, ...RELEASE_STATES });
        const kinds = kindsOf(status);

        await nextOf(status, 'ready');

        expect(kinds).toEqual(['loading', 'ready']);
      },
    );

    it.each(STORES)(
      'should not fail with the $store when no set state needs it',
      async ({ read, url, others }) => {
        server.use(http.get(url, notFound));
        const { status, user } = await renderJudge({
          ...others,
          ...RELEASE_STATES,
        });
        const kinds = kindsOf(status);

        await nextOf<unknown, 'error'>(user[read], 'error');
        await nextOf(status, 'ready');

        expect(kinds).toEqual(['loading', 'ready']);
      },
    );

    it('should retry each failed store once, and no store that is known', async () => {
      failOnce(DROPPED_URL);
      failOnce(WATCHLIST_URL);
      const { status, waitForLateRequests } = await renderJudge({
        dropped: 'hide',
        watchlisted: 'hide',
        unwatchlisted: 'fade',
        watched: 'hide',
        rated: 'fade',
      });
      kindsOf(status);
      await waitForLateRequests();
      const failed = await nextOf(status, 'error');

      const requests = await captureRequests(async () => {
        failed.retry();
        await nextOf(status, 'ready');
        await waitForLateRequests();
      });

      expect(requests).toEqual([
        'GET /users/hidden/dropped',
        'GET /sync/watchlist/all/rank/asc',
      ]);
    });
  });

  describe('a row with counts of its own', () => {
    it('should match a complete row with Watched, with no request', async () => {
      const { status, waitForLateRequests } = await renderJudge(
        { watched: 'hide' },
        COMPLETE,
      );

      const requests = await captureRequests(async () => {
        expect(kindsOf(status)).toEqual(['ready']);
        const { data: judge } = await nextOf(status, 'ready');
        expect(judge({ card: { target: SILO_ACTIONS_TARGET } })).toBe('hide');
        await waitForLateRequests();
      });

      expect(requests).toEqual([]);
    });

    it.each([
      {
        name: 'a complete row the history holds in part',
        target: SILO_ACTIONS_TARGET,
        sources: COMPLETE,
        matched: 'watched',
      },
      {
        name: 'a fully played show at 0 of 8',
        target: DEVS_ACTIONS_TARGET,
        sources: RESET,
        matched: 'watching',
      },
      {
        name: 'a show with no Play at 0 of 8',
        target: { ...DEVS_ACTIONS_TARGET, id: NO_PLAY_ID },
        sources: RESET,
        matched: 'unwatched',
      },
    ])(
      'should match $name with $matched alone of the watch states',
      async ({ target, sources, matched }) => {
        const rendered = await renderJudge({}, sources);

        expect(
          await matchedStates(rendered, target, [
            'watched',
            'watching',
            'unwatched',
          ]),
        ).toEqual([matched]);
      },
    );
  });

  it('should carry the states each judge answers, with no load between a fade and a hide', async () => {
    const { states, reading, status } = await renderJudge({ watched: 'fade' });
    await nextOf(status, 'ready');
    const readings = collectStates(reading);

    states.next({ watched: 'hide' });

    expect(readings.map(({ states, judge }) => [states, judge.kind])).toEqual([
      [{ watched: 'fade' }, 'ready'],
      [{ watched: 'hide' }, 'ready'],
    ]);
  });
});
