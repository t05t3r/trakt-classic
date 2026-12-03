import { LOADING_STATUS } from '$lib/components/feedback/LOADING_STATUS.ts';
import type { SectionStatus } from '$lib/components/feedback/SectionStatus.ts';
import type { SeasonRef } from '$lib/requests/models/ShowProgressDetail.ts';
import { assertDefined } from '$lib/utils/assert/assertDefined.ts';
import { SILO_HIDDEN_SEASON } from '$mocks/data/media-actions/SILO_HIDDEN_SEASON.ts';
import { UNPLAYED_SILO_SEASON } from '$mocks/data/media-actions/UNPLAYED_SILO_SEASON.ts';
import { SILO_PROGRESS_URL } from '$mocks/data/shows/SILO_PROGRESS_URL.ts';
import { SILO_SEASONS_URL } from '$mocks/data/shows/SILO_SEASONS_URL.ts';
import { ShowSiloMappedMock } from '$mocks/data/summary/shows/silo/mapped/ShowSiloMappedMock.ts';
import { ShowSiloProgressMappedMock } from '$mocks/data/summary/shows/silo/mapped/ShowSiloProgressMappedMock.ts';
import { ShowSiloProgressHiddenSeasonTwoResponseMock } from '$mocks/data/summary/shows/silo/response/ShowSiloProgressHiddenSeasonTwoResponseMock.ts';
import { ShowSiloProgressResponseMock } from '$mocks/data/summary/shows/silo/response/ShowSiloProgressResponseMock.ts';
import { ShowSiloSeasonsResponseMock } from '$mocks/data/summary/shows/silo/response/ShowSiloSeasonsResponseMock.ts';
import { server } from '$mocks/server.ts';
import { serveSiloHidingSeasonTwo } from '$test/beds/progress/serveSiloHidingSeasonTwo.ts';
import { serveSiloProgress } from '$test/beds/progress/serveSiloProgress.ts';
import { nextOf } from '$test/beds/query/nextOf.ts';
import { useWaitForLateRequests } from '$test/beds/query/useWaitForLateRequests.ts';
import { useWaitForQueriesIdle } from '$test/beds/query/useWaitForQueriesIdle.ts';
import { captureRequests } from '$test/beds/request/captureRequests.ts';
import { failOnce } from '$test/beds/request/failOnce.ts';
import { holdRequest } from '$test/beds/request/holdRequest.ts';
import { collectDistinctStates } from '$test/beds/store/collectDistinctStates.ts';
import { readSettled } from '$test/beds/store/readSettled.ts';
import { renderReads } from '$test/beds/store/renderReads.ts';
import { renderStore } from '$test/beds/store/renderStore.ts';
import { valueObservable } from '$test/beds/store/valueObservable.ts';
import { useInvalidator } from '$lib/features/query/useInvalidator.ts';
import { InvalidateAction } from '$lib/requests/models/InvalidateAction.ts';
import type { ShowProgressResponse } from '@trakt/api';
import { http, HttpResponse } from 'msw';
import { BehaviorSubject, type Observable, type ObservedValueOf } from 'rxjs';
import { describe, expect, it } from 'vitest';
import { type ListedSeason, useListedSeasons } from './useListedSeasons.ts';

const [SEASON_ONE, SEASON_TWO] = ShowSiloProgressMappedMock.seasons;

const SEASON_ONE_REF = { number: 1, id: 257490 } satisfies SeasonRef;

const SEASON_THREE_REF = { number: 3, id: 456019 } satisfies SeasonRef;

type ListedSeasonsHidden = Parameters<typeof useListedSeasons>[1]['hidden'];

type HeldSeasons = ObservedValueOf<ListedSeasonsHidden['unhiding']>;

// The box's hidden seasons, stubbed, none of them held by an unhide.
const hiddenOf = (
  hiddenSeasons: ReadonlyArray<SeasonRef> = [],
): ListedSeasonsHidden => ({
  hiddenSeasons: valueObservable(hiddenSeasons),
  unhiding: valueObservable<HeldSeasons>([]),
});

const silo = (
  {
    showsHidden$ = valueObservable(false),
    hidden = hiddenOf(),
    enabled = valueObservable(true),
  }: {
    showsHidden$?: Observable<boolean>;
    hidden?: ListedSeasonsHidden;
    enabled?: Observable<boolean>;
  } = {},
) =>
  useListedSeasons(valueObservable(ShowSiloMappedMock), {
    showsHidden$,
    hidden,
    enabled,
  });

