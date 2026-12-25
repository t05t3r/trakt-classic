import {
  type SortFacts,
  toSortFacts,
} from '$lib/features/view-params/toSortFacts.ts';
import type { SortDirection } from '$lib/requests/models/SortDirection.ts';
import { isShallowEqual } from '$lib/utils/object/isShallowEqual.ts';
import { DIRECTIONS } from '$lib/utils/sort/DIRECTIONS.ts';
import { flipDirection } from '$lib/utils/sort/flipDirection.ts';
import { distinctUntilChanged, map, type Observable } from 'rxjs';
import { useViewParam } from './useViewParam.ts';

export type SortParam<K extends string> = Readonly<{
  by: K;
  how: SortDirection;
}>;

// `how` is the URL's direction; an inverted sort orders the rows by the other one,
// and a one-way sort takes no other.
export type SortEntry<K extends string> =
  & SortParam<K>
  & Readonly<{ inverted?: true; oneWay?: true }>;

// Each key at its own default direction; the first is the default sort.
export type SortList<S extends SortEntry<string>> = readonly [
  S,
  ...ReadonlyArray<S>,
];

export type SortParamSpec<K extends string> = Readonly<{
  param: string;
  sorts: SortList<SortEntry<K>>;
}>;

const toValue = <K extends string>({ by, how }: SortParam<K>) => `${by},${how}`;

export function useSortParam<K extends string>(
  { param, sorts }: SortParamSpec<K>,
): {
  sort: Observable<SortParam<K>>;
  facts: Observable<SortFacts>;
  select(by: K): Promise<void>;
  reverse(): Promise<void>;
} {
  const [fallback] = sorts;
  const defaultOf = (by: K) =>
    sorts.find((each) => each.by === by)?.how ?? fallback.how;

  const all: ReadonlyArray<SortParam<K>> = sorts.flatMap((
    { by, how: own, oneWay },
  ) => (oneWay ? [own] : DIRECTIONS).map((how) => ({ by, how })));

  const accepted = all.map(toValue);

  const { values, set } = useViewParam({
    [param]: { values: accepted, fallback: toValue(fallback) },
  });

  const write = (next: SortParam<K>) => set({ [param]: toValue(next) });

  const toSort = (params: Readonly<Record<string, string>>) =>
    all.find((sort) => toValue(sort) === params[param]) ?? fallback;

  const sort = values.pipe(map(toSort), distinctUntilChanged());

  const facts = sort.pipe(
    map((shown) => toSortFacts(shown, sorts)),
    distinctUntilChanged(isShallowEqual),
  );

  return {
    sort,
    facts,
    select: (by) => write({ by, how: defaultOf(by) }),
    // Flips the sort as the sets before it leave it, not as the URL still reads.
    reverse: () =>
      set((params) => {
        const { by, how } = toSort(params);
        const flipped = toValue({ by, how: flipDirection(how) });
        return accepted.includes(flipped) ? { [param]: flipped } : {};
      }),
  };
}
