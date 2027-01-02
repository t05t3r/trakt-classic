import type { MediaComment } from '#lib/requests/models/MediaComment.ts';
import { replyCounts } from '#lib/features/comments/_internal/replyCounts.ts';
import { map, type Observable } from 'rxjs';

// The replies figure a comment shows, from its read's own count.
export const replyFigureOf = ({
  id,
  replyCount,
}: Pick<MediaComment, 'id' | 'replyCount'>): Observable<number> =>
  replyCounts.shownOf$.pipe(map((shownOf) => shownOf(id, replyCount)));
