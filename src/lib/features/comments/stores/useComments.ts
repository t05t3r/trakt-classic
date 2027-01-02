import type { SectionStatus } from '$lib/components/feedback/SectionStatus.ts';
import type { CommentLanguage } from '$lib/requests/models/CommentLanguage.ts';
import type { CommentSortType } from '$lib/requests/models/CommentSortType.ts';
import type { TitleAddress } from '$lib/requests/models/TitleAddress.ts';
import type { CommentsPage } from '$lib/requests/models/CommentsPage.ts';
import type { MediaComment } from '$lib/requests/models/MediaComment.ts';
import { mediaCommentsQuery } from '$lib/requests/queries/comments/mediaCommentsQuery.ts';
import { isEmpty } from '$lib/utils/array/isEmpty.ts';
import { fromRune } from '$lib/utils/store/fromRune.svelte.ts';
import {
  distinctUntilChanged,
  map,
  type Observable,
  scan,
  switchMap,
} from 'rxjs';
import { COMMENTS_PAGE_SIZE } from '../_internal/COMMENTS_PAGE_SIZE.ts';
import { writtenComments } from '../_internal/writtenComments.ts';
import { useFirstComments } from './_internal/useFirstComments.ts';
import { useShownComments } from './_internal/useShownComments.ts';

export type UseCommentsParams = {
  target: TitleAddress;
  sort: CommentSortType;
  language: CommentLanguage;
  // The most comments of a read to show, those just written aside.
  max: number;
  // Whether the title has no comments in any language, when none are read.
  hasNone: () => boolean;
};

type Comments = ReadonlyArray<MediaComment>;

const toStatus = (comments: Comments): SectionStatus<Comments> =>
  isEmpty(comments) ? { kind: 'empty' } : { kind: 'ready', data: comments };

// A page asked for before anything was written.
const NO_COMMENTS: CommentsPage = {
  entries: [],
  page: { type: 'infinite', current: 1 },
  askedAt: 0,
};

/**
 * A title's first comments. Those just written show without a read at none, and
 * stay over the first read once the title has some.
 */
export function useComments(
  { hasNone, max, ...params }: UseCommentsParams,
): Observable<SectionStatus<Comments>> {
  const shown$ = useShownComments(
    writtenComments.overTitle$(params.target),
    max,
  );
  const read$ = useFirstComments(
    mediaCommentsQuery({ ...params, limit: COMMENTS_PAGE_SIZE }),
    shown$,
  ).pipe(
    map((status) => status.kind === 'ready' ? toStatus(status.data) : status),
  );
  const writtenOnly$ = shown$.pipe(
    map((toShown) => toStatus(toShown(NO_COMMENTS).entries)),
  );

  return fromRune(hasNone).pipe(
    distinctUntilChanged(),
    switchMap((isNone) => isNone ? writtenOnly$ : read$),
    scan((shown, next) =>
      next.kind === 'loading' && shown.kind === 'ready' ? shown : next
    ),
  );
}