const readSiloSettled = () => readSettled(() => silo().seasons);

type ListedStatus = SectionStatus<ReadonlyArray<ListedSeason>> | undefined;

const listedOf = (status: ListedStatus) =>
  status?.kind === 'ready' ? status.data : [];

const numbersOf = (status: ListedStatus) =>
  listedOf(status).map(({ progress }) => progress.number);

const hiddenFlagsOf = (status: ListedStatus) =>
  listedOf(status).map(({ isHidden }) => isHidden);

const SEASON_TWO_RESPONSE = assertDefined(
  ShowSiloProgressResponseMock.seasons.at(1),
);

// Silo with its third season aired too.
const THREE_SEASONS = [
  ...ShowSiloProgressResponseMock.seasons,
  { ...SEASON_TWO_RESPONSE, number: 3 },
];

type SiloSeasonsServe = {
  base?: ShowProgressResponse;
  seasons: ShowProgressResponse['seasons'];
  hidden?: ReadonlyArray<number>;
};

// A read with `hidden=true` lists `seasons`; any other leaves out, and lists as hidden, the ones `hidden` names.
function serveSiloSeasons(
  {
    base = { ...ShowSiloProgressResponseMock, hidden_seasons: [] },
    seasons,
    hidden = [],
  }: SiloSeasonsServe,
) {
  server.use(
    http.get(SILO_PROGRESS_URL, ({ request }) => {
      const isEvery = new URL(request.url).searchParams.get('hidden') ===
        'true';

      return HttpResponse.json(
        isEvery ? { ...base, seasons } : {
          ...base,
          seasons: seasons.filter(({ number }) => !hidden.includes(number)),
          hidden_seasons: ShowSiloSeasonsResponseMock.filter(({ number }) =>
            hidden.includes(number)
          ),
        },
      );
    }),
  );
}

// The only season the show has, hidden.
const SEASON_TWO_ALONE: SiloSeasonsServe = {
  base: ShowSiloProgressHiddenSeasonTwoResponseMock,
  seasons: [SEASON_TWO_RESPONSE],
  hidden: [2],
};

