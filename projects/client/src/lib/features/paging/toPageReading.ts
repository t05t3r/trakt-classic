import type { SectionStatus } from '$lib/components/feedback/SectionStatus.ts';
import { toSectionStatus } from '$lib/features/query/toSectionStatus.ts';
import type { Paginatable } from '$lib/requests/models/Paginatable.ts';
import {
  type PaginatedMeta,
  toPaginatedMeta,
} from '$lib/requests/models/toPaginatedMeta.ts';
import { isEmpty } from '$lib/utils/array/isEmpty.ts';
import type { QueryObserverResult } from '@tanstack/query-core';

export type PageReading<E> = Readonly<{
  status: SectionStatus<ReadonlyArray<E>>;
  pages: Readonly<{ current: number; total: number | undefined }>;
  // Unknown until the page lands.
  meta: PaginatedMeta | undefined;
}>;

type ToPageReadingParams<T, E> = {
  result: QueryObserverResult<T>;
  pageOf: (data: T) => Paginatable<E> | undefined;
  page: number;
};

export function toPageReading<T, E>(
  { result, pageOf, page }: ToPageReadingParams<T, E>,
): PageReading<E> {
  const landed = result.data && pageOf(result.data);
  const meta = toPaginatedMeta(landed?.page);

  return {
    status: toSectionStatus({
      result,
      select: () => landed?.entries ?? [],
      isEmpty,
    }),
    pages: { current: page, total: meta?.total },
    meta,
  };
}
