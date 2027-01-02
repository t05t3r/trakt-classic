import type { MediaComment } from '#lib/requests/models/MediaComment.ts';
import type {
  PageMeta,
  Paginatable,
} from '#lib/requests/models/Paginatable.ts';
import { isEmpty } from '#lib/utils/array/isEmpty.ts';

type LoweredParams = {
  meta: PageMeta;
  removed: number;
  isEmptied: boolean;
};

function toLoweredMeta({ meta, removed, isEmptied }: LoweredParams): PageMeta {
  if (meta.type !== 'paginated') return meta;

  return {
    ...meta,
    // A later page with nothing left is past the last.
    total: isEmptied && meta.current > 1 ? meta.current - 1 : meta.total,
    itemCount: meta.itemCount === undefined
      ? undefined
      : meta.itemCount - removed,
  };
}

/** A page of comments without the deleted ones, its counts lowered with them. */
export function withoutDeleted(
  { entries, page }: Paginatable<MediaComment>,
  isDeleted: (id: number) => boolean,
): Paginatable<MediaComment> {
  const shown = entries.filter(({ id }) => !isDeleted(id));
  const removed = entries.length - shown.length;

  return {
    entries: shown,
    page: toLoweredMeta({
      meta: page,
      removed,
      isEmptied: removed > 0 && isEmpty(shown),
    }),
  };
}
