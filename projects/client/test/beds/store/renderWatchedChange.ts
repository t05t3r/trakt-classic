import type { SectionStatus } from '$lib/components/feedback/SectionStatus.ts';
import type { WatchedFilter } from '$lib/features/filters/stores/useWatchedFilter.ts';
import { nextOf } from '$test/beds/query/nextOf.ts';
import { useWaitForLateRequests } from '$test/beds/query/useWaitForLateRequests.ts';
import { collectStates } from '$test/beds/store/collectStates.ts';
import type { PagedItems } from '$test/beds/store/pagedItemsOf.ts';
import { renderStore } from '$test/beds/store/renderStore.ts';
import { statusOf } from '$test/beds/store/statusOf.ts';
import { BehaviorSubject, type Observable } from 'rxjs';

type Reading<T> = Observable<Readonly<{ status: SectionStatus<T> }>>;

type PagedItemsFn<V, T> = (
  values: Partial<V>,
  watched: Observable<WatchedFilter | null>,
) => PagedItems<Reading<T>>;

type Render = <S extends object & { history?: never }>(
  factory: () => S,
) => Promise<S>;

export async function renderWatchedChange<V, T>(
  items: PagedItemsFn<V, T>,
  render: Render = renderStore,
) {
  const watched = new BehaviorSubject<WatchedFilter | null>(null);
  const { reading, waitForLateRequests } = await render(() => ({
    ...items({}, watched).store(),
    waitForLateRequests: useWaitForLateRequests(),
  }));
  const statuses = collectStates(statusOf(reading));
  await nextOf(statusOf(reading), 'ready');

  return { watched, statuses, waitForLateRequests };
}
