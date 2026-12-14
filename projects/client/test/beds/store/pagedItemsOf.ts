import type { WatchedFilter } from '$lib/features/filters/stores/useWatchedFilter.ts';
import { valueObservable } from '$test/beds/store/valueObservable.ts';
import type { Observable } from 'rxjs';
import { type Mock, vi } from 'vitest';

type ReplacePage = (page: number) => void;

type PagedStore<V, R> = (props: {
  values: V;
  watched: Observable<WatchedFilter | null>;
  replacePage: ReplacePage;
}) => R;

export type PagedItems<R> = {
  store: () => { reading: R };
  replacePage: Mock<ReplacePage>;
};

export function pagedItemsOf<V, R>(useItems: PagedStore<V, R>, defaults: V) {
  return (
    values: Partial<V>,
    watched: Observable<WatchedFilter | null> = valueObservable(null),
  ): PagedItems<R> => {
    const replacePage = vi.fn<ReplacePage>();
    const store = () => ({
      reading: useItems({
        values: { ...defaults, ...values },
        watched,
        replacePage,
      }),
    });

    return { store, replacePage };
  };
}
