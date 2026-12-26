import type { CommentPageProps } from '$lib/sections/summary/CommentPageProps.ts';
import type { TitleCommentsProps } from './TitleCommentsProps.ts';

export type TitleCommentThreadProps =
  & Omit<TitleCommentsProps, 'address'>
  & Pick<CommentPageProps, 'comment' | 'currentId'>;
