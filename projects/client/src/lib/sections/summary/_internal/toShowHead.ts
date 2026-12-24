import * as m from '$lib/features/i18n/messages.ts';
import { toMediaCard } from '$lib/features/media-card/toMediaCard.ts';
import type { ShowEntry } from '$lib/requests/models/ShowEntry.ts';
import type { SummaryHead } from './SummaryFrameProps.ts';
import { toExternalLinks } from './toExternalLinks.ts';

export function toShowHead({ show }: { show: ShowEntry }): SummaryHead {
  return {
    media: toMediaCard({ type: 'show', show }).target,
    pageTitle: m.page_title_show({ title: show.title }),
    hero: {
      backdrop: show.cover.url.full,
      title: show.title,
      year: show.year,
      certification: show.certification,
      crumbs: [],
    },
    poster: { src: show.poster.url.thumb, title: show.title },
    links: toExternalLinks({ ...show, type: 'show' }),
  };
}
