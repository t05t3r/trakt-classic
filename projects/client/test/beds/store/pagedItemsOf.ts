import type { EyeStates } from '$lib/features/filters/EYE_STATES.ts';
import type { WatchedFilter } from '$lib/features/filters/stores/useWatchedFilter.ts';
import { valueObservable } from '$test/beds/store/valueObservable.ts';
import { map, type Observable } from 'rxjs';
import { type Mock, vi } from 'vitest';

type ReplacePage = (page: number) => void;

type PagedStore<V, R> = (props: {
  values: V;
  states: Observable<EyeStates>;
  // Watched's own mode, for a store that reads no other state.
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
    states: Observable<EyeStates> = valueObservable({}),
  ): PagedItems<R> => {
    const replacePage = vi.fn<ReplacePage>();
    const store = () => ({
      reading: useItems({
        values: { ...defaults, ...values },
        states,
        watched: states.pipe(map(({ watched }) => watched ?? null)),
        replacePage,
      }),
    });

    return { store, replacePage };
  };
}
