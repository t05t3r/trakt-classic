import { CommentLanguageSchema } from '$lib/requests/models/CommentLanguage.ts';
import { toCommentLanguageLabel } from './toCommentLanguageLabel.ts';

export const COMMENT_LANGUAGE_CHOICES = CommentLanguageSchema.options.map(
  (value) => ({ value, label: toCommentLanguageLabel(value) }),
);
