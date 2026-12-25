import type { EyeStates } from '$lib/features/filters/EYE_STATES.ts';
import { setWatchedDroppingPage } from '$lib/features/filters/setWatchedDroppingPage.ts';
import {
  useWatchedFilter,
  type WatchedFilter,
} from '$lib/features/filters/stores/useWatchedFilter.ts';
import { pushKeepingSearch } from '$lib/features/view-params/pushKeepingSearch.ts';
import {
  type PageParam,
  usePageParam,
} from '$lib/features/view-params/stores/usePageParam.ts';
import type {
  DiscoverPeriod,
  DiscoverView,
} from '$lib/requests/models/DiscoverPeriod.ts';
import { UrlBuilder } from '$lib/utils/url/UrlBuilder.ts';
import { firstValueFrom, type Observable } from 'rxjs';

export type DiscoverParams = PageParam & {
  states: Observable<EyeStates>;
  // Watched's own mode, for the eye's menu.
  watched: Observable<WatchedFilter | null>;
  hidesWatched: Observable<boolean>;
  setWatched(filter: WatchedFilter | null): Promise<void>;
  setPeriod(period: DiscoverPeriod): Promise<void>;
};

export function useDiscoverParams(
  view: Observable<DiscoverView>,
): DiscoverParams {
  const { page, replacePage, withPageDropped } = usePageParam();
  const watched = useWatchedFilter();

  return {
    page,
    replacePage,
    states: watched.states,
    watched: watched.filter,
    hidesWatched: watched.hides,
    setWatched: (filter) =>
      setWatchedDroppingPage({ watched, withPageDropped, filter }),
    setPeriod: (period) =>
      pushKeepingSearch(async () => {
        const shown = await firstValueFrom(view);
        // Only the watched and favorited lists have a period to change.
        return 'period' in shown
          ? UrlBuilder.discoverList({ ...shown, period })
          : undefined;
      }),
  };
}
