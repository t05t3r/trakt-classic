import type { EyeStates } from '$lib/features/filters/EYE_STATES.ts';
import { valueObservable } from '$test/beds/store/valueObservable.ts';
import type { Observable } from 'rxjs';
import { type Mock, vi } from 'vitest';

type ReplacePage = (page: number) => void;

type PagedStore<V, R> = (props: {
  values: V;
  states: Observable<EyeStates>;
  replacePage: ReplacePage;
}) => R;

export type PagedItems<R> = {
  store: () => { reading: R };
  replacePage: Mock<ReplacePage>;
};

export function pagedItemsOf<V, R>(
  useItems: PagedStore<V, R>,
  defaults: NoInfer<V>,
) {
  return (
    values: Partial<V>,
    states: Observable<EyeStates> = valueObservable({}),
  ): PagedItems<R> => {
    const replacePage = vi.fn<ReplacePage>();
    const store = () => ({
      reading: useItems({
        values: { ...defaults, ...values },
        states,
        replacePage,
      }),
    });

    return { store, replacePage };
  };
}
