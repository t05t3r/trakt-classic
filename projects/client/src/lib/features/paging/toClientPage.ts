import type { SectionStatus } from '$lib/components/feedback/SectionStatus.ts';
import { toPageCount } from '$lib/features/paging/_internal/toPageCount.ts';
import { toFirstCover } from '$lib/features/paging/toFirstCover.ts';
import type {
  PagedCard,
  PagedReading,
  PagedRow,
} from '$lib/features/paging/stores/usePagedItems.ts';
import type { ImageUrl } from '$lib/requests/models/ImageUrlSchema.ts';
import { isEmpty } from '$lib/utils/array/isEmpty.ts';

export type ToClientPageParams<T, E, C extends PagedCard> = {
  status: SectionStatus<ReadonlyArray<T>>;
  page: number;
  pageSize: number;
  toRow: (item: T) => PagedRow<E, C>;
  toCover: (item: T) => ImageUrl;
};

export function toClientPage<T, E, C extends PagedCard>(
  { status, page, pageSize, toRow, toCover }: ToClientPageParams<T, E, C>,
): PagedReading<E, C> {
  if (status.kind === 'loading' || status.kind === 'error') {
    return {
      status,
      isEmptiedByHide: false,
      pages: { current: page, total: undefined },
      itemCount: undefined,
      cover: undefined,
      entries: undefined,
      meta: undefined,
    };
  }

  const all = status.kind === 'ready' ? status.data : [];
  const items = all.slice((page - 1) * pageSize, page * pageSize);
  const rows = items.map(toRow);

  return {
    status: isEmpty(rows) ? { kind: 'empty' } : { kind: 'ready', data: rows },
    isEmptiedByHide: false,
    pages: { current: page, total: toPageCount(all.length, pageSize) },
    itemCount: all.length,
    cover: toFirstCover(items, toCover),
    entries: rows.map(({ entry }) => entry),
    meta: undefined,
  };
}
