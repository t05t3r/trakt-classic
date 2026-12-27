import {
  type CommentsParams,
  defineCommentsQuery,
} from '$lib/requests/_internal/defineCommentsQuery.ts';
import { toTitlePath } from '$lib/requests/_internal/toTitlePath.ts';
import type { CommentLanguage } from '$lib/requests/models/CommentLanguage.ts';
import type { CommentSortType } from '$lib/requests/models/CommentSortType.ts';
import type { TitleAddress } from '$lib/requests/models/TitleAddress.ts';

type MediaCommentsParams = {
  target: TitleAddress;
  sort: CommentSortType;
  language: CommentLanguage;
} & CommentsParams;

export const mediaCommentsQuery = defineCommentsQuery({
  key: 'mediaComments',
  toAddress: ({ target, sort, language }: MediaCommentsParams) => ({
    path: `${toTitlePath(target)}/comments/${sort}`,
    language: language === 'all' ? undefined : language,
  }),
});
