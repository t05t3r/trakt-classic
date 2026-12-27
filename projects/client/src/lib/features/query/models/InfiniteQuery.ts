import type { CreateInfiniteQueryOptions } from '../QueryOptions.ts';
import type { InfiniteData } from '@tanstack/query-core';
import type { Paginatable } from '$lib/requests/models/Paginatable.ts';

export type InfiniteQuery<
  T,
  TPage extends Paginatable<T> = Paginatable<T>,
> = CreateInfiniteQueryOptions<
  TPage,
  Error,
  InfiniteData<TPage>,
  readonly unknown[],
  number
>;
