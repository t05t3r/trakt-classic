import type { UserSettings } from '#lib/features/auth/queries/currentUserSettingsQuery.ts';
import { useUser } from '#lib/features/auth/stores/useUser.ts';
import {
  type CommentText,
  type CommentWriteTarget,
  useCommentWrite,
} from '#lib/features/media-actions/stores/useCommentWrite.ts';
import type { MediaComment } from '#lib/requests/models/MediaComment.ts';
import { firstValueFrom } from 'rxjs';
import { replyCounts } from '../_internal/replyCounts.ts';
import { writtenComments } from '../_internal/writtenComments.ts';

// Trakt's answer names its author by slug and username alone.
function withAuthor(
  comment: MediaComment,
  viewer: UserSettings | undefined,
): MediaComment {
  if (!viewer) return comment;

  const { name, avatar, isVip, isDirector } = viewer;
  return {
    ...comment,
    user: { ...comment.user, name, avatar, isVip, isDirector },
  };
}

function showWritten(
  target: CommentWriteTarget,
  answer: MediaComment | undefined,
): void {
  if (target.kind === 'reply') {
    const { id, replyCount } = target.comment;
    // Trakt has the reply, also when its answer could not be read.
    replyCounts.step([{ key: id, read: replyCount, by: 1 }]);
    if (answer) writtenComments.addReply(id, answer);
    return;
  }

  if (!answer) return;
  if (target.kind === 'post') writtenComments.addPost(target.title, answer);
  else writtenComments.addEdit(answer);
}

/** The write of one form, which shows over every read once Trakt has accepted. */
export function useWrittenComment(target: () => CommentWriteTarget) {
  const { settings } = useUser();
  const { isSending, failure, send: sendText } = useCommentWrite(target);

  const write = async (written: CommentWriteTarget, text: CommentText) => {
    const report = await sendText(text);
    if (!report.landed) return report;

    const { answer } = report;
    const viewer = await firstValueFrom(settings);
    showWritten(written, answer && withAuthor(answer, viewer));
    return report;
  };

  const send = (text: CommentText) => {
    // Read at the press: by the answer the page may show a newer count.
    const written = target();
    if (written.kind !== 'edit') return write(written, text);

    return writtenComments.whileEditSends(
      written.comment.id,
      () => write(written, text),
    );
  };

  return { isSending, failure, send };
}
