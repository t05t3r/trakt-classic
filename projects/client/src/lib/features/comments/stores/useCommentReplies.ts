import type { SectionStatus } from '$lib/components/feedback/SectionStatus.ts';
import type { MediaComment } from '$lib/requests/models/MediaComment.ts';
import { commentRepliesQuery } from '$lib/requests/queries/comments/commentRepliesQuery.ts';
import type { Observable } from 'rxjs';
import { useFirstComments } from './_internal/useFirstComments.ts';
import { REPLIES_LIMIT } from './REPLIES_LIMIT.ts';

export function useCommentReplies(
  id: number,
): Observable<SectionStatus<ReadonlyArray<MediaComment>>> {
  return useFirstComments(commentRepliesQuery({ id, limit: REPLIES_LIMIT }));
}
