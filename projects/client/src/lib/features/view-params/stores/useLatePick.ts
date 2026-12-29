import { ANY_VALUE } from '$lib/features/view-params/ANY_VALUE.ts';
import { isShallowEqual } from '$lib/utils/object/isShallowEqual.ts';
import { fromRune } from '$lib/utils/store/fromRune.svelte.ts';
import {
  combineLatest,
  distinctUntilChanged,
  map,
  type Observable,
} from 'rxjs';
import { useViewParam } from './useViewParam.ts';

type Offer<K extends string> = Readonly<{
  keys: ReadonlyArray<K>;
  fallback: K;
}>;

type LatePick<K extends string> = Readonly<{ shown: K; isDefault: boolean }>;

type LatePickSpec<K extends string> = Readonly<{
  param: string;
  // Undefined until the data that holds the keys has landed.
  offer: () => Offer<K> | undefined;
}>;

function toPick<K extends string>(
  value: string | null | undefined,
  { keys, fallback }: Offer<K>,
): LatePick<K> {
  const shown = keys.find((key) => key === value) ?? fallback;

  return { shown, isDefault: shown === fallback };
}

export function useLatePick<K extends string>(
  { param, offer }: LatePickSpec<K>,
): {
  pick: Observable<LatePick<K> | undefined>;
  select(key: K): Promise<void>;
} {
  const { values, set } = useViewParam({ [param]: ANY_VALUE });

  return {
    pick: combineLatest([values, fromRune(offer)]).pipe(
      map(([params, offered]) => offered && toPick(params[param], offered)),
      distinctUntilChanged((a, b) =>
        a === b || (!!a && !!b && isShallowEqual(a, b))
      ),
    ),
    // The current default never reaches the URL.
    select: (key) => set({ [param]: key === offer()?.fallback ? null : key }),
  };
}
