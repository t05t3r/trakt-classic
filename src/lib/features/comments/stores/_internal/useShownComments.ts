import { withoutDeleted } from '#lib/features/comments/_internal/withoutDeleted.ts';
import { withWritten } from '#lib/features/comments/_internal/withWritten.ts';
import type { WrittenOverRead } from '#lib/features/comments/_internal/writtenComments.ts';
import { useDeletedComments } from '#lib/features/media-actions/stores/useDeletedComments.ts';
import type { CommentsPage } from '#lib/requests/models/CommentsPage.ts';
import type { MediaComment } from '#lib/requests/models/MediaComment.ts';
import type { Paginatable } from '#lib/requests/models/Paginatable.ts';
import { combineLatest, map, type Observable } from 'rxjs';

type ToShown = (page: CommentsPage) => Paginatable<MediaComment>;

/**
 * A read's page as it shows: with what the viewer wrote since, over any `max` of
 * the read's own, without what they deleted.
 */
export function useShownComments(
  written$: Observable<WrittenOverRead>,
  max?: number,
): Observable<ToShown> {
  return combineLatest([written$, useDeletedComments().isDeleted]).pipe(
    map(([writtenOver, isDeleted]) => (page) => {
      const { first, last } = writtenOver(page.askedAt);
      const isKept = ({ id }: MediaComment) => !isDeleted(id);

      const read = withoutDeleted(page, isDeleted);

      return withWritten(
        { ...read, entries: read.entries.slice(0, max) },
        {
          first: first.filter(isKept),
          last: last.filter(isKept),
        },
      );
    }),
  );
}
