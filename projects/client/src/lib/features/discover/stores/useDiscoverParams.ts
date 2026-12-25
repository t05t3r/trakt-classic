import type { EyeStates } from '$lib/features/filters/EYE_STATES.ts';
import {
  type EyeUpdate,
  useWatchedFilter,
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
import { firstValueFrom, map, type Observable } from 'rxjs';

export type DiscoverParams = PageParam & {
  states: Observable<EyeStates>;
  hidesWatched: Observable<boolean>;
  setStates(update: EyeUpdate): Promise<void>;
  setPeriod(period: DiscoverPeriod): Promise<void>;
};

export function useDiscoverParams(
  view: Observable<DiscoverView>,
): DiscoverParams {
  const { page, replacePage } = usePageParam();
  const { states, hidden, set: setStates } = useWatchedFilter({
    repaging: ['watched'],
  });

  return {
    page,
    replacePage,
    states,
    hidesWatched: hidden.pipe(map(({ watched }) => watched === 'hide')),
    setStates,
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
