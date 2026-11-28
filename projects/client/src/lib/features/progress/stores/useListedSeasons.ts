import type { SectionStatus } from '$lib/components/feedback/SectionStatus.ts';
import type { useHiddenSeasons } from '$lib/features/media-actions/stores/useHiddenSeasons.ts';
import {
  type MediaCard,
  toMediaCard,
} from '$lib/features/media-card/toMediaCard.ts';
import { toFailedStatus } from '$lib/features/query/toFailedStatus.ts';
import { toSectionStatus } from '$lib/features/query/toSectionStatus.ts';
import { useQuery } from '$lib/features/query/useQuery.ts';
import type { Season } from '$lib/requests/models/Season.ts';
import type {
  SeasonProgress,
  SeasonRef,
  ShowProgressDetail,
} from '$lib/requests/models/ShowProgressDetail.ts';
import type { ShowEntry } from '$lib/requests/models/ShowEntry.ts';
import { showProgressQuery } from '$lib/requests/queries/shows/showProgressQuery.ts';
import { showSeasonsQuery } from '$lib/requests/queries/shows/showSeasonsQuery.ts';
import { isEmpty } from '$lib/utils/array/isEmpty.ts';
import { indexByNumber } from '$lib/utils/media/indexByNumber.ts';
import type { QueryObserverResult } from '@tanstack/query-core';
import { combineLatest, type Observable, of } from 'rxjs';
import { distinctUntilChanged, map, switchMap } from 'rxjs/operators';

type SeasonProgressRow = {
  progress: SeasonProgress;
  target: MediaCard<'season'>['target'] | undefined;
};

export type ListedSeason = SeasonProgressRow & {
  isHidden: boolean;
  // Undefined until the season's ids load.
  hides: { season: SeasonRef; later: ReadonlyArray<SeasonRef> } | undefined;
};

type SeasonRowsStatus = SectionStatus<ReadonlyArray<SeasonProgressRow>>;

type ListedSeasonsStatus = SectionStatus<ReadonlyArray<ListedSeason>>;

type ListedSeasonsHidden = Pick<
  ReturnType<typeof useHiddenSeasons>,
  'hiddenSeasons' | 'unhiding'
>;

type ListedSeasonsOptions = {
  showsHidden$: Observable<boolean>;
  // The box's own store, so a write and the listing share one instance.
  hidden: ListedSeasonsHidden;
  // False reads only the cache, so an invalidation starts no read.
  enabled: Observable<boolean>;
};

// An item the entries do not list has no ids yet, so its row gets no Target.
function joinByNumber(
  { show, progress, entries }: {
    show: ShowEntry;
    progress: ReadonlyArray<SeasonProgress>;
    entries: ReadonlyArray<Season> | undefined;
  },
): ReadonlyArray<SeasonProgressRow> {
  const entryByNumber = indexByNumber(entries ?? []);

  return progress.map((item) => {
    const season = entryByNumber.get(item.number);

    return {
      progress: item,
      target: season && toMediaCard({ type: 'season', show, season }).target,
    };
  });
}

type RowsStatusParams = {
  show: ShowEntry;
  result: QueryObserverResult<ShowProgressDetail>;
  entries: QueryObserverResult<ReadonlyArray<Season>>;
  // The read's seasons that get a row.
  pick: (detail: ShowProgressDetail) => ReadonlyArray<SeasonProgress>;
  isRowsEmpty: (rows: ReadonlyArray<SeasonProgressRow>) => boolean;
};

// Without the seasons no row has a Target to act on, so their failure fails the rows.
function toRowsStatus(
  { show, result, entries, pick, isRowsEmpty }: RowsStatusParams,
): SeasonRowsStatus {
  const rows = toSectionStatus({
    result,
    select: (detail) =>
      joinByNumber({ show, progress: pick(detail), entries: entries.data }),
    isEmpty: isRowsEmpty,
  });

  return toFailedStatus([rows, toSectionStatus({ result: entries })]) ?? rows;
}

const toRef = ({ target }: SeasonProgressRow): SeasonRef | undefined =>
  target && { number: target.number, id: target.id };

type ListedSeasonsParams = {
  rows: ReadonlyArray<SeasonProgressRow>;
  // Every season, the hidden ones included, while they are shown; otherwise the ones whose unhide holds.
  withHidden: ReadonlyArray<SeasonProgressRow>;
  hiddenNumbers: ReadonlySet<number>;
  showsHidden: boolean;
};

