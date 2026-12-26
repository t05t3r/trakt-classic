import { LOADING_STATUS } from '$lib/components/feedback/LOADING_STATUS.ts';
import type { SectionStatus } from '$lib/components/feedback/SectionStatus.ts';
import type { CommentFacts } from './stores/useCommentFacts.ts';

// `T` is what the read shows: a list of comments, or one.
export type ShownComments<T> = Readonly<{ shown: T; facts: CommentFacts }>;

/**
 * A comments read with the facts its cards need. It loads until they are known,
 * so a hidden spoiler never shows before it blurs.
 */
export function withCommentFacts<T>(
  comments: SectionStatus<T>,
  facts: CommentFacts | undefined,
): SectionStatus<ShownComments<T>> {
  if (comments.kind !== 'ready') return comments;
  if (facts === undefined) return LOADING_STATUS;

  return { kind: 'ready', data: { shown: comments.data, facts } };
}
