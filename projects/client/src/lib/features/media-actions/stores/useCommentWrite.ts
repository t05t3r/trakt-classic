import * as m from '$lib/features/i18n/messages.ts';
import { useInvalidator } from '$lib/features/query/useInvalidator.ts';
import type { ApiParams } from '$lib/requests/api.ts';
import type { MediaComment } from '$lib/requests/models/MediaComment.ts';
import type { TitleAddress } from '$lib/requests/models/TitleAddress.ts';
import { COMMENT_REPLIES_KEY } from '$lib/requests/queries/comments/COMMENT_REPLIES_KEY.ts';
import { editCommentRequest } from '$lib/requests/queries/comments/editCommentRequest.ts';
import { MEDIA_COMMENTS_KEY } from '$lib/requests/queries/comments/MEDIA_COMMENTS_KEY.ts';
import { postCommentRequest } from '$lib/requests/queries/comments/postCommentRequest.ts';
import { replyCommentRequest } from '$lib/requests/queries/comments/replyCommentRequest.ts';
import type { CommentReplyParams } from '@trakt/api';
import { COMMENT_MIN_WORDS } from '../COMMENT_MIN_WORDS.ts';
import { getCommentInvalidations } from '../_internal/getCommentInvalidations.ts';
import type { WriteStatusWords } from '../WriteStatusWords.ts';
import { useFormWrite } from './useFormWrite.ts';

export type CommentWriteTarget =
  // `mediaId` is the Trakt id of the title itself, a season's or an episode's own.
  | { kind: 'post'; title: TitleAddress; mediaId: number }
  // The top comment, also for a reply to one of its replies.
  | { kind: 'reply'; comment: Pick<MediaComment, 'id' | 'replyCount'> }
  | { kind: 'edit'; comment: MediaComment };

export type CommentText = { text: string; isSpoiler: boolean };

const TOO_SHORT: WriteStatusWords = {
  422: () =>
    m.error_text_comment_too_short({ minimum: `${COMMENT_MIN_WORDS}` }),
};
const REPLY_WORDS: WriteStatusWords = {
  ...TOO_SHORT,
  404: m.error_text_comment_gone,
};

function toTitleRef(
  type: TitleAddress['type'],
  trakt: number,
): Partial<Record<TitleAddress['type'], { ids: { trakt: number } }>> {
  return { [type]: { ids: { trakt } } };
}

function requestWrite(
  target: CommentWriteTarget,
  body: CommentReplyParams,
  params: Pick<ApiParams, 'onResponse' | 'signal'>,
): Promise<MediaComment> {
  switch (target.kind) {
    case 'post':
      return postCommentRequest({
        body: { ...body, ...toTitleRef(target.title.type, target.mediaId) },
        ...params,
      });
    case 'reply':
      return replyCommentRequest({ id: target.comment.id, body, ...params });
    case 'edit': {
      const { id, gif } = target.comment;
      return editCommentRequest({
        id,
        body: gif ? { ...body, gif: { url: gif } } : body,
        ...params,
      });
    }
  }
}

// The text as sent, later than the version it was written over whatever the device's clock says.
const toSentEdit = (
  comment: MediaComment,
  { text, isSpoiler }: CommentText,
): MediaComment => ({
  ...comment,
  comment: text,
  isSpoiler,
  updatedAt: new Date(Math.max(Date.now(), comment.updatedAt.getTime() + 1)),
});

/**
 * Sends one form's comment, reply or edit, and gives the comment Trakt answers
 * with. The target is read at each send, but for its kind, one for the store's life.
 */
export function useCommentWrite(target: () => CommentWriteTarget) {
  const { isSending, failure, send: sendForm } = useFormWrite(
    target().kind === 'reply' ? REPLY_WORDS : TOO_SHORT,
  );
  const { invalidateAll, markStale, readAgain } = useInvalidator();

  const send = async (text: CommentText) => {
    const written = target();
    const body = { comment: text.text, spoiler: text.isSpoiler };
    const report = await sendForm((params) =>
      requestWrite(written, body, params)
    );
    if (!report.landed) return report;

    const { answer } = report;
    if (written.kind === 'edit') {
      return { ...report, answer: answer ?? toSentEdit(written.comment, text) };
    }
    if (written.kind === 'reply') {
      if (!answer) readAgain(COMMENT_REPLIES_KEY);
      return report;
    }

    // With no comment to show, the ones on screen are read again to bring it.
    const refresh = answer ? markStale : readAgain;
    refresh(MEDIA_COMMENTS_KEY);
    void invalidateAll([...getCommentInvalidations(written.title)]);
    return report;
  };

  return { isSending, failure, send };
}
