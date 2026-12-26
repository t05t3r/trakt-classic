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
import { fromRune } from '$lib/utils/store/fromRune.svelte.ts';
import {
  combineLatest,
  distinctUntilChanged,
  map,
  type Observable,
} from 'rxjs';

type CommentFactsParams = {
  // One Target for the store's life, read as it changes: a refetch can count more aired episodes.
  media: () => QuickActionsTarget;
  // A show's or a season's; a movie or an episode reads the viewer's plays.
  progress: () => SectionStatus<ProgressCount> | undefined;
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
  { media, progress }: CommentFactsParams,
): Observable<boolean> {
  const target = media();
  if (target.type === 'movie' || target.type === 'episode') {
    return useWatchedState(toWatchedProps(target)).isWatched.pipe(
      map((isWatched) => isWatched ?? false),
    );
  }

  return fromRune(progress).pipe(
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
    fromRune(params.media).pipe(map(toAiredEpisodes), distinctUntilChanged()),
  ]).pipe(
    map(([hidesSpoilers, isWatched, airedEpisodes]) =>
      hidesSpoilers === undefined
        ? undefined
        : { airedEpisodes, isWatched, hidesSpoilers }
    ),
  );
}
