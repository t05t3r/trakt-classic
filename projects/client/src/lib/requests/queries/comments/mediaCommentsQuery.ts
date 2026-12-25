import {
  type CommentsParams,
  defineCommentsQuery,
} from '$lib/requests/_internal/defineCommentsQuery.ts';
import { toShowPath } from '$lib/requests/_internal/toShowPath.ts';
import type { CommentLanguage } from '$lib/requests/models/CommentLanguage.ts';
import type { CommentSortType } from '$lib/requests/models/CommentSortType.ts';
import type { DirectCommentTarget } from '$lib/requests/models/DirectCommentTarget.ts';

type MediaCommentsParams = {
  target: DirectCommentTarget;
  sort: CommentSortType;
  language: CommentLanguage;
} & CommentsParams;

const toTitlePath = (target: DirectCommentTarget) =>
  target.type === 'movie'
    ? `/movies/${encodeURIComponent(target.slug)}`
    : toShowPath(target);

export const mediaCommentsQuery = defineCommentsQuery({
  key: 'mediaComments',
  toAddress: ({ target, sort, language }: MediaCommentsParams) => ({
    path: `${toTitlePath(target)}/comments/${sort}`,
    language: language === 'all' ? undefined : language,
  }),
});
