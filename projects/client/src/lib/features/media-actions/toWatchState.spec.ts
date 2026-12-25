import { mapWatchedShowResponse } from '$lib/features/auth/queries/currentUserWatchedShowsQuery.ts';
import type { UserHistory } from '$lib/features/auth/stores/useCurrentUserHistory.ts';
import type { ProgressCount } from '$lib/utils/media/isProgressComplete.ts';
import { DEVS } from '$mocks/data/media-actions/DEVS.ts';
import { HERETIC_ACTIONS_TARGET } from '$mocks/data/media-actions/HERETIC_ACTIONS_TARGET.ts';
import { MATRIX_ACTIONS_TARGET } from '$mocks/data/media-actions/MATRIX_ACTIONS_TARGET.ts';
import { SILO } from '$mocks/data/media-actions/SILO.ts';
import { SILO_ACTIONS_TARGET } from '$mocks/data/media-actions/SILO_ACTIONS_TARGET.ts';
import { SILO_EPISODE_ACTIONS_TARGET } from '$mocks/data/media-actions/SILO_EPISODE_ACTIONS_TARGET.ts';
import { USER_HISTORY } from '$mocks/data/users/USER_HISTORY.ts';
import { seasonOf } from '$test/beds/media-actions/seasonOf.ts';
import { describe, expect, it } from 'vitest';
import type { WatchedInHistoryTarget } from './isWatchedInHistory.ts';
import { toWatchState } from './toWatchState.ts';

const PLAYED_AT = '2026-06-01T10:00:00.000Z';

const SILO_SPECIAL_PLAYED: UserHistory = {
  movies: new Map(),
  shows: new Map([
    [
      SILO.id,
      mapWatchedShowResponse([
        String(SILO.id),
        { '900|0': { '9001': [PLAYED_AT] } },
      ]),
    ],
  ]),
};

const showOf = (id: number, count: number): WatchedInHistoryTarget => ({
  type: 'show',
  id,
  episode: { count },
});

describe('toWatchState', () => {
  it.each<{ name: string; target: WatchedInHistoryTarget; state: string }>([
    {
      name: 'a movie with a Play',
      target: HERETIC_ACTIONS_TARGET,
      state: 'watched',
    },
    {
      name: 'a movie with no Play',
      target: MATRIX_ACTIONS_TARGET,
      state: 'unwatched',
    },
    {
      name: 'an episode with a Play',
      target: SILO_EPISODE_ACTIONS_TARGET,
      state: 'watched',
    },
    {
      name: 'an episode with no Play, of a show with one',
      target: { ...SILO_EPISODE_ACTIONS_TARGET, id: 2 },
      state: 'unwatched',
    },
    {
      name: 'a season with every aired episode played',
      target: seasonOf({ show: DEVS.id, number: 1, aired: 8 }),
      state: 'watched',
    },
    {
      name: 'a season with some aired episodes played',
      target: seasonOf({ show: SILO.id, number: 1, aired: 10 }),
      state: 'watching',
    },
    {
      name: 'a season with no Play, of a show with one',
      target: seasonOf({ show: SILO.id, number: 2, aired: 10 }),
      state: 'unwatched',
    },
    {
      name: 'a season played before it aired',
      target: seasonOf({ show: SILO.id, number: 1, aired: 0 }),
      state: 'watching',
    },
    {
      name: 'a season with no Play that has not aired',
      target: seasonOf({ show: SILO.id, number: 2, aired: 0 }),
      state: 'unwatched',
    },
    {
      name: 'a show with every regular episode played',
      target: showOf(DEVS.id, 8),
      state: 'watched',
    },
    {
      name: 'a show with some episodes played',
      target: SILO_ACTIONS_TARGET,
      state: 'watching',
    },
    {
      name: 'a show with no Play',
      target: showOf(MATRIX_ACTIONS_TARGET.id, 8),
      state: 'unwatched',
    },
    {
      name: 'a show with a Play whose aired count is not known',
      target: showOf(DEVS.id, NaN),
      state: 'watching',
    },
    {
      name: 'a show with a Play whose aired count is 0',
      target: showOf(DEVS.id, 0),
      state: 'watching',
    },
    {
      name: 'a show with no Play whose aired count is not known',
      target: showOf(MATRIX_ACTIONS_TARGET.id, NaN),
      state: 'unwatched',
    },
  ])('should read $name as $state', ({ target, state }) => {
    expect(toWatchState({ target, history: USER_HISTORY })).toBe(state);
  });

  describe('with one special played and nothing else', () => {
    it.each<{ name: string; target: WatchedInHistoryTarget; state: string }>([
      { name: 'the show', target: SILO_ACTIONS_TARGET, state: 'watching' },
      {
        name: 'its first season',
        target: seasonOf({ show: SILO.id, number: 1, aired: 10 }),
        state: 'unwatched',
      },
      {
        name: 'its Specials with more aired',
        target: seasonOf({ show: SILO.id, number: 0, aired: 2 }),
        state: 'watching',
      },
      {
        name: 'its Specials with no more aired',
        target: seasonOf({ show: SILO.id, number: 0, aired: 1 }),
        state: 'watched',
      },
    ])('should read $name as $state', ({ target, state }) => {
      expect(toWatchState({ target, history: SILO_SPECIAL_PLAYED })).toBe(
        state,
      );
    });
  });

  describe('with counts of its own', () => {
    const PLAYED = showOf(DEVS.id, 8);
    const UNPLAYED = showOf(MATRIX_ACTIONS_TARGET.id, 8);

    it.each<{
      name: string;
      target: WatchedInHistoryTarget;
      progress: ProgressCount;
      state: string;
    }>([
      {
        name: 'a complete show with a Play',
        target: PLAYED,
        progress: { completed: 8, total: 8 },
        state: 'watched',
      },
      {
        name: 'a complete show with no Play',
        target: UNPLAYED,
        progress: { completed: 8, total: 8 },
        state: 'watched',
      },
      {
        name: 'a show with a completed episode and no Play',
        target: UNPLAYED,
        progress: { completed: 1, total: 8 },
        state: 'watching',
      },
      {
        name: 'a fully played show reset for a rewatch',
        target: PLAYED,
        progress: { completed: 0, total: 8 },
        state: 'watching',
      },
      {
        name: 'a show with a Play and no aired episode',
        target: PLAYED,
        progress: { completed: 0, total: 0 },
        state: 'watching',
      },
      {
        name: 'a show with no completed episode and no Play',
        target: UNPLAYED,
        progress: { completed: 0, total: 8 },
        state: 'unwatched',
      },
    ])('should read $name as $state', ({ target, progress, state }) => {
      expect(toWatchState({ target, history: USER_HISTORY, progress }))
        .toBe(state);
    });
  });
});
