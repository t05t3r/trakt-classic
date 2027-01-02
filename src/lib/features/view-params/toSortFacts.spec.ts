import { LIST_SORT } from '$lib/features/lists/LIST_SORT.ts';
import { PROGRESS_SORTS } from '$lib/features/progress/PROGRESS_SORTS.ts';
import { LIST_DEFAULT_SORT } from '$mocks/data/lists/LIST_DEFAULT_SORT.ts';
import { describe, expect, it } from 'vitest';
import { toSortFacts } from './toSortFacts.ts';

const DEFAULT = { isReversed: false, isDefault: true, isOneWay: false };
const REVERSED = { isReversed: true, isDefault: false, isOneWay: false };
const OTHER = { isReversed: false, isDefault: false, isOneWay: false };

describe('toSortFacts', () => {
  describe('against a sort list with no inverted key', () => {
    it.each(
      [
        { by: 'rank', how: 'asc', direction: 'asc', state: DEFAULT },
        { by: 'rank', how: 'desc', direction: 'desc', state: REVERSED },
        { by: 'title', how: 'asc', direction: 'asc', state: OTHER },
        { by: 'title', how: 'desc', direction: 'desc', state: REVERSED },
        { by: 'added', how: 'desc', direction: 'desc', state: OTHER },
        { by: 'added', how: 'asc', direction: 'asc', state: REVERSED },
      ] as const,
    )(
      'should read $by/$how as $direction, $state',
      ({ by, how, direction, state }) => {
        expect(toSortFacts({ by, how }, LIST_SORT.sorts))
          .toEqual({ direction, ...state });
      },
    );

    it.each(['asc', 'desc'] as const)(
      'should read a key the list lacks as written, %s, neither reversed nor the default',
      (how) => {
        expect(toSortFacts({ by: 'imdb_rating', how }, LIST_SORT.sorts))
          .toEqual({ direction: how, ...OTHER });
      },
    );
  });

  describe("against a List's own sort, in a key the menu gives the other direction", () => {
    it.each(
      [
        { by: 'title', how: 'desc', direction: 'desc', state: DEFAULT },
        { by: 'title', how: 'asc', direction: 'asc', state: REVERSED },
        { by: 'rank', how: 'asc', direction: 'asc', state: OTHER },
      ] as const,
    )(
      'should read $by/$how as $direction, $state',
      ({ by, how, direction, state }) => {
        expect(
          toSortFacts({ by, how }, [
            LIST_DEFAULT_SORT,
            { by: 'rank', how: 'asc' },
          ]),
        ).toEqual({ direction, ...state });
      },
    );
  });

  describe('against the watched progress sorts', () => {
    it.each(
      [
        { by: 'added', how: 'asc', direction: 'desc', state: DEFAULT },
        { by: 'added', how: 'desc', direction: 'asc', state: REVERSED },
        { by: 'title', how: 'asc', direction: 'asc', state: OTHER },
        { by: 'title', how: 'desc', direction: 'desc', state: REVERSED },
        { by: 'released', how: 'asc', direction: 'asc', state: REVERSED },
        { by: 'released', how: 'desc', direction: 'desc', state: OTHER },
        { by: 'premiered', how: 'asc', direction: 'asc', state: REVERSED },
        { by: 'premiered', how: 'desc', direction: 'desc', state: OTHER },
        { by: 'popularity', how: 'asc', direction: 'asc', state: REVERSED },
        { by: 'popularity', how: 'desc', direction: 'desc', state: OTHER },
        { by: 'episodes', how: 'asc', direction: 'asc', state: REVERSED },
        { by: 'episodes', how: 'desc', direction: 'desc', state: OTHER },
        { by: 'time', how: 'asc', direction: 'asc', state: REVERSED },
        { by: 'time', how: 'desc', direction: 'desc', state: OTHER },
        { by: 'plays', how: 'asc', direction: 'asc', state: REVERSED },
        { by: 'plays', how: 'desc', direction: 'desc', state: OTHER },
        { by: 'runtime', how: 'asc', direction: 'asc', state: REVERSED },
        { by: 'runtime', how: 'desc', direction: 'desc', state: OTHER },
      ] as const,
    )(
      'should read $by/$how as $direction, $state',
      ({ by, how, direction, state }) => {
        expect(toSortFacts({ by, how }, PROGRESS_SORTS.watched))
          .toEqual({ direction, ...state });
      },
    );
  });

  describe('against the dropped progress sorts', () => {
    it.each(
      [
        { by: 'added', how: 'asc', direction: 'desc', state: DEFAULT },
        { by: 'added', how: 'desc', direction: 'asc', state: REVERSED },
        { by: 'title', how: 'asc', direction: 'asc', state: OTHER },
        { by: 'title', how: 'desc', direction: 'desc', state: REVERSED },
        { by: 'hidden', how: 'asc', direction: 'asc', state: REVERSED },
        { by: 'hidden', how: 'desc', direction: 'desc', state: OTHER },
      ] as const,
    )(
      'should read $by/$how as $direction, $state',
      ({ by, how, direction, state }) => {
        expect(toSortFacts({ by, how }, PROGRESS_SORTS.dropped))
          .toEqual({ direction, ...state });
      },
    );
  });

  describe('against sorts of which some have one direction', () => {
    it.each(
      [
        { by: 'popular', how: 'desc', state: { ...DEFAULT, isOneWay: true } },
        { by: 'plays', how: 'desc', state: { ...OTHER, isOneWay: true } },
        { by: 'rating', how: 'asc', state: REVERSED },
      ] as const,
    )('should read $by/$how as $state', ({ by, how, state }) => {
      expect(
        toSortFacts({ by, how }, [
          { by: 'popular', how: 'desc', oneWay: true },
          { by: 'plays', how: 'desc', oneWay: true },
          { by: 'rating', how: 'desc' },
        ]),
      ).toEqual({ direction: how, ...state });
    });
  });
});