describe('store: useListedSeasons', () => {
  it("should list each season's progress with its season Target", async () => {
    const status = await readSiloSettled();

    expect(status).toEqual({
      kind: 'ready',
      data: [
        {
          progress: SEASON_ONE,
          target: {
            type: 'season',
            id: 257490,
            title: 'Season 1 of Silo',
            number: 1,
            episodes: { count: 10, aired: 10 },
            airDate: new Date('2023-05-05T01:00:00.000Z'),
            show: { id: 180770, title: 'Silo', slug: 'silo' },
          },
          isHidden: false,
          hides: { season: SEASON_ONE_REF, later: [SILO_HIDDEN_SEASON] },
        },
        {
          progress: SEASON_TWO,
          target: UNPLAYED_SILO_SEASON,
          isHidden: false,
          hides: { season: SILO_HIDDEN_SEASON, later: [] },
        },
      ],
    });
  });

  it('should list the seasons with no Target and no hides while the seasons load', async () => {
    holdRequest({ method: 'get', url: SILO_SEASONS_URL });
    const { seasons } = await renderStore(silo);

    const ready = await nextOf(seasons, 'ready');

    expect(ready.data).toEqual([
      {
        progress: SEASON_ONE,
        target: undefined,
        isHidden: false,
        hides: undefined,
      },
      {
        progress: SEASON_TWO,
        target: undefined,
        isHidden: false,
        hides: undefined,
      },
    ]);
  });

  it('should read as an error when the seasons fail, then retry them', async () => {
    failOnce(SILO_SEASONS_URL);
    const { seasons, waitForQueriesIdle } = await renderStore(() => ({
      seasons: silo().seasons,
      waitForQueriesIdle: useWaitForQueriesIdle(),
    }));
    const reads = collectDistinctStates(seasons);

    const failed = await nextOf(seasons, 'error');
    failed.retry();
    await waitForQueriesIdle();

    expect(reads.at(-1)).toMatchObject({
      kind: 'ready',
      data: [{ target: { number: 1 } }, { target: { number: 2 } }],
    });
  });

  it('should give no Target to a season the seasons do not list', async () => {
    server.use(
      http.get(SILO_SEASONS_URL, () =>
        HttpResponse.json(
          ShowSiloSeasonsResponseMock.filter(({ number }) => number === 1),
        )),
    );

    const status = await readSiloSettled();

    expect(status).toMatchObject({
      kind: 'ready',
      data: [
        { progress: SEASON_ONE, target: { id: 257490 } },
        { progress: SEASON_TWO, target: undefined },
      ],
    });
  });

  it('should list the seasons with no Target when the seasons answer no body', async () => {
    server.use(
      http.get(SILO_SEASONS_URL, () => new HttpResponse(null, { status: 204 })),
    );

    const status = await readSiloSettled();

    expect(status).toEqual({
      kind: 'ready',
      data: [
        {
          progress: SEASON_ONE,
          target: undefined,
          isHidden: false,
          hides: undefined,
        },
        {
          progress: SEASON_TWO,
          target: undefined,
          isHidden: false,
          hides: undefined,
        },
      ],
    });
  });

  it('should read as empty when the progress lists no season', async () => {
    serveSiloProgress({ ...ShowSiloProgressResponseMock, seasons: [] });

    const status = await readSiloSettled();

    expect(status).toEqual({ kind: 'empty' });
  });

  it('should read as an error when the progress fails, then retry it', async () => {
    failOnce(SILO_PROGRESS_URL);
    const { seasons } = await renderStore(silo);

    const failed = await nextOf(seasons, 'error');
    failed.retry();
    const ready = await nextOf(seasons, 'ready');

    expect(ready.data.map(({ progress }) => progress)).toEqual([
      SEASON_ONE,
      SEASON_TWO,
    ]);
  });

  it('should send no request before a subscription', async () => {
    const requests = await captureRequests(async () => {
      const { waitForLateRequests } = await renderStore(() => {
        silo();

        return { waitForLateRequests: useWaitForLateRequests() };
      });
      await waitForLateRequests();
    }, { pathIncludes: '/shows/silo' });

    expect(requests).toEqual([]);
  });

  it('should start no read on an invalidation while it is not enabled', async () => {
    const enabled = new BehaviorSubject(true);
    const { seasons, hiddenRead, invalidate, waitForLateRequests } =
      await renderStore(() => ({
        ...silo({ showsHidden$: valueObservable(true), enabled }),
        waitForLateRequests: useWaitForLateRequests(),
        ...useInvalidator(),
      }));
    collectDistinctStates(seasons);
    collectDistinctStates(hiddenRead);
    await waitForLateRequests();
    enabled.next(false);

    const requests = await captureRequests(async () => {
      await invalidate(InvalidateAction.MarkAsWatched('episode'));
      await waitForLateRequests();
    }, { pathIncludes: '/shows/silo' });

    expect(requests).toEqual([]);
  });

  it('should leave a hidden season out while the hidden seasons are not shown', async () => {
    serveSiloSeasons({ seasons: THREE_SEASONS });

    const status = await readSettled(() =>
      silo({ hidden: hiddenOf([SILO_HIDDEN_SEASON]) }).seasons
    );

    expect(numbersOf(status)).toEqual([1, 3]);
  });

  it('should add the hidden seasons in their place, marked, while they are shown', async () => {
    serveSiloSeasons({ seasons: THREE_SEASONS, hidden: [2] });

    const status = await readSettled(() =>
      silo({
        showsHidden$: valueObservable(true),
        hidden: hiddenOf([SILO_HIDDEN_SEASON]),
      }).seasons
    );

    expect(numbersOf(status)).toEqual([1, 2, 3]);
    expect(hiddenFlagsOf(status)).toEqual([false, true, false]);
  });

  it('should add a season the read leaves out but that is no longer hidden, in its place, while the hidden seasons are not shown', async () => {
    serveSiloSeasons({ seasons: THREE_SEASONS, hidden: [2] });
    const showsHidden$ = new BehaviorSubject(true);
    const hiddenSeasons = new BehaviorSubject<ReadonlyArray<SeasonRef>>([
      SILO_HIDDEN_SEASON,
    ]);
    const unhiding = new BehaviorSubject<HeldSeasons>([]);
    const { seasons, waitForQueriesIdle } = await renderStore(() => ({
      seasons: silo({ showsHidden$, hidden: { hiddenSeasons, unhiding } })
        .seasons,
      waitForQueriesIdle: useWaitForQueriesIdle(),
    }));
    const reads = collectDistinctStates(seasons);
    await waitForQueriesIdle();

    unhiding.next([SILO_HIDDEN_SEASON]);
    hiddenSeasons.next([]);
    showsHidden$.next(false);

    const status = reads.at(-1);
    expect(numbersOf(status)).toEqual([1, 2, 3]);
    expect(hiddenFlagsOf(status)).toEqual([false, false, false]);
  });

  it('should hide a season with the later shown ones, skipping a hidden one', async () => {
    serveSiloSeasons({ seasons: THREE_SEASONS });

    const status = await readSettled(() =>
      silo({ hidden: hiddenOf([SILO_HIDDEN_SEASON]) }).seasons
    );

    const listed = listedOf(status);
    expect(listed.at(0)?.hides).toEqual({
      season: SEASON_ONE_REF,
      later: [SEASON_THREE_REF],
    });
    expect(listed.at(1)?.hides).toEqual({
      season: SEASON_THREE_REF,
      later: [],
    });
  });

  it('should send no hidden=true read while the hidden seasons are not shown, then list them, marked, from one once shown', async () => {
    const hiddenReads = serveSiloHidingSeasonTwo();
    const showsHidden$ = new BehaviorSubject(false);
    const { seasons, hiddenRead, waitForLateRequests, waitForQueriesIdle } =
      await renderStore(() => ({
        ...silo({ showsHidden$, hidden: hiddenOf([SILO_HIDDEN_SEASON]) }),
        waitForLateRequests: useWaitForLateRequests(),
        waitForQueriesIdle: useWaitForQueriesIdle(),
      }));
    const reads = collectDistinctStates(seasons);
    const hiddenReadsSeen = collectDistinctStates(hiddenRead);
    await waitForLateRequests();
    const whileNotShown = [...hiddenReads];
    const hiddenReadWhileNotShown = hiddenReadsSeen.at(-1);

    showsHidden$.next(true);
    await waitForQueriesIdle();

    expect(whileNotShown).not.toContain('true');
    expect(hiddenReadWhileNotShown).toBeUndefined();
    expect(hiddenReads).toContain('true');
    const status = reads.at(-1);
    expect(numbersOf(status)).toEqual([1, 2]);
    expect(hiddenFlagsOf(status)).toEqual([false, true]);
  });

  it('should list every season, the hidden ones included, once they are shown', async () => {
    serveSiloHidingSeasonTwo();

    const status = await readSettled(() =>
      silo({
        showsHidden$: valueObservable(true),
        hidden: hiddenOf([SILO_HIDDEN_SEASON]),
      }).seasons
    );

    expect(status).toEqual({
      kind: 'ready',
      data: [
        {
          progress: SEASON_ONE,
          target: expect.objectContaining({ number: 1 }),
          isHidden: false,
          hides: { season: SEASON_ONE_REF, later: [] },
        },
        {
          progress: SEASON_TWO,
          target: UNPLAYED_SILO_SEASON,
          isHidden: true,
          hides: { season: SILO_HIDDEN_SEASON, later: [] },
        },
      ],
    });
  });

  it('should leave a failure of the seasons to the list, reading the shown hidden seasons as ready', async () => {
    serveSiloHidingSeasonTwo();
    failOnce(SILO_SEASONS_URL);

    const status = await readSettled(() =>
      silo({
        showsHidden$: valueObservable(true),
        hidden: hiddenOf([SILO_HIDDEN_SEASON]),
      }).hiddenRead
    );

    expect(status?.kind).toBe('ready');
  });

  it('should read the shown hidden seasons as an error when every season fails, still listing the shown seasons', async () => {
    serveSiloHidingSeasonTwo();
    const showsHidden$ = new BehaviorSubject(false);
    const { seasons, hiddenRead, waitForQueriesIdle } = await renderStore(
      () => ({
        ...silo({ showsHidden$, hidden: hiddenOf([SILO_HIDDEN_SEASON]) }),
        waitForQueriesIdle: useWaitForQueriesIdle(),
      }),
    );
    const reads = collectDistinctStates(seasons);
    const hiddenReads = collectDistinctStates(hiddenRead);
    await waitForQueriesIdle();
    failOnce(SILO_PROGRESS_URL);

    showsHidden$.next(true);
    await waitForQueriesIdle();

    expect(hiddenReads.at(-1)).toEqual({
      kind: 'error',
      retry: expect.any(Function),
    });
    expect(numbersOf(reads.at(-1))).toEqual([1]);
  });

  it('should list the held seasons from the cached read, sending no request, once the hidden ones are no longer shown', async () => {
    serveSiloHidingSeasonTwo();
    const showsHidden$ = new BehaviorSubject(true);
    const hiddenSeasons = new BehaviorSubject<ReadonlyArray<SeasonRef>>([
      SILO_HIDDEN_SEASON,
    ]);
    const unhiding = new BehaviorSubject<HeldSeasons>([]);
    const { reads, waitForLateRequests } = await renderReads(() =>
      silo({ showsHidden$, hidden: { hiddenSeasons, unhiding } }).seasons
    );
    await waitForLateRequests();

    const requests = await captureRequests(async () => {
      unhiding.next([SILO_HIDDEN_SEASON]);
      hiddenSeasons.next([]);
      showsHidden$.next(false);
      await waitForLateRequests();
    }, { pathIncludes: '/shows/silo' });

    expect(requests).toEqual([]);
    expect(reads.at(-1)).toMatchObject({
      kind: 'ready',
      data: [
        { progress: SEASON_ONE },
        { progress: SEASON_TWO, target: UNPLAYED_SILO_SEASON, isHidden: false },
      ],
    });
  });

  it('should read as empty while every season is hidden, and list them once shown', async () => {
    serveSiloSeasons(SEASON_TWO_ALONE);
    const showsHidden$ = new BehaviorSubject(false);
    const { seasons, waitForQueriesIdle } = await renderStore(() => ({
      seasons: silo({ showsHidden$, hidden: hiddenOf([SILO_HIDDEN_SEASON]) })
        .seasons,
      waitForQueriesIdle: useWaitForQueriesIdle(),
    }));
    const reads = collectDistinctStates(seasons);
    await waitForQueriesIdle();
    const whileNotShown = reads.at(-1);

    showsHidden$.next(true);
    await waitForQueriesIdle();

    expect(whileNotShown).toEqual({ kind: 'empty' });
    expect(reads.at(-1)).toMatchObject({
      kind: 'ready',
      data: [{ progress: SEASON_TWO, isHidden: true }],
    });
  });

  it('should list none, not read as empty, while every season is hidden and the hidden seasons, shown, still load', async () => {
    serveSiloSeasons(SEASON_TWO_ALONE);
    const showsHidden$ = new BehaviorSubject(false);
    const { seasons, waitForQueriesIdle } = await renderStore(() => ({
      seasons: silo({ showsHidden$, hidden: hiddenOf([SILO_HIDDEN_SEASON]) })
        .seasons,
      waitForQueriesIdle: useWaitForQueriesIdle(),
    }));
    const reads = collectDistinctStates(seasons);
    await waitForQueriesIdle();
    const read = holdRequest({ method: 'get', url: SILO_PROGRESS_URL });

    showsHidden$.next(true);
    await read.requested;

    expect(reads.at(-1)).toEqual({ kind: 'ready', data: [] });
    read.release();
  });

  it('should wait for the hidden seasons, listing the shown ones meanwhile', async () => {
    serveSiloHidingSeasonTwo();
    const showsHidden$ = new BehaviorSubject(false);
    const { seasons, hiddenRead, waitForQueriesIdle } = await renderStore(
      () => ({
        ...silo({ showsHidden$, hidden: hiddenOf([SILO_HIDDEN_SEASON]) }),
        waitForQueriesIdle: useWaitForQueriesIdle(),
      }),
    );
    const reads = collectDistinctStates(seasons);
    const hiddenReads = collectDistinctStates(hiddenRead);
    await waitForQueriesIdle();
    const read = holdRequest({ method: 'get', url: SILO_PROGRESS_URL });

    showsHidden$.next(true);
    await read.requested;
    const hiddenReadWhileLoading = hiddenReads.at(-1);
    const listedWhileLoading = numbersOf(reads.at(-1));
    read.release();
    await waitForQueriesIdle();

    expect(hiddenReadWhileLoading).toEqual(LOADING_STATUS);
    expect(listedWhileLoading).toEqual([1]);
    expect(numbersOf(reads.at(-1))).toEqual([1, 2]);
    expect(hiddenReads.at(-1)?.kind).toBe('ready');
  });
});
