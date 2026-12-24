import * as m from '$lib/features/i18n/messages.ts';
import { toMediaCard } from '$lib/features/media-card/toMediaCard.ts';
import type { ImageUrl } from '$lib/requests/models/ImageUrlSchema.ts';
import type { Season } from '$lib/requests/models/Season.ts';
import type { ShowEntry } from '$lib/requests/models/ShowEntry.ts';
import { seasonLabel } from '$lib/utils/intl/seasonLabel.ts';
import { UrlBuilder } from '$lib/utils/url/UrlBuilder.ts';
import type { SummaryHead } from './SummaryFrameProps.ts';
import { toExternalLinks } from './toExternalLinks.ts';

type SeasonHeadParams = {
  slug: string;
  // The page's season number, which titles the page before its season loads anew.
  number: number;
  show: ShowEntry;
  season: Season;
  year: number | Nil;
  poster: ImageUrl;
};

export function toSeasonHead(
  { slug, number, show, season, year, poster }: SeasonHeadParams,
): SummaryHead {
  const showHref = UrlBuilder.show(slug);

  return {
    media: toMediaCard({ type: 'season', show, season }).target,
    pageTitle: m.page_title_season({
      show: show.title,
      season: seasonLabel(number),
    }),
    hero: {
      backdrop: show.cover.url.full,
      title: seasonLabel(number),
      year,
      yearZoned: true,
      certification: show.certification,
      crumbs: [{ href: showHref, label: show.title }],
    },
    poster: {
      src: poster,
      title: seasonLabel(number, show.title),
      href: showHref,
    },
    links: toExternalLinks({
      type: 'season',
      imdbId: show.imdbId,
      tmdbId: show.tmdbId,
      season: season.number,
    }),
  };
}
