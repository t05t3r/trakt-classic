import type { SectionStatus } from '#lib/components/feedback/SectionStatus.ts';
import { toPageCount } from '#lib/features/paging/_internal/toPageCount.ts';
import { toPageStatus } from '#lib/features/paging/_internal/toPageStatus.ts';
import { toFirstCover } from '#lib/features/paging/toFirstCover.ts';
import type {
  PagedCard,
  PagedReading,
  PagedRow,
} from '#lib/features/paging/stores/usePagedItems.ts';
import type { ImageUrl } from '#lib/requests/models/ImageUrlSchema.ts';

export type ToClientPageParams<T, E, C extends PagedCard> = {
  status: SectionStatus<ReadonlyArray<T>>;
  page: number;
  pageSize: number;
  toRow: (item: T) => PagedRow<E, C>;
  toCover: (item: T) => ImageUrl;
};

export function toClientPage<T, E, C extends PagedCard>({
  status,
  page,
  pageSize,
  toRow,
  toCover,
}: ToClientPageParams<T, E, C>): PagedReading<E, C> {
  const shown = toPageStatus({ status, page, pageSize });
  if (shown.kind === 'loading' || shown.kind === 'error') {
    return {
      status: shown,
      isEmptiedByHide: false,
      pages: { current: page, total: undefined },
      itemCount: undefined,
      cover: undefined,
      entries: undefined,
      meta: undefined,
    };
  }

  const itemCount = status.kind === 'ready' ? status.data.length : 0;
  const items = shown.kind === 'ready' ? shown.data : [];
  const rows = items.map(toRow);

  return {
    status: shown.kind === 'ready' ? { kind: 'ready', data: rows } : shown,
    isEmptiedByHide: false,
    pages: { current: page, total: toPageCount(itemCount, pageSize) },
    itemCount,
    cover: toFirstCover(items, toCover),
    entries: rows.map(({ entry }) => entry),
    meta: undefined,
  };
}
