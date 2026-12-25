import type { SectionStatus } from '$lib/components/feedback/SectionStatus.ts';
import { toSectionStatus } from '$lib/features/query/toSectionStatus.ts';
import { useInfiniteQuery } from '$lib/features/query/useQuery.ts';
import { useViewParam } from '$lib/features/view-params/stores/useViewParam.ts';
import type { CommentSortType } from '$lib/requests/models/CommentSortType.ts';
import type { DirectCommentTarget } from '$lib/requests/models/DirectCommentTarget.ts';
import type { MediaComment } from '$lib/requests/models/MediaComment.ts';
import { mediaCommentsQuery } from '$lib/requests/queries/comments/mediaCommentsQuery.ts';
import { multicast } from '$lib/utils/store/multicast.ts';
import { WritableSubject } from '$lib/utils/store/WritableSubject.ts';
import {
  combineLatest,
  distinctUntilChanged,
  map,
  type Observable,
  switchMap,
  take,
} from 'rxjs';
import { COMMENTS_PAGE_SIZE } from '../_internal/COMMENTS_PAGE_SIZE.ts';
import {
  type CommentsReveal,
  revealComments,
} from '../_internal/revealComments.ts';

export type CommentsBlockSort = Extract<CommentSortType, 'likes' | 'newest'>;

const RECENT = 'recent';

// Only Recent reaches the URL, so a page's first pane never does.
const SPEC = {
  comments: { values: [RECENT], fallback: null },
};

type NextStepParams = {
  pages: ReadonlyArray<ReadonlyArray<MediaComment>>;
  step: number;
};

// A step past every loaded page reveals the next page once it loads.
function nextStep({ pages, step }: NextStepParams): number {
  const countAt = (opened: number) =>
    revealComments({ pages, step: opened, hasNextPage: false }).comments
      .length;
  const shown = countAt(step);
  const later = Array.from(
    { length: pages.length - step },
    (_, index) => step + 1 + index,
  );

  return later.find((opened) => countAt(opened) > shown) ?? pages.length + 1;
}

export function useComments(target: DirectCommentTarget): {
  sort: Observable<CommentsBlockSort>;
  select(sort: CommentsBlockSort): Promise<void>;
  status: Observable<SectionStatus<CommentsReveal>>;
  more(): void;
  less(): void;
} {
  const { values, set } = useViewParam(SPEC);
  const usePane = (sort: CommentsBlockSort) =>
    useInfiniteQuery(
      mediaCommentsQuery({
        target,
        sort,
        language: 'all',
        limit: COMMENTS_PAGE_SIZE,
      }),
    );
  const queries = { likes: usePane('likes'), newest: usePane('newest') };
  const step = new WritableSubject(0);

  const sort = values.pipe(
    map(({ comments }): CommentsBlockSort =>
      comments === RECENT ? 'newest' : 'likes'
    ),
    distinctUntilChanged(),
  );

  // Shared, so a later subscriber does not reset the step.
  const shown = sort.pipe(
    switchMap((key) => {
      // switchMap has left the old pane, so no reading pairs it with step 0.
      step.set(0);
      return combineLatest([queries[key], step]);
    }),
    multicast(),
  );

  return {
    sort,
    select: (key) => set({ comments: key === 'newest' ? RECENT : null }),
    status: shown.pipe(
      map(([result, opened]) =>
        toSectionStatus({
          result,
          select: ({ pages }) =>
            revealComments({
              pages: pages.map(({ entries }) => entries),
              step: opened,
              hasNextPage: result.hasNextPage,
            }),
          isEmpty: ({ comments }) => comments.length === 0,
        })
      ),
    ),
    more: () => {
      shown.pipe(take(1)).subscribe(([result, opened]) => {
        if (result.data === undefined) return;

        const pages = result.data.pages.map(({ entries }) => entries);
        const next = nextStep({ pages, step: opened });
        step.set(next);
        if (next <= pages.length) return;

        if (result.isFetchingNextPage) return;
        // Cancels a refetch of the loaded pages, which a joined call would leave with no next page.
        void result.fetchNextPage();
      });
    },
    less: () => step.set(0),
  };
}
