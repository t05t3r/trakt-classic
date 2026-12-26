import { useViewParam } from '$lib/features/view-params/stores/useViewParam.ts';
import type { CommentSortType } from '$lib/requests/models/CommentSortType.ts';
import { map, type Observable } from 'rxjs';

export type CommentsFilter = Extract<CommentSortType, 'likes' | 'newest'>;

const RECENT = 'recent';

// Only Recent reaches the URL, so the block's first order never does.
const SPEC = {
  comments: { values: [RECENT], fallback: null },
};

export function useCommentsFilter(): {
  filter: Observable<CommentsFilter>;
  select(filter: CommentsFilter): Promise<void>;
} {
  const { values, set } = useViewParam(SPEC);

  return {
    filter: values.pipe(
      map(({ comments }) => comments === RECENT ? 'newest' : 'likes'),
    ),
    select: (filter) => set({ comments: filter === 'newest' ? RECENT : null }),
  };
}
