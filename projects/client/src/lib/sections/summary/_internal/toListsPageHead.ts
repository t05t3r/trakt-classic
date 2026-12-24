import * as m from '$lib/features/i18n/messages.ts';
import type { TitlePath } from '$lib/utils/url/UrlBuilder.ts';
import type { SummaryHead } from './SummaryFrameProps.ts';

type ListsPageHeadParams = {
  head: SummaryHead;
  // The title's own page, which the title and the poster link to.
  titleHref: TitlePath;
};

// A title's head on its lists page: Lists as the current page, the title and poster linked home.
export function toListsPageHead(
  { head, titleHref }: ListsPageHeadParams,
): SummaryHead {
  const { title, sxe } = head.hero;

  return {
    ...head,
    hero: {
      ...head.hero,
      titleHref,
      current: m.page_title_lists(),
    },
    poster: {
      ...head.poster,
      // An episode shows its season's poster, whose name would tell of the season's page.
      title: sxe ? title || sxe : head.poster.title,
      href: titleHref,
    },
  };
}
