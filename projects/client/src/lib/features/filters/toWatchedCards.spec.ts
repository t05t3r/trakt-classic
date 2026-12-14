import { LOADING_STATUS } from '$lib/components/feedback/LOADING_STATUS.ts';
import type { SectionStatus } from '$lib/components/feedback/SectionStatus.ts';
import type { CalendarCardData } from '$lib/features/calendar/toCalendarCard.ts';
import { toCalendarLine } from '$lib/features/calendar/toCalendarLine.ts';
import { toLineKey } from '$lib/features/calendar/toLineKey.ts';
import type { CalendarEntry } from '$lib/requests/models/CalendarEntry.ts';
import { isEmpty } from '$lib/utils/array/isEmpty.ts';
import { HERETIC } from '$mocks/data/media-actions/HERETIC.ts';
import { SILO_EPISODE_ACTIONS_TARGET } from '$mocks/data/media-actions/SILO_EPISODE_ACTIONS_TARGET.ts';
import { DEVS_CARD } from '$mocks/data/media-card/DEVS_CARD.ts';
import { DEVS_ID_MOVIE_CARD } from '$mocks/data/media-card/DEVS_ID_MOVIE_CARD.ts';
import { ShowDevsMappedMock } from '$mocks/data/summary/shows/devs/ShowDevsMappedMock.ts';
import { DROPPED_AT } from '$mocks/data/users/DROPPED_AT.ts';
import { USER_HISTORY } from '$mocks/data/users/USER_HISTORY.ts';
import { episodeAt } from '$test/beds/calendar/episodeAt.ts';
import { movieOn } from '$test/beds/calendar/movieOn.ts';
import { EMPTY_STATUS } from '$test/beds/status/EMPTY_STATUS.ts';
import { describe, expect, it } from 'vitest';
import { toWatchedCards } from './toWatchedCards.ts';

const WATCHED_EPISODE = SILO_EPISODE_ACTIONS_TARGET.id;

// A watched episode, then a watched and an unwatched movie.
const WATCHED_ENTRIES = [
  episodeAt({ id: WATCHED_EPISODE, airsAt: '2026-07-07T12:00:00.000Z' }),
  movieOn(HERETIC.id, '2026-07-09'),
  movieOn(4, '2026-07-09'),
];

const HISTORY = { kind: 'ready', data: USER_HISTORY } as const;

function readyEntries(
  entries: ReadonlyArray<CalendarEntry>,
): SectionStatus<
  ReadonlyArray<{ item: CalendarEntry; card: CalendarCardData }>
> {
  return {
    kind: 'ready',
    data: entries.map(toCalendarLine),
  };
}

function linesOf(
  status: SectionStatus<
    ReadonlyArray<{ item: CalendarEntry; isFaded: boolean }>
  >,
) {
  if (status.kind !== 'ready') return status.kind;

  return status.data.map(({ item, isFaded }) => ({
    entry: toLineKey(item),
    isFaded,
  }));
}

