import type { SectionStatus } from '$lib/components/feedback/SectionStatus.ts';
import type { CommentLanguage } from '$lib/requests/models/CommentLanguage.ts';
import type { CommentSortType } from '$lib/requests/models/CommentSortType.ts';
import type { DirectCommentTarget } from '$lib/requests/models/DirectCommentTarget.ts';
import type { MediaComment } from '$lib/requests/models/MediaComment.ts';
import { mediaCommentsQuery } from '$lib/requests/queries/comments/mediaCommentsQuery.ts';
import type { Observable } from 'rxjs';
import { COMMENTS_PAGE_SIZE } from '../_internal/COMMENTS_PAGE_SIZE.ts';
import { useFirstComments } from './_internal/useFirstComments.ts';

export type UseCommentsParams = {
  target: DirectCommentTarget;
  sort: CommentSortType;
  language: CommentLanguage;
};

export function useComments(
  params: UseCommentsParams,
): Observable<SectionStatus<ReadonlyArray<MediaComment>>> {
  return useFirstComments(
    mediaCommentsQuery({ ...params, limit: COMMENTS_PAGE_SIZE }),
  );
}
