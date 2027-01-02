import type { CommentFormTarget } from '$lib/features/comments/commentForms.ts';
import type { CommentFormProps } from './CommentFormProps.ts';

/** The form a target opens, by the comment it stands on. */
export function toFormTarget(
  target: CommentFormProps['target'],
): CommentFormTarget {
  return target.kind === 'post'
    ? { kind: 'post' }
    : { kind: target.kind, id: target.comment.id };
}
