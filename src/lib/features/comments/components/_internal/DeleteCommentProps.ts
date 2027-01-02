import type { TitleAddress } from '#lib/requests/models/TitleAddress.ts';
import type { CommentCardProps } from './CommentCardProps.ts';

export type DeleteCommentProps =
  & Pick<CommentCardProps, 'comment' | 'remove'>
  & {
    // The title the comment is on.
    title: TitleAddress;
    // From the answer to the question until Trakt's.
    isLeaving: boolean;
  };
