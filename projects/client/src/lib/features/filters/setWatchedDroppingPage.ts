import type {
  useWatchedFilter,
  WatchedFilter,
} from '$lib/features/filters/stores/useWatchedFilter.ts';
import type { usePageParam } from '$lib/features/view-params/stores/usePageParam.ts';
import { firstValueFrom } from 'rxjs';

type SetWatchedDroppingPageParams = {
  watched: ReturnType<typeof useWatchedFilter>;
  withPageDropped: ReturnType<typeof usePageParam>['withPageDropped'];
  filter: WatchedFilter | null;
};

// Hiding changes which rows each page holds; a fade changes none.
export async function setWatchedDroppingPage(
  { watched, withPageDropped, filter }: SetWatchedDroppingPageParams,
): Promise<void> {
  const isHiding = await firstValueFrom(watched.hides);
  const write = watched.set(filter);

  return isHiding === (filter === 'hide') ? write : withPageDropped(write);
}
