import type { SectionStatus } from '$lib/components/feedback/SectionStatus.ts';
import { useHideCommentSpoilers } from '$lib/features/auth/stores/useHideCommentSpoilers.ts';
import { airedEpisodesOf } from '$lib/features/media-actions/airedEpisodesOf.ts';
import type { QuickActionsTarget } from '$lib/features/media-actions/components/QuickActionsProps.ts';
import { useWatchedState } from '$lib/features/media-actions/stores/useWatchedState.ts';
import { toWatchedProps } from '$lib/features/media-actions/toWatchedProps.ts';
import {
  isProgressComplete,
  type ProgressCount,
} from '$lib/utils/media/isProgressComplete.ts';
import {
  combineLatest,
  distinctUntilChanged,
  map,
  type Observable,
} from 'rxjs';

type Progress = Observable<SectionStatus<ProgressCount> | undefined>;

type CommentFactsParams = {
  // Read once, for its type and a movie's or an episode's plays.
  target: QuickActionsTarget;
  // The same Target as it changes, since a refetch can count more aired episodes.
  media: Observable<QuickActionsTarget>;
  // A show's or a season's; a movie or an episode reads the viewer's plays.
  progress: Progress;
};

export type CommentFacts = {
  // A show's or a season's; without it a card counts the author's plays.
  airedEpisodes?: number;
  isWatched: boolean;
  hidesSpoilers: boolean;
};

function toAiredEpisodes(media: QuickActionsTarget): number | undefined {
  return media.type === 'show' || media.type === 'season'
    ? airedEpisodesOf(media)
    : undefined;
}

function watchedStateOf(
  { target, progress }: CommentFactsParams,
): Observable<boolean> {
  if (target.type === 'movie' || target.type === 'episode') {
    return useWatchedState(toWatchedProps(target)).isWatched.pipe(
      map((isWatched) => isWatched ?? false),
    );
  }

  return progress.pipe(
    map((status) =>
      status?.kind === 'ready' && isProgressComplete(status.data)
    ),
  );
}

/**
 * What a comment's card needs of its title and its viewer, `undefined` until
 * the viewer's setting is known, so a hidden spoiler never shows before it blurs.
 */
export function useCommentFacts(
  params: CommentFactsParams,
): Observable<CommentFacts | undefined> {
  return combineLatest([
    useHideCommentSpoilers(),
    watchedStateOf(params).pipe(distinctUntilChanged()),
    params.media.pipe(map(toAiredEpisodes), distinctUntilChanged()),
  ]).pipe(
    map(([hidesSpoilers, isWatched, airedEpisodes]) =>
      hidesSpoilers === undefined
        ? undefined
        : { airedEpisodes, isWatched, hidesSpoilers }
    ),
  );
}