function toListedSeasons(
  { rows, withHidden, hiddenNumbers, showsHidden }: ListedSeasonsParams,
): ReadonlyArray<ListedSeason> {
  const listedNumbers = new Set(rows.map(({ progress }) => progress.number));
  const isHidden = (row: SeasonProgressRow) =>
    hiddenNumbers.has(row.progress.number);
  const listed = [
    ...rows,
    ...withHidden.filter(({ progress }) => !listedNumbers.has(progress.number)),
  ]
    .filter((row) => showsHidden || !isHidden(row))
    .toSorted((a, b) => a.progress.number - b.progress.number);
  const shownRefs = listed
    .filter((row) => !isHidden(row))
    .map(toRef)
    .filter((ref) => ref !== undefined);

  return listed.map((row) => {
    const season = toRef(row);

    return {
      ...row,
      isHidden: isHidden(row),
      hides: season && {
        season,
        later: shownRefs.filter(({ number }) => number > season.number),
      },
    };
  });
}

type ListingParams = Omit<ListedSeasonsParams, 'rows' | 'withHidden'> & {
  rows: SeasonRowsStatus;
  withHidden: SeasonRowsStatus;
};

// Shown, the hidden seasons may still load or fail, so nothing listed is not yet empty.
function toListing(
  { rows, withHidden, showsHidden, ...params }: ListingParams,
): ListedSeasonsStatus {
  if (rows.kind !== 'ready') return rows;

  const listed = toListedSeasons({
    rows: rows.data,
    withHidden: withHidden.kind === 'ready' ? withHidden.data : [],
    showsHidden,
    ...params,
  });
  if (isEmpty(listed) && !showsHidden) return { kind: 'empty' };

  return { kind: 'ready', data: listed };
}

export function useListedSeasons(
  show$: Observable<ShowEntry>,
  { showsHidden$, hidden, enabled }: ListedSeasonsOptions,
): {
  seasons: Observable<ListedSeasonsStatus>;
  // The read of every season's wait and failure, while the hidden seasons are shown.
  hiddenRead: Observable<SectionStatus<unknown> | undefined>;
} {
  const readParams = combineLatest([show$, enabled]).pipe(
    map(([{ slug }, isEnabled]) => ({ slug, enabled: isEnabled })),
  );
  const progress = useQuery(
    readParams.pipe(map((params) => showProgressQuery(params))),
  );
  const entries = useQuery(
    readParams.pipe(map((params) => showSeasonsQuery(params))),
  );
  const everySeason = useQuery(
    combineLatest([show$, showsHidden$, enabled]).pipe(
      map(([{ slug }, isShown, isEnabled]) =>
        showProgressQuery({ slug, hidden: true, enabled: isShown && isEnabled })
      ),
    ),
  );

  const rows = combineLatest([show$, progress, entries]).pipe(
    map(([show, result, entriesResult]) =>
      toRowsStatus({
        show,
        result,
        entries: entriesResult,
        pick: ({ seasons }) => seasons,
        // A show whose every season is hidden still lists them, once they are shown.
        isRowsEmpty: (rows) =>
          isEmpty(rows) && isEmpty(result.data?.hiddenSeasons ?? []),
      })
    ),
  );

  const everySeasonRows = combineLatest([
    show$,
    everySeason,
    entries,
    showsHidden$,
    hidden.unhiding,
  ]).pipe(
    map(([show, result, entriesResult, isShown, held]) =>
      toRowsStatus({
        show,
        result,
        entries: entriesResult,
        pick: ({ seasons }) =>
          isShown
            ? seasons
            : seasons.filter(({ number }) =>
              held.some((season) => season.number === number)
            ),
        isRowsEmpty: isEmpty,
      })
    ),
  );

  // No read of every season while neither shown nor held by an unhide.
  const withHidden: Observable<SeasonRowsStatus> = combineLatest([
    showsHidden$,
    hidden.unhiding,
  ]).pipe(
    map(([isShown, held]) => isShown || !isEmpty(held)),
    distinctUntilChanged(),
    switchMap((isRead) =>
      isRead ? everySeasonRows : of({ kind: 'empty' as const })
    ),
  );

  return {
    seasons: combineLatest([
      rows,
      withHidden,
      hidden.hiddenSeasons,
      showsHidden$,
    ]).pipe(
      map(([rows, withHidden, hiddenSeasons, showsHidden]) =>
        toListing({
          rows,
          withHidden,
          hiddenNumbers: new Set(
            (hiddenSeasons ?? []).map(({ number }) => number),
          ),
          showsHidden,
        })
      ),
    ),
    // Not the rows' status: the list already shows a failed seasons read.
    hiddenRead: showsHidden$.pipe(
      distinctUntilChanged(),
      switchMap((isShown) =>
        isShown
          ? everySeason.pipe(map((result) => toSectionStatus({ result })))
          : of(undefined)
      ),
    ),
  };
}
