import { toMediaCard } from '$lib/features/media-card/toMediaCard.ts';
import * as m from '$lib/features/i18n/messages.ts';
import type { EpisodeEntry } from '$lib/requests/models/EpisodeEntry.ts';
import type { ImageUrl } from '$lib/requests/models/ImageUrlSchema.ts';
import type { ShowEntry } from '$lib/requests/models/ShowEntry.ts';
import { episodeSxeLabel } from '$lib/utils/intl/episodeSxeLabel.ts';
import { seasonLabel } from '$lib/utils/intl/seasonLabel.ts';
import { UrlBuilder } from '$lib/utils/url/UrlBuilder.ts';
import type { SummaryHead } from './SummaryFrameProps.ts';
import { toEpisodeTypeTag } from './toEpisodeTypeTag.ts';
import { toExternalLinks } from './toExternalLinks.ts';

type EpisodeHeadParams = {
  slug: string;
  season: number;
  show: ShowEntry;
  episode: EpisodeEntry;
  year: number | Nil;
  backdrop: ImageUrl | Nil;
  // The season's poster, which the episode's page shows.
  poster: ImageUrl;
};

export function toEpisodeHead(
  { slug, season, show, episode, year, backdrop, poster }: EpisodeHeadParams,
): SummaryHead {
  const seasonHref = UrlBuilder.season(slug, season);
  const sxe = episodeSxeLabel(episode);

  return {
    media: toMediaCard({ type: 'episode', episode, show }).target,
    pageTitle: episode.title
      ? m.page_title_episode({ show: show.title, sxe, title: episode.title })
      : m.page_title_episode_untitled({ show: show.title, sxe }),
    hero: {
      backdrop,
      title: episode.title,
      sxe,
      year,
      yearZoned: true,
      certification: show.certification,
      crumbs: [
        { href: UrlBuilder.show(slug), label: show.title },
        { href: seasonHref, label: seasonLabel(season) },
      ],
      tag: toEpisodeTypeTag(episode.type),
    },
    poster: {
      src: poster,
      title: seasonLabel(season, show.title),
      href: seasonHref,
    },
    links: toExternalLinks({
      type: 'episode',
      imdbId: episode.imdbId,
      tmdbId: show.tmdbId,
      season: episode.season,
      episode: episode.number,
    }),
  };
}
