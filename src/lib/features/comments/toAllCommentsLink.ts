import type { SectionStatus } from '#lib/components/feedback/SectionStatus.ts';
import * as m from '#lib/features/i18n/messages.ts';
import { countText } from '#lib/utils/formatting/number/countText.ts';
import { type TitlePath, UrlBuilder } from '#lib/utils/url/UrlBuilder.ts';

// The link to all of a title's comments, named by its total in every language.
export function toAllCommentsLink(title: TitlePath, total: SectionStatus<number>) {
  return {
    href: UrlBuilder.titleComments(title),
    label:
      total.kind === 'ready'
        ? m.link_text_comments_all({
            comments: countText.of({ count: total.data, unit: 'comments' }),
          })
        : m.link_text_comments_see_all(),
  };
}
