import { useInvalidator } from '#lib/features/query/useInvalidator.ts';
import {
  InvalidateAction,
  type InvalidateActionOptions,
} from '#lib/requests/models/InvalidateAction.ts';
import { showProgressQuery } from '#lib/requests/queries/shows/showProgressQuery.ts';
import type { WatchedShowProgress } from '#lib/requests/queries/sync/watchedShowsProgressQuery.ts';
import { assertDefined } from '#lib/utils/assert/assertDefined.ts';
import { ShowSiloMappedMock } from '#mocks/data/summary/shows/silo/mapped/ShowSiloMappedMock.ts';
import { ShowSiloProgressMappedMock } from '#mocks/data/summary/shows/silo/mapped/ShowSiloProgressMappedMock.ts';
import { ShowSiloProgressHiddenSeasonTwoResponseMock } from '#mocks/data/summary/shows/silo/response/ShowSiloProgressHiddenSeasonTwoResponseMock.ts';
import { ShowSiloProgressResponseMock } from '#mocks/data/summary/shows/silo/response/ShowSiloProgressResponseMock.ts';
import { SILO_WATCHED_PROGRESS } from '#mocks/data/sync/SILO_WATCHED_PROGRESS.ts';
import { HIDE_PROGRESS_URL } from '#mocks/data/users/HIDE_PROGRESS_URL.ts';
import { serveSiloHidingSeasonTwo } from '#test/beds/progress/serveSiloHidingSeasonTwo.ts';
import { serveSiloProgress } from '#test/beds/progress/serveSiloProgress.ts';
import { createTestBedQuery } from '#test/beds/query/createTestBedQuery.ts';
import { useWaitForLateRequests } from '#test/beds/query/useWaitForLateRequests.ts';
import { captureRequests } from '#test/beds/request/captureRequests.ts';
import { failOnce } from '#test/beds/request/failOnce.ts';
import { notFound } from '#test/beds/request/notFound.ts';
import { servePaged } from '#test/beds/request/servePaged.ts';
import { serveTwoPages } from '#test/beds/request/serveTwoPages.ts';
import { collectDistinctStates } from '#test/beds/store/collectDistinctStates.ts';
import { renderReads } from '#test/beds/store/renderReads.ts';
import { renderStore } from '#test/beds/store/renderStore.ts';
import { valueObservable } from '#test/beds/store/valueObservable.ts';
import { BehaviorSubject, combineLatest, type Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { describe, expect, it, vi } from 'vitest';
import { useProgressRowDetail } from './useProgressRowDetail.ts';

// What a row draws before any progress is read: its own.
const OWN_DETAIL = {
  nextEpisode: SILO_WATCHED_PROGRESS.nextEpisode,
  lastWatchedAt: SILO_WATCHED_PROGRESS.lastWatchedAt,
  segments: undefined,
  regionSeasons: undefined,
  isNoneAired: false,
};

// The row's read dates the show by the hidden season's watch.
const HIDING_ROW: WatchedShowProgress = {
  ...SILO_WATCHED_PROGRESS,
  total: 10,
  completed: 10,
  lastWatchedAt: new Date('2025-01-02T10:00:00Z'),
};

const siloRow = ({
  row = SILO_WATCHED_PROGRESS,
  isInView$ = valueObservable(true),
}: {
  row?: WatchedShowProgress;
  isInView$?: Observable<boolean>;
} = {}) => useProgressRowDetail({ row$: valueObservable(row), isInView$ });

// Another read of the show, such as its seasons box's, caches the progress the row only looks up.
async function readWithProgressCached(row: WatchedShowProgress) {
  const { reads, waitForLateRequests } = await renderReads(() =>
    combineLatest([
      createTestBedQuery(showProgressQuery({ slug: ShowSiloMappedMock.slug })),
      siloRow({ row }),
    ]).pipe(map(([, draw]) => draw)),
  );
  await waitForLateRequests();

  return reads.at(-1);
}

describe('store: useProgressRowDetail', () => {
  describe('its progress read', () => {
    it("should send no request and draw the row's own, out of view, though the show hides a season", async () => {
      serveSiloHidingSeasonTwo();

      const requests = await captureRequests(
        async () => {
          const { reads, waitForLateRequests } = await renderReads(() =>
            siloRow({ isInView$: valueObservable(false) }),
          );
          await waitForLateRequests();

          expect(reads.at(-1)).toEqual(OWN_DETAIL);
        },
        { pathIncludes: '/shows/silo' },
      );

      expect(requests).toEqual([]);
    });

    it("should draw the row's own at once, then the show's next episode once in view, when it hides a season", async () => {
      serveSiloHidingSeasonTwo();
      const isInView$ = new BehaviorSubject(false);
      const { reads } = await renderReads(() => siloRow({ isInView$ }));

      expect(reads.at(0)).toEqual(OWN_DETAIL);

      isInView$.next(true);

      await vi.waitFor(() => expect(reads.at(-1)?.nextEpisode).toBeNull());
    });

    it("should read no progress, in view, while the show hides no season, and draw the row's own while its progress is uncached", async () => {
      const requests = await captureRequests(
        async () => {
          const { reads, waitForLateRequests } = await renderReads(siloRow);
          await waitForLateRequests();

          expect(reads.at(-1)).toEqual(OWN_DETAIL);
        },
        { pathIncludes: '/shows/silo/progress' },
      );

      expect(requests).toEqual([]);
    });

    it("should read the progress on a watch only while a hide's refetch of the hidden seasons list names the show", async () => {
      const { draw, invalidate, waitForLateRequests } = await renderStore(() => ({
        draw: siloRow(),
        waitForLateRequests: useWaitForLateRequests(),
        ...useInvalidator(),
      }));
      collectDistinctStates(draw);
      const settle = async (action: InvalidateActionOptions) => {
        await invalidate(action);
        await waitForLateRequests();
      };
      const watchRequests = () =>
        captureRequests(() => settle(InvalidateAction.MarkAsWatched('episode')), {
          pathIncludes: '/shows/silo',
        });
      await waitForLateRequests();

      const beforeHide = await watchRequests();
      serveSiloHidingSeasonTwo();
      await settle(InvalidateAction.HideProgress);
      const whileHiding = await watchRequests();
      servePaged({ url: HIDE_PROGRESS_URL, body: [] });
      await settle(InvalidateAction.HideProgress);
      const afterUnhide = await watchRequests();

      expect(beforeHide).toEqual([]);
      expect(whileHiding).toEqual(['GET /shows/silo/progress/watched']);
      expect(afterUnhide).toEqual([]);
    });
  });

  describe('under a hidden season', () => {
    it("should draw the show's next episode, its latest episode watch, and its flags with their regions whatever the row's last watch", async () => {
      serveSiloHidingSeasonTwo();
      serveSiloProgress({
        ...ShowSiloProgressHiddenSeasonTwoResponseMock,
        // Not the latest watch of the seasons it lists.
        last_watched_at: '2024-12-01T12:00:00.000Z',
      });
      const { reads } = await renderReads(() => siloRow({ row: HIDING_ROW }));

      await vi.waitFor(() =>
        expect(reads.at(-1)).toEqual({
          nextEpisode: null,
          lastWatchedAt: new Date('2024-12-27T19:40:26.000Z'),
          segments: Array.from({ length: 10 }, () => true),
          regionSeasons: [assertDefined(ShowSiloProgressMappedMock.seasons.at(0))],
          isNoneAired: false,
        }),
      );
    });

    it('should not draw that nothing aired once every season is hidden', async () => {
      serveSiloHidingSeasonTwo();
      serveSiloProgress({
        ...ShowSiloProgressHiddenSeasonTwoResponseMock,
        seasons: [],
      });
      const { reads } = await renderReads(() =>
        siloRow({ row: { ...HIDING_ROW, total: 0, completed: 0 } }),
      );

      expect(reads.at(0)?.isNoneAired).toBe(true);
      await vi.waitFor(() => expect(reads.at(-1)?.isNoneAired).toBe(false));
    });

    it.each([
      ['first', () => failOnce(HIDE_PROGRESS_URL)],
      [
        'second',
        () =>
          serveTwoPages({
            url: HIDE_PROGRESS_URL,
            first: [],
            second: notFound,
          }),
      ],
    ])(
      "should draw the show's next episode once in view, when the hidden seasons list fails on its %s page",
      async (_, failList) => {
        failList();
        serveSiloProgress(ShowSiloProgressHiddenSeasonTwoResponseMock);
        const { reads } = await renderReads(siloRow);

        await vi.waitFor(() => expect(reads.at(-1)?.nextEpisode).toBeNull());
      },
    );

    it("should keep the row's next episode when the show's progress hides no season", async () => {
      serveSiloHidingSeasonTwo();
      serveSiloProgress(ShowSiloProgressResponseMock);

      const requests = await captureRequests(
        async () => {
          const { reads, waitForLateRequests } = await renderReads(siloRow);
          await waitForLateRequests();

          expect(reads.at(-1)?.nextEpisode).toEqual(SILO_WATCHED_PROGRESS.nextEpisode);
        },
        { pathIncludes: '/shows/silo/progress' },
      );

      expect(requests).toEqual(['GET /shows/silo/progress/watched']);
    });
  });

  describe('the cached flags', () => {
    it('should draw them, with their seasons as regions, when they match the row', async () => {
      expect(await readWithProgressCached(SILO_WATCHED_PROGRESS)).toEqual({
        ...OWN_DETAIL,
        segments: [
          ...Array.from({ length: 10 }, () => true),
          true,
          ...Array.from({ length: 6 }, () => false),
        ],
        regionSeasons: ShowSiloProgressMappedMock.seasons,
      });
    });

    it.each([
      {
        count: 'aired',
        total: SILO_WATCHED_PROGRESS.total + 1,
        completed: SILO_WATCHED_PROGRESS.completed,
      },
      {
        count: 'watched',
        total: SILO_WATCHED_PROGRESS.total,
        completed: SILO_WATCHED_PROGRESS.completed - 1,
      },
    ])(
      "should draw neither them nor regions when they disagree with the row's $count count",
      async ({ total, completed }) => {
        expect(
          await readWithProgressCached({
            ...SILO_WATCHED_PROGRESS,
            total,
            completed,
          }),
        ).toMatchObject({ segments: undefined, regionSeasons: undefined });
      },
    );

    it("should draw neither them nor regions when they match the row's counts but not its last watch", async () => {
      expect(
        await readWithProgressCached({
          ...SILO_WATCHED_PROGRESS,
          lastWatchedAt: new Date('2025-01-02T10:00:00Z'),
        }),
      ).toMatchObject({ segments: undefined, regionSeasons: undefined });
    });

    // The row's read keeps a last watch's seconds, the cached progress's only its minute.
    it.each([
      {
        case: 'the same minute',
        cached: '2024-12-27T19:40:00.000Z',
        lastWatchedAt: new Date('2024-12-27T19:40:28.000Z'),
      },
      { case: 'no last watch', cached: null, lastWatchedAt: null },
    ])(
      'should draw them when the row and the cached episodes were last watched at $case',
      async ({ cached, lastWatchedAt }) => {
        serveSiloProgress({
          ...ShowSiloProgressResponseMock,
          seasons: ShowSiloProgressResponseMock.seasons.map((season) => ({
            ...season,
            episodes: season.episodes.map((episode) => ({
              ...episode,
              last_watched_at: episode.completed ? cached : null,
            })),
          })),
        });

        const detail = await readWithProgressCached({
          ...SILO_WATCHED_PROGRESS,
          lastWatchedAt,
        });

        expect(detail?.segments).toHaveLength(17);
      },
    );

    // The show's own last watch is its highest-numbered watched episode's, which may not be the latest.
    it("should draw them when the row's last watch is the latest episode watch, the show's own older", async () => {
      serveSiloProgress({
        ...ShowSiloProgressResponseMock,
        last_watched_at: '2024-12-20T08:00:00.000Z',
      });

      const detail = await readWithProgressCached(SILO_WATCHED_PROGRESS);

      expect(detail?.segments).toHaveLength(17);
    });
  });
});
