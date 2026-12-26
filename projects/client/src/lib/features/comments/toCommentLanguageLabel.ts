import { languageTag } from '$lib/features/i18n/languageTag.ts';
import * as m from '$lib/features/i18n/messages.ts';
import type { CommentLanguage } from '$lib/requests/models/CommentLanguage.ts';
import { toLanguageName } from '$lib/utils/formatting/intl/toLanguageName.ts';

export function toCommentLanguageLabel(language: CommentLanguage): string {
  return language === 'all'
    ? m.text_comments_language_all()
    : toLanguageName(language, languageTag());
}
