import type {
  SortEntry,
  SortList,
  SortParam,
} from '$lib/features/view-params/stores/useSortParam.ts';
import type { SortDirection } from '$lib/requests/models/SortDirection.ts';
import { flipDirection } from '$lib/utils/sort/flipDirection.ts';

export type SortFacts = Readonly<{
  // The order on screen, not always the URL's.
  direction: SortDirection;
  // Off the key's own default direction.
  isReversed: boolean;
  // The sort a bare URL reads.
  isDefault: boolean;
  // The key has no other direction.
  isOneWay: boolean;
}>;

export function toSortFacts<K extends string>(
  { by, how }: SortParam<K>,
  sorts: SortList<SortEntry<K>>,
): SortFacts {
  const [fallback] = sorts;
  const entry = sorts.find((each) => each.by === by);
  const isReversed = entry !== undefined && entry.how !== how;

  return {
    direction: entry?.inverted ? flipDirection(how) : how,
    isReversed,
    isDefault: entry === fallback && !isReversed,
    isOneWay: entry?.oneWay === true,
  };
}
