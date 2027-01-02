import type { CommentPageProps } from '#lib/sections/summary/CommentPageProps.ts';
import type { TitleCommentsProps } from './TitleCommentsProps.ts';

export type TitleCommentThreadProps =
  & TitleCommentsProps
  & Pick<CommentPageProps, 'comment' | 'currentId'>;
