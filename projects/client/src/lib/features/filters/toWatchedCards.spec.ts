import { LOADING_STATUS } from '$lib/components/feedback/LOADING_STATUS.ts';
import type { SectionStatus } from '$lib/components/feedback/SectionStatus.ts';
import type { CalendarCardData } from '$lib/features/calendar/toCalendarCard.ts';
import { toCalendarLine } from '$lib/features/calendar/toCalendarLine.ts';
import { toLineKey } from '$lib/features/calendar/toLineKey.ts';
import type { CalendarEntry } from '$lib/requests/models/CalendarEntry.ts';
import { HERETIC } from '$mocks/data/media-actions/HERETIC.ts';
import { SILO_EPISODE_ACTIONS_TARGET } from '$mocks/data/media-actions/SILO_EPISODE_ACTIONS_TARGET.ts';
import { DEVS_CARD } from '$mocks/data/media-card/DEVS_CARD.ts';
import { DEVS_ID_MOVIE_CARD } from '$mocks/data/media-card/DEVS_ID_MOVIE_CARD.ts';
import { ShowDevsMappedMock } from '$mocks/data/summary/shows/devs/ShowDevsMappedMock.ts';
import { DROPPED_AT } from '$mocks/data/users/DROPPED_AT.ts';
import { episodeAt } from '$test/beds/calendar/episodeAt.ts';
import { movieOn } from '$test/beds/calendar/movieOn.ts';
import { EMPTY_STATUS } from '$test/beds/status/EMPTY_STATUS.ts';
import { describe, expect, it } from 'vitest';
import type { TargetCard } from './stores/useEyeJudge.ts';
import type { WatchedFilter } from './stores/useWatchedFilter.ts';
import { toWatchedCards } from './toWatchedCards.ts';

const MATCHED_EPISODE = SILO_EPISODE_ACTIONS_TARGET.id;

const UNMATCHED_MOVIE = 4;

// An episode and a movie the judge matches, then a movie it does not.
const ENTRIES = [
  episodeAt({ id: MATCHED_EPISODE, airsAt: '2026-07-07T12:00:00.000Z' }),
  movieOn(HERETIC.id, '2026-07-09'),
  movieOn(UNMATCHED_MOVIE, '2026-07-09'),
];

const judgeOf = (mode: WatchedFilter | null) =>
  ({
    kind: 'ready',
    data: ({ card }: TargetCard) =>
      card.target.id === UNMATCHED_MOVIE ? null : mode,
  }) as const;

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
  it('should fade the cards the judge matches under fade', () => {
    const { status } = toWatchedCards({
      status: readyEntries(ENTRIES),
      judge: judgeOf('fade'),
      dropped: undefined,
    });

    expect(linesOf(status)).toEqual([
      { entry: `episode-${MATCHED_EPISODE}`, isFaded: true },
      { entry: `movie-${HERETIC.id}`, isFaded: true },
      { entry: 'movie-4', isFaded: false },
    ]);
  });

  it('should drop the cards the judge matches under hide', () => {
    const { status } = toWatchedCards({
      status: readyEntries(ENTRIES),
      judge: judgeOf('hide'),
      dropped: undefined,
    });

    expect(linesOf(status)).toEqual([{ entry: 'movie-4', isFaded: false }]);
  });

  it("should carry each entry's card, under the eye too", () => {
    const { status } = toWatchedCards({
      status: readyEntries([
        episodeAt({ id: 1, airsAt: '2026-07-08T01:00:00.000Z' }),
        movieOn(2, '2026-07-08'),
      ]),
      judge: judgeOf('fade'),
      dropped: undefined,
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

  it('should read loading while the judge loads', () => {
    expect(
      toWatchedCards({
        status: readyEntries(ENTRIES),
        judge: LOADING_STATUS,
        dropped: undefined,
      }).status,
    ).toBe(LOADING_STATUS);
  });

  it('should read a list hide empties as empty, and record it', () => {
    const eyed = toWatchedCards({
      status: readyEntries([movieOn(HERETIC.id, '2026-07-09')]),
      judge: judgeOf('hide'),
      dropped: undefined,
    });

    expect(eyed).toEqual({ status: EMPTY_STATUS, isEmptiedByHide: true });
  });

  it.each([
    { name: 'that holds nothing', status: readyEntries([]) },
    { name: 'already read as empty', status: EMPTY_STATUS },
  ])(
    'should read a list $name as empty, with no blame on hide',
    ({ status }) => {
      expect(
        toWatchedCards({
          status,
          judge: judgeOf('hide'),
          dropped: undefined,
        }),
      ).toEqual({ status: EMPTY_STATUS, isEmptiedByHide: false });
    },
  );

  describe('dropped', () => {
    const DROPPED = { shows: new Map([[ShowDevsMappedMock.id, DROPPED_AT]]) };

    it("should carry a dropped show's date on the show's card", () => {
      const { status } = toWatchedCards({
        status: { kind: 'ready', data: [DEVS_CARD] },
        judge: judgeOf(null),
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
      const { status } = toWatchedCards({
        status: { kind: 'ready', data: [card] },
        judge: judgeOf(null),
        dropped,
      });

      expect(status.kind).toBe('ready');
      expect(status.kind === 'ready' && status.data.at(0)).not
        .toHaveProperty('droppedAt');
    });
  });
});
