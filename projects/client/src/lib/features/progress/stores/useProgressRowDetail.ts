import type { NeverEmptyStatus } from '$lib/components/feedback/SectionStatus.ts';
import { useQuery } from '$lib/features/query/useQuery.ts';
import { useSnapshotStatus } from '$lib/features/query/useSnapshot.ts';
import type {
  SeasonProgress,
  ShowProgressDetail,
} from '$lib/requests/models/ShowProgressDetail.ts';
import type { ShowEntry } from '$lib/requests/models/ShowEntry.ts';
import { showProgressQuery } from '$lib/requests/queries/shows/showProgressQuery.ts';
import type { WatchedShowProgress } from '$lib/requests/queries/sync/watchedShowsProgressQuery.ts';
import { hiddenSeasonsQuery } from '$lib/requests/queries/users/hiddenSeasonsQuery.ts';
import { isEmpty } from '$lib/utils/array/isEmpty.ts';
import { getLatestDate } from '$lib/utils/date/getLatestDate.ts';
import { isSameMinute } from '$lib/utils/date/isSameMinute.ts';
import { combineLatest, type Observable } from 'rxjs';
import { distinctUntilChanged, map } from 'rxjs/operators';

type ProgressRowDetail =
  & Pick<WatchedShowProgress, 'nextEpisode' | 'lastWatchedAt'>
  & {
    // The episodes' watched flags, undefined unless the cached progress matches the row.
    segments: ReadonlyArray<boolean> | undefined;
    // Only flags that match the row line its seasons up with the bar.
    regionSeasons: ReadonlyArray<SeasonProgress> | undefined;
    isNoneAired: boolean;
  };

type ProgressRowDetailParams = {
  row$: Observable<WatchedShowProgress>;
  // False reads only what another read of the show cached.
  isInView$: Observable<boolean>;
};

type ShowIdsStatus = NeverEmptyStatus<ReadonlySet<number>>;

// Unknown, the row reads only the cache; failed, every show may hide a season.
function hidesSeasons(status: ShowIdsStatus, id: number): boolean {
  if (status.kind === 'loading') return false;
  if (status.kind === 'error') return true;

  return status.data.has(id);
}

function useHidesSeasons(show$: Observable<ShowEntry>): Observable<boolean> {
  const showIds = useSnapshotStatus(hiddenSeasonsQuery(), {
    select: (entries) => new Set(entries.map(({ showId }) => showId)),
  });

  return combineLatest([show$, showIds]).pipe(
    map(([{ id }, status]) => hidesSeasons(status, id)),
    distinctUntilChanged(),
  );
}

// The latest episode watch: the show's own last watch is its highest-numbered watched episode's.
const latestWatchAt = ({ seasons }: ShowProgressDetail): Date | null =>
  getLatestDate(seasons.map(({ lastWatchedAt }) => lastWatchedAt)) ?? null;

type SegmentsParams = {
  row: WatchedShowProgress;
  detail: ShowProgressDetail;
  isHiding: boolean;
};

// The cached flags miss a mark made while the box was closed, so they must match the row, to the minute.
function toSegments(
  { row, detail, isHiding }: SegmentsParams,
): ReadonlyArray<boolean> | undefined {
  const flags = detail.seasons.flatMap(({ episodes }) =>
    episodes.map(({ completed }) => completed)
  );
  const isCurrent = flags.length === row.total &&
    flags.filter(Boolean).length === row.completed &&
    (isHiding || isSameMinute(latestWatchAt(detail), row.lastWatchedAt));

  return isCurrent ? flags : undefined;
}

function toRowDetail(
  { row, detail }: {
    row: WatchedShowProgress;
    detail: ShowProgressDetail | undefined;
  },
): ProgressRowDetail {
  // The watched progress still counts a hidden season's watch and next episode, which the show's own read leaves out.
  const hiding = detail && !isEmpty(detail.hiddenSeasons) ? detail : undefined;
  const segments = detail &&
    toSegments({ row, detail, isHiding: hiding !== undefined });

  return {
    nextEpisode: hiding ? hiding.nextEpisode : row.nextEpisode,
    lastWatchedAt: hiding ? latestWatchAt(hiding) : row.lastWatchedAt,
    segments,
    regionSeasons: segments && detail?.seasons,
    isNoneAired: row.total === 0 && !hiding,
  };
}

// Reads the progress only in view and while the show may hide a season; otherwise only what another read cached.
export function useProgressRowDetail(
  { row$, isInView$ }: ProgressRowDetailParams,
): Observable<ProgressRowDetail> {
  const show$ = row$.pipe(map(({ show }) => show));
  const isRead = combineLatest([isInView$, useHidesSeasons(show$)]).pipe(
    map(([isInView, mayHideSeason]) => isInView && mayHideSeason),
  );
  const progress = useQuery(
    combineLatest([show$, isRead]).pipe(
      map(([{ slug }, isEnabled]) =>
        showProgressQuery({ slug, enabled: isEnabled })
      ),
    ),
  );

  return combineLatest([row$, progress]).pipe(
    map(([row, { data }]) => toRowDetail({ row, detail: data })),
  );
}
