import { LOADING_STATUS } from '$lib/components/feedback/LOADING_STATUS.ts';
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
  const total = toPageCount(all.length, pageSize);
  const items = all.slice((page - 1) * pageSize, page * pageSize);
  const rows = items.map(toRow);
  const landed = isEmpty(rows)
    ? { kind: 'empty' } as const
    : { kind: 'ready', data: rows } as const;

  return {
    // Past the last page the clamp's replace is on its way, so its empty answer is no reading.
    status: page > total ? LOADING_STATUS : landed,
    isEmptiedByHide: false,
    pages: { current: page, total },
    itemCount: all.length,
    cover: toFirstCover(items, toCover),
    entries: rows.map(({ entry }) => entry),
    meta: undefined,
  };
}
