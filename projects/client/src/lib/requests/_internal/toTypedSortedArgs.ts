import type { FilterParams } from '$lib/requests/models/FilterParams.ts';
import type { PaginationParams } from '$lib/requests/models/PaginationParams.ts';
import type { SortDirection } from '$lib/requests/models/SortDirection.ts';
import { LIST_PAGE_SIZE } from '$lib/utils/LIST_PAGE_SIZE.ts';

export type TypedSortedParams<T extends string> =
  & {
    type?: T;
    sortBy: string;
    sortHow: SortDirection;
  }
  & Partial<PaginationParams>
  & FilterParams;

export function toTypedSortedArgs<I extends object, T extends string>(
  ids: I,
  { type, sortBy, sortHow, page, limit = LIST_PAGE_SIZE, filter }:
    TypedSortedParams<T>,
) {
  return {
    params: {
      ...ids,
      type: type ?? 'all',
      sort_by: sortBy,
      sort_how: sortHow,
    },
    query: {
      extended: 'full,images,colors',
      page,
      limit,
      ...filter,
    },
  } as const;
}
