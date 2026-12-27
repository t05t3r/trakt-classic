import { useDeletedComments } from '$lib/features/media-actions/stores/useDeletedComments.ts';
import {
  type PageReading,
  toPageReading,
} from '$lib/features/paging/toPageReading.ts';
import { withPageClamp } from '$lib/features/paging/withPageClamp.ts';
import { useInfiniteQuery } from '$lib/features/query/useQuery.ts';
import { usePageParam } from '$lib/features/view-params/stores/usePageParam.ts';
import {
  type SortParam,
  useSortParam,
} from '$lib/features/view-params/stores/useSortParam.ts';
import type { SortFacts } from '$lib/features/view-params/toSortFacts.ts';
import type { CommentLanguage } from '$lib/requests/models/CommentLanguage.ts';
import type { MediaComment } from '$lib/requests/models/MediaComment.ts';
import type { TitleAddress } from '$lib/requests/models/TitleAddress.ts';
import { mediaCommentsQuery } from '$lib/requests/queries/comments/mediaCommentsQuery.ts';
import { combineLatest, map, type Observable } from 'rxjs';
import { COMMENTS_PAGE_SIZE } from '../_internal/COMMENTS_PAGE_SIZE.ts';
import { toCommentSortType } from '../_internal/toCommentSortType.ts';
import { withoutDeleted } from '../_internal/withoutDeleted.ts';
import { COMMENT_SORT, type CommentSortBy } from '../COMMENT_SORT.ts';
import { useCommentLanguage } from './useCommentLanguage.ts';

export type CommentsReadValues = Readonly<{
  sort: SortParam<CommentSortBy>;
  language: CommentLanguage;
  page: number;
}>;

export type CommentsReading = PageReading<MediaComment>;

/**
 * A title's comments page by page, in the URL's sort and in one Language for
 * its menu and its reads. A pick of either drops the page in the same replace.
 */
export function useCommentsPage(target: TitleAddress): {
  sort: Observable<SortParam<CommentSortBy>>;
  sortFacts: Observable<SortFacts>;
  language: Observable<CommentLanguage>;
  page: Observable<number>;
  selectSort(by: CommentSortBy): Promise<void>;
  reverseSort(): Promise<void>;
  selectLanguage(language: CommentLanguage): Promise<void>;
  read(values: CommentsReadValues): Observable<CommentsReading>;
} {
  const sorting = useSortParam<CommentSortBy>(COMMENT_SORT);
  const { language, select } = useCommentLanguage();
  const { page, replacePage, withPageDropped } = usePageParam();
  const { isDeleted } = useDeletedComments();

  return {
    sort: sorting.sort,
    sortFacts: sorting.facts,
    language,
    page,
    selectSort: (by) => withPageDropped(sorting.select(by)),
    reverseSort: () => withPageDropped(sorting.reverse()),
    selectLanguage: (next) => withPageDropped(select(next)),
    read: ({ sort, language, page }) =>
      withPageClamp({
        reading: combineLatest([
          useInfiniteQuery(mediaCommentsQuery({
            target,
            sort: toCommentSortType(sort),
            language,
            page,
            limit: COMMENTS_PAGE_SIZE,
          })),
          isDeleted,
        ]).pipe(
          map(([result, isDeleted]) =>
            toPageReading({
              result,
              pageOf: ({ pages }) => {
                const own = pages.at(0);
                return own && withoutDeleted(own, isDeleted);
              },
              page,
            })
          ),
        ),
        replacePage,
      }),
  };
}