describe('toWatchedCards', () => {
  it('should fade the cards whose target the history holds under fade', () => {
    const status = toWatchedCards({
      status: readyEntries(WATCHED_ENTRIES),
      filter: 'fade',
      historyStatus: HISTORY,
    });

    expect(linesOf(status)).toEqual([
      { entry: `episode-${WATCHED_EPISODE}`, isFaded: true },
      { entry: `movie-${HERETIC.id}`, isFaded: true },
      { entry: 'movie-4', isFaded: false },
    ]);
  });

  it('should drop the cards whose target the history holds under hide', () => {
    const status = toWatchedCards({
      status: readyEntries(WATCHED_ENTRIES),
      filter: 'hide',
      historyStatus: HISTORY,
    });

    expect(linesOf(status)).toEqual([{ entry: 'movie-4', isFaded: false }]);
  });

  it.each(['fade', 'hide'] as const)(
    'should count nothing as watched under %s while the history reads empty',
    (filter) => {
      const status = toWatchedCards({
        status: readyEntries(WATCHED_ENTRIES),
        filter,
        historyStatus: EMPTY_STATUS,
      });

      expect(linesOf(status)).toEqual([
        { entry: `episode-${WATCHED_EPISODE}`, isFaded: false },
        { entry: `movie-${HERETIC.id}`, isFaded: false },
        { entry: 'movie-4', isFaded: false },
      ]);
    },
  );

  it.each([
    ['a movie by its own id', movieOn(WATCHED_EPISODE, '2026-07-07')],
    [
      'an episode by its own id',
      episodeAt({ id: HERETIC.id, airsAt: '2026-07-07T12:00:00.000Z' }),
    ],
    [
      "an episode by its show's id",
      episodeAt({
        id: WATCHED_EPISODE,
        airsAt: '2026-07-07T12:00:00.000Z',
        showId: HERETIC.id,
      }),
    ],
  ])('should check %s against the history', (_, entry) => {
    const status = toWatchedCards({
      status: readyEntries([entry]),
      filter: 'fade',
      historyStatus: HISTORY,
    });

    expect(linesOf(status)).toEqual([
      { entry: toLineKey(entry), isFaded: false },
    ]);
  });

  it("should carry each entry's card, under the eye too", () => {
    const status = toWatchedCards({
      status: readyEntries([
        episodeAt({ id: 1, airsAt: '2026-07-08T01:00:00.000Z' }),
        movieOn(2, '2026-07-08'),
      ]),
      filter: 'fade',
      historyStatus: HISTORY,
    });

    expect(
      status.kind === 'ready' &&
        status.data.map(({ item, card }) => ({
          entry: toLineKey(item),
          title: card.media.title,
          href: card.href,
        })),
    ).toEqual([
      {
        entry: 'episode-1',
        title: 'Freedom Day',
        href: '/shows/silo/seasons/1/episodes/1',
      },
      { entry: 'movie-2', title: 'Heretic', href: '/movies/heretic-2024' },
    ]);
  });

  it('should read loading under a filter while the history loads', () => {
    expect(
      toWatchedCards({
        status: readyEntries(WATCHED_ENTRIES),
        filter: 'fade',
        historyStatus: LOADING_STATUS,
      }),
    ).toBe(LOADING_STATUS);
  });

  it('should read a list the filter empties as empty under the isEmpty given', () => {
    const status = toWatchedCards({
      status: readyEntries([movieOn(HERETIC.id, '2026-07-09')]),
      filter: 'hide',
      historyStatus: HISTORY,
      isEmpty,
    });

    expect(status).toEqual(EMPTY_STATUS);
  });

  describe('dropped', () => {
    const DROPPED = { shows: new Map([[ShowDevsMappedMock.id, DROPPED_AT]]) };

    it("should carry a dropped show's date on the show's card", () => {
      const status = toWatchedCards({
        status: { kind: 'ready', data: [DEVS_CARD] },
        filter: null,
        historyStatus: HISTORY,
        dropped: DROPPED,
      });

      expect(status).toEqual({
        kind: 'ready',
        data: [{ ...DEVS_CARD, isFaded: false, droppedAt: DROPPED_AT }],
      });
    });

    it.each([
      ['a show the user has not dropped', DEVS_CARD, { shows: new Map() }],
      ['any card while the dropped shows are unknown', DEVS_CARD, undefined],
      [
        "a card that is not a show, though its id is a dropped show's",
        DEVS_ID_MOVIE_CARD,
        DROPPED,
      ],
    ])('should carry no date key on %s', (_, card, dropped) => {
      const status = toWatchedCards({
        status: { kind: 'ready', data: [card] },
        filter: null,
        historyStatus: HISTORY,
        dropped,
      });

      expect(status.kind).toBe('ready');
      expect(status.kind === 'ready' && status.data.at(0)).not
        .toHaveProperty('droppedAt');
    });
  });
});
