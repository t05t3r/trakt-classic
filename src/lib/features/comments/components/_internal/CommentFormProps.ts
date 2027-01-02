import type { SectionStatus } from '#lib/components/feedback/SectionStatus.ts';
import type { CommentWriteTarget } from '#lib/features/media-actions/stores/useCommentWrite.ts';
import type { MediaComment } from '#lib/requests/models/MediaComment.ts';

type TargetOf<K extends CommentWriteTarget['kind']> = Extract<CommentWriteTarget, { kind: K }>;

export type CommentFormProps = {
  target:
    | TargetOf<'post'>
    | {
        kind: 'reply';
        // The one the form stands on, whose author the reply mentions.
        comment: MediaComment;
        // The one its thread belongs to, itself for a reply to a top comment.
        top: TargetOf<'reply'>['comment'];
      }
    | TargetOf<'edit'>;
  // The read of the comments a new one joins, which is tried again with it once it has failed.
  siblings?: SectionStatus<unknown>;
  // Called once what the form sent has landed, before the form closes.
  onsent?: () => void;
};
