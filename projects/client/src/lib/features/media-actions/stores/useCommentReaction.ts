import { currentUserCommentReactionsQuery } from '$lib/features/auth/queries/currentUserCommentReactionsQuery.ts';
import { InvalidateAction } from '$lib/requests/models/InvalidateAction.ts';
import type { MediaComment } from '$lib/requests/models/MediaComment.ts';
import type { ReactionType } from '$lib/requests/models/ReactionType.ts';
import { addCommentReactionRequest } from '$lib/requests/queries/comments/addCommentReactionRequest.ts';
import { removeCommentReactionRequest } from '$lib/requests/queries/comments/removeCommentReactionRequest.ts';
import {
  combineLatest,
  distinctUntilChanged,
  firstValueFrom,
  map,
  type Observable,
} from 'rxjs';
import { reactionCounts } from '../_internal/reactionCounts.ts';
import { useOwnMark } from '../_internal/useOwnMark.ts';

type Reactions = MediaComment['reactions'];

export type CommentReactionStoreProps = {
  id: number;
  counts: Observable<Reactions>;
};

const isSameCounts = (previous: Reactions, next: Reactions) =>
  JSON.stringify(previous) === JSON.stringify(next);

export function useCommentReaction(
  { id, counts }: CommentReactionStoreProps,
) {
  const { value: reaction, isUpdating, isReadFailed, press } = useOwnMark({
    key: { action: 'reaction', targetKey: `${id}` },
    query: currentUserCommentReactionsQuery(),
    invalidation: InvalidateAction.Reacted,
    select: (own): ReactionType | null =>
      own.find((entry) => entry.id === id)?.type ?? null,
    fromOverride: (value) => typeof value === 'string' ? value : null,
  });

  const reactions = combineLatest([counts, reactionCounts.shownOf$]).pipe(
    map(([read, shownOf]) =>
      read.map(({ type, count }) => ({
        type,
        count: shownOf(`${id}:${type}`, count),
      }))
    ),
    distinctUntilChanged(isSameCounts),
  );

  // The viewer's own kind takes it back; another kind replaces it in one write.
  const react = (kind: ReactionType) =>
    press(async (current) => {
      const read = await firstValueFrom(counts);
      const stepOf = (type: ReactionType, by: 1 | -1) => ({
        key: `${id}:${type}` as const,
        read: read.find((entry) => entry.type === type)?.count ?? 0,
        by,
      });
      const leaving = current === null ? [] : [stepOf(current, -1)];

      if (kind === current) {
        return {
          value: null,
          task: (params) =>
            removeCommentReactionRequest({ id, type: kind, ...params }),
          step: () => reactionCounts.step(leaving),
        };
      }

      return {
        value: kind,
        task: (params) =>
          addCommentReactionRequest({ id, type: kind, ...params }),
        step: () => reactionCounts.step([stepOf(kind, 1), ...leaving]),
      };
    });

  return { reaction, reactions, isReadFailed, isUpdating, react };
}
